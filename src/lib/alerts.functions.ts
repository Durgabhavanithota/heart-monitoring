import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface AlertInput {
  bpm: number | null;
  status: string;
  message: string;
  emergency: boolean;
  locationUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  locationError: string | null;
  source: "analysis" | "panic";
}

export interface AlertOutcome {
  recordId: string | null;
  emergency: boolean;
  contacts: number;
  smsSent: number;
  emailsSent: number;
  errors: string[];
}

const GATEWAY = "https://connector-gateway.lovable.dev";

function buildBody(input: AlertInput, name: string, when: string) {
  const lines = [
    `EMERGENCY ALERT from ${name}.`,
    input.source === "panic"
      ? "They pressed the emergency button in their Heart Monitor app."
      : "An abnormal heart-rate reading was detected.",
    input.bpm != null ? `Heart rate: ${input.bpm} BPM` : "Heart rate: not measured",
    `Status: ${input.status}`,
    `Note: ${input.message}`,
    `Time: ${when}`,
    input.locationUrl
      ? `Location: ${input.locationUrl}`
      : `Location: unavailable${input.locationError ? ` (${input.locationError})` : ""}`,
  ];
  return lines.join("\n");
}

// Convert a stored contact phone to E.164 (e.g. "+9198xxxxxx01") for Brevo.
function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  return `+${digits}`;
}

// Short SMS text, e.g. "Emergency Alert: Dangerous heart rate detected. Heart rate: 135 BPM. ..."
function buildSms(input: AlertInput, name: string) {
  const kind =
    input.source === "panic"
      ? "Emergency button pressed"
      : `${input.status.replace(/ Heart Rate$/i, "")} heart rate detected`;
  const parts = [
    `Emergency Alert: ${kind} for ${name}.`,
    input.bpm != null ? `Heart rate: ${input.bpm} BPM.` : null,
    `Status: ${input.status}.`,
    "Please check immediately.",
    input.locationUrl ? `Location: ${input.locationUrl}` : "Location: unavailable",
  ];
  return parts.filter(Boolean).join(" ");
}

export const recordAndAlert = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: AlertInput) => data)
  .handler(async ({ data, context }): Promise<AlertOutcome> => {
    const { supabase, userId } = context;
    const errors: string[] = [];

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, email, notify_emergency")
      .eq("user_id", userId)
      .maybeSingle();

    const displayName = profile?.full_name || profile?.email || "A Heart Monitor user";
    const when = new Date().toUTCString();

    let contacts: { full_name: string; phone: string; email: string }[] = [];
    if (data.emergency) {
      const { data: rows, error } = await supabase
        .from("emergency_contacts")
        .select("full_name, phone, email")
        .eq("user_id", userId);
      if (error) errors.push(`Could not load your emergency contacts: ${error.message}`);
      contacts = rows ?? [];
    }

    let smsSent = 0;
    let emailsSent = 0;

    if (data.emergency && contacts.length > 0) {
      const text = buildBody(data, displayName, when);
      const lovableKey = process.env["LOVABLE_API_KEY"];
      const resendKey = process.env["RESEND_API_KEY"];
      const brevoKey = process.env["BREVO_API_KEY"];

      // --- Email via Resend ---
      if (resendKey && lovableKey) {
        const html = `<div style="font-family:system-ui,sans-serif;line-height:1.6">
          <h2 style="color:#b91c1c;margin:0 0 12px">Emergency alert</h2>
          <p><strong>${displayName}</strong> needs help.</p>
          <ul>
            <li><strong>Heart rate:</strong> ${data.bpm != null ? `${data.bpm} BPM` : "not measured"}</li>
            <li><strong>Status:</strong> ${data.status}</li>
            <li><strong>Message:</strong> ${data.message}</li>
            <li><strong>Date &amp; time:</strong> ${when}</li>
            <li><strong>Location:</strong> ${
              data.locationUrl
                ? `<a href="${data.locationUrl}">${data.locationUrl}</a>`
                : "unavailable"
            }</li>
          </ul>
        </div>`;
        for (const c of contacts) {
          try {
            const res = await fetch(`${GATEWAY}/resend/emails`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${lovableKey}`,
                "X-Connection-Api-Key": resendKey,
              },
              body: JSON.stringify({
                from: "Heart Monitor <onboarding@resend.dev>",
                to: [c.email],
                subject: `Emergency alert: ${displayName} - ${data.status}`,
                html,
                text,
              }),
            });
            if (!res.ok) {
              const body = await res.text();
              console.error(`Resend failed [${res.status}]: ${body}`);
              errors.push(`Email to ${c.email} failed (${res.status})`);
            } else {
              emailsSent += 1;
            }
          } catch (e) {
            errors.push(`Email to ${c.email} failed: ${(e as Error).message}`);
          }
        }
      } else {
        errors.push("Email service is not connected yet");
      }

      // --- SMS via Twilio (preferred), Brevo as fallback ---
      const twilioKey = process.env["TWILIO_API_KEY"];
      if (twilioKey && lovableKey) {
        const twilioHeaders = {
          Authorization: `Bearer ${lovableKey}`,
          "X-Connection-Api-Key": twilioKey,
        };
        // Use a configured sender, otherwise the first SMS-capable number on the account.
        let from = process.env["TWILIO_FROM_NUMBER"] ?? null;
        if (!from) {
          try {
            const res = await fetch(`${GATEWAY}/twilio/IncomingPhoneNumbers.json`, {
              headers: twilioHeaders,
            });
            if (res.ok) {
              const json = (await res.json()) as {
                incoming_phone_numbers?: { phone_number: string; capabilities?: { sms?: boolean } }[];
              };
              from =
                json.incoming_phone_numbers?.find((n) => n.capabilities?.sms !== false)
                  ?.phone_number ?? null;
            } else {
              const body = await res.text();
              console.error(`Twilio number lookup failed [${res.status}]: ${body}`);
            }
          } catch (e) {
            console.error("Twilio number lookup error", e);
          }
        }
        // Fallback: reuse the sender of the account's most recent successful outbound text
        // (covers Twilio trial/test numbers that aren't listed as owned numbers).
        if (!from) {
          try {
            const res = await fetch(`${GATEWAY}/twilio/Messages.json?PageSize=20`, {
              headers: twilioHeaders,
            });
            if (res.ok) {
              const json = (await res.json()) as {
                messages?: { from: string; direction: string; status: string }[];
              };
              from =
                json.messages?.find(
                  (m) =>
                    m.direction?.startsWith("outbound") &&
                    ["delivered", "sent", "queued"].includes(m.status) &&
                    m.from?.startsWith("+"),
                )?.from ?? null;
            } else {
              console.error(`Twilio message lookup failed [${res.status}]: ${await res.text()}`);
            }
          } catch (e) {
            console.error("Twilio message lookup error", e);
          }
        }
        if (!from) {
          errors.push("SMS not sent: your Twilio account has no SMS-capable phone number yet");
        } else {
          for (const c of contacts) {
            const to = normalizePhone(c.phone);
            if (!to) {
              errors.push(`SMS to ${c.phone} failed: not a valid phone number`);
              continue;
            }
            try {
              const res = await fetch(`${GATEWAY}/twilio/Messages.json`, {
                method: "POST",
                headers: {
                  ...twilioHeaders,
                  "Content-Type": "application/x-www-form-urlencoded",
                },
                body: new URLSearchParams({ To: to, From: from, Body: buildSms(data, displayName) }),
              });
              if (!res.ok) {
                const body = await res.text();
                console.error(`Twilio SMS failed [${res.status}]: ${body}`);
                let reason = `${res.status}`;
                try {
                  const parsed = JSON.parse(body) as { message?: string };
                  if (parsed.message) reason = parsed.message;
                } catch {
                  /* keep status */
                }
                errors.push(`SMS to ${c.phone} failed: ${reason}`);
              } else {
                smsSent += 1;
              }
            } catch (e) {
              errors.push(`SMS to ${c.phone} failed: ${(e as Error).message}`);
            }
          }
        }
      } else if (brevoKey && lovableKey) {
        const sender = process.env["BREVO_SMS_SENDER"] ?? "HeartAlert";
        for (const c of contacts) {
          try {
            const to = normalizePhone(c.phone);
            if (!to) {
              errors.push(`SMS to ${c.phone} failed: not a valid phone number`);
              continue;
            }
            const res = await fetch(`${GATEWAY}/brevo/transactionalSMS/sms`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${lovableKey}`,
                "X-Connection-Api-Key": brevoKey,
              },
              body: JSON.stringify({
                sender,
                recipient: to,
                content: text,
                type: "transactional",
              }),
            });
            if (!res.ok) {
              const body = await res.text();
              console.error(`Brevo SMS failed [${res.status}]: ${body}`);
              errors.push(`SMS to ${c.phone} failed (${res.status})`);
            } else {
              smsSent += 1;
            }
          } catch (e) {
            errors.push(`SMS to ${c.phone} failed: ${(e as Error).message}`);
          }
        }
      } else {
        errors.push("SMS service is not connected yet");
      }
    } else if (data.emergency) {
      errors.push("No emergency contacts saved");
    }

    const alertResult = data.emergency
      ? `sms:${smsSent}/${contacts.length} email:${emailsSent}/${contacts.length}` +
        (errors.length ? ` | ${errors.join("; ")}` : "")
      : null;

    const { data: inserted, error: insertError } = await supabase
      .from("heart_rate_history")
      .insert({
        user_id: userId,
        bpm: data.bpm,
        status: data.status,
        message: data.message,
        emergency_trigger: data.emergency,
        location: data.locationUrl,
        latitude: data.latitude,
        longitude: data.longitude,
        alert_result: alertResult,
      })
      .select("id")
      .single();

    if (insertError) errors.push(`Could not save the reading: ${insertError.message}`);

    return {
      recordId: inserted?.id ?? null,
      emergency: data.emergency,
      contacts: contacts.length,
      smsSent,
      emailsSent,
      errors,
    };
  });
