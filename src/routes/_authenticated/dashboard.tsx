import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Activity, ChevronRight, HeartPulse, MapPin, ShieldAlert, User, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { analyzeBpm, getCurrentLocation, type HeartAnalysis } from "@/lib/heart";
import { recordAndAlert, type AlertOutcome } from "@/lib/alerts.functions";
import { usePrefs } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard - Heart Monitor" },
      { name: "description", content: "Analyze your heart rate and reach your emergency contacts instantly." },
      { property: "og:title", content: "Dashboard - Heart Monitor" },
      { property: "og:description", content: "Analyze your heart rate and reach your emergency contacts instantly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const toneStyles: Record<string, string> = {
  normal: "bg-success/12 text-success border-success/30",
  low: "bg-warning/15 text-warning border-warning/35",
  high: "bg-warning/15 text-warning border-warning/35",
  danger: "bg-danger/12 text-danger border-danger/30",
};

function Dashboard() {
  const { t } = usePrefs();
  const queryClient = useQueryClient();
  const send = useServerFn(recordAndAlert);
  const [bpm, setBpm] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<(HeartAnalysis & { bpm: number }) | null>(null);

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, email, notify_important")
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: contactCount } = useQuery({
    queryKey: ["contact-count"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("emergency_contacts")
        .select("id", { count: "exact", head: true });
      if (error) throw error;
      return count ?? 0;
    },
  });

  function reportOutcome(outcome: AlertOutcome, locationError: string | null) {
    if (locationError) toast.warning(`Location could not be obtained: ${locationError}`);
    if (!outcome.emergency) {
      toast.success("Reading saved");
      return;
    }
    if (outcome.contacts === 0) {
      toast.error("Emergency detected, but you have no emergency contacts saved yet");
      return;
    }
    if (outcome.smsSent > 0 || outcome.emailsSent > 0) {
      toast.success(
        `Alert sent: ${outcome.smsSent} SMS, ${outcome.emailsSent} email${outcome.emailsSent === 1 ? "" : "s"}`,
      );
    }
    if (outcome.errors.length > 0) {
      toast.error(outcome.errors.join(" · "));
    }
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(bpm);
    if (!Number.isFinite(value) || value <= 0 || value > 300) {
      toast.error("Enter a heart rate between 1 and 300 BPM");
      return;
    }
    setBusy(true);
    const analysis = analyzeBpm(value);
    setResult({ ...analysis, bpm: value });
    const loc = await getCurrentLocation();
    try {
      const outcome = await send({
        data: {
          bpm: value,
          status: analysis.status,
          message: analysis.message,
          emergency: analysis.emergency,
          locationUrl: loc.locationUrl,
          latitude: loc.latitude,
          longitude: loc.longitude,
          locationError: loc.error,
          source: "analysis",
        },
      });
      reportOutcome(outcome, loc.error);
      queryClient.invalidateQueries({ queryKey: ["history"] });
    } catch (err) {
      toast.error(`Could not complete the analysis: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleEmergency() {
    setBusy(true);
    const loc = await getCurrentLocation();
    try {
      const outcome = await send({
        data: {
          bpm: result?.bpm ?? null,
          status: "Emergency button pressed",
          message: "Medical emergency detected",
          emergency: true,
          locationUrl: loc.locationUrl,
          latitude: loc.latitude,
          longitude: loc.longitude,
          locationError: loc.error,
          source: "panic",
        },
      });
      reportOutcome(outcome, loc.error);
      queryClient.invalidateQueries({ queryKey: ["history"] });
    } catch (err) {
      toast.error(`Emergency alert failed: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  const name = profile?.full_name || profile?.email?.split("@")[0] || "there";

  return (
    <AppShell title={t("home")}>
      <section className="hero-gradient rounded-3xl p-6 shadow-card">
        <p className="text-sm opacity-90">{t("welcome")}</p>
        <h1 className="mt-1 text-2xl font-bold">{name}</h1>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-sm">
          <HeartPulse className="size-4 animate-heartbeat" />
          {t("monitoringActive")}
        </div>
      </section>

      <section className="surface-card mt-5 p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Activity className="size-5 text-primary" />
          {t("heartRateAnalysis")}
        </h2>
        <form onSubmit={handleAnalyze} className="mt-4 space-y-3">
          <Label htmlFor="bpm">{t("enterBpm")}</Label>
          <div className="flex gap-2">
            <Input
              id="bpm"
              inputMode="numeric"
              value={bpm}
              onChange={(e) => setBpm(e.target.value)}
              placeholder="75"
              className="h-14 text-2xl font-semibold"
            />
            <Button type="submit" size="lg" className="h-14 px-6" disabled={busy}>
              {t("analyze")}
            </Button>
          </div>
        </form>

        {result && (
          <div className={cn("mt-5 rounded-2xl border p-5 text-center", toneStyles[result.tone])}>
            <p className="font-display text-5xl font-bold">{result.bpm}</p>
            <p className="text-xs uppercase tracking-widest opacity-80">BPM</p>
            <p className="mt-3 text-lg font-semibold">{result.status}</p>
            <p className="mt-1 text-sm">{result.message}</p>
          </div>
        )}
      </section>

      <section className="mt-5">
        <Button
          onClick={handleEmergency}
          disabled={busy}
          className="h-16 w-full rounded-2xl bg-danger text-lg font-semibold text-danger-foreground shadow-card hover:bg-danger/90"
        >
          <ShieldAlert className="mr-2 size-6" />
          {t("emergencyButton")}
        </Button>
        <p className="mt-2 flex items-center justify-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3" />
          Your location is only read when you analyze or send an alert.
        </p>
      </section>

      <section className="mt-5 grid gap-3">
        <Shortcut to="/contacts" icon={Users} title={t("emergencyContacts")} subtitle={`${contactCount ?? 0} saved`} />
        <Shortcut to="/history" icon={Activity} title={t("heartRateHistory")} subtitle="All your readings" />
        <Shortcut to="/profile" icon={User} title={t("profile")} subtitle="Settings and account" />
      </section>
    </AppShell>
  );
}

function Shortcut({
  to,
  icon: Icon,
  title,
  subtitle,
}: {
  to: "/contacts" | "/history" | "/profile";
  icon: typeof Users;
  title: string;
  subtitle: string;
}) {
  return (
    <Link to={to} className="surface-card flex items-center gap-4 p-4 transition-colors hover:bg-secondary/60">
      <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
        <Icon className="size-5" />
      </span>
      <span className="flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-muted-foreground">{subtitle}</span>
      </span>
      <ChevronRight className="size-5 text-muted-foreground" />
    </Link>
  );
}
