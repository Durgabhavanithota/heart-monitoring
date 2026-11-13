import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { usePrefs } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({
    meta: [
      { title: "Heart rate history - Heart Monitor" },
      { name: "description", content: "Every heart-rate reading you have recorded, with status, time and location." },
      { property: "og:title", content: "Heart rate history - Heart Monitor" },
      { property: "og:description", content: "Every heart-rate reading you have recorded, with status, time and location." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: History,
});

function statusClass(status: string) {
  if (status.includes("Normal")) return "bg-success/12 text-success";
  if (status.includes("Dangerous") || status.includes("Critically") || status.includes("Emergency"))
    return "bg-danger/12 text-danger";
  return "bg-warning/15 text-warning";
}

function History() {
  const { t } = usePrefs();
  const { data, isLoading } = useQuery({
    queryKey: ["history"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("heart_rate_history")
        .select("*")
        .order("recorded_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data;
    },
  });

  return (
    <AppShell title={t("heartRateHistory")}>
      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}

      {!isLoading && (data?.length ?? 0) === 0 && (
        <div className="surface-card p-8 text-center text-muted-foreground">{t("noReadings")}</div>
      )}

      <div className="space-y-3">
        {data?.map((row) => {
          const when = new Date(row.recorded_at);
          return (
            <article key={row.id} className="surface-card p-4">
              <div className="flex items-start gap-4">
                <div className="min-w-16 text-center">
                  <p className="font-display text-3xl font-bold leading-none">
                    {row.bpm ?? "--"}
                  </p>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    {t("bpm")}
                  </p>
                </div>
                <div className="flex-1">
                  <span
                    className={cn(
                      "inline-block rounded-full px-2.5 py-1 text-xs font-semibold",
                      statusClass(row.status),
                    )}
                  >
                    {row.status}
                  </span>
                  {row.message && <p className="mt-1 text-sm">{row.message}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {when.toLocaleDateString()} · {when.toLocaleTimeString()}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    {row.emergency_trigger && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-danger">
                        <ShieldAlert className="size-3.5" />
                        {t("alertSent")}
                      </span>
                    )}
                    {row.location && (
                      <a
                        href={row.location}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                      >
                        <ExternalLink className="size-3.5" />
                        {t("viewLocation")}
                      </a>
                    )}
                  </div>
                  {row.alert_result && (
                    <p className="mt-2 text-[11px] text-muted-foreground">{row.alert_result}</p>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
