import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BellRing, ChevronLeft, HeartPulse, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { usePrefs } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({ meta: [
    { title: "Notifications - Heart Monitor" },
    { name: "description", content: "Manage your Heart Monitor notification preferences." },
    { property: "og:title", content: "Notifications - Heart Monitor" },
    { property: "og:description", content: "Manage your Heart Monitor notification preferences." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { t } = usePrefs();
  const qc = useQueryClient();
  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  async function setImportant(value: boolean) {
    if (!profile) return;
    const { error } = await supabase.from("profiles").update({ notify_important: value }).eq("id", profile.id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["profile"] });
    toast.success("Notification preference saved");
  }

  return <AppShell title="Notifications">
    <Button asChild variant="ghost" className="mb-5 -ml-2 gap-2"><Link to="/profile"><ChevronLeft className="size-4" />{t("profile")}</Link></Button>
    <h1 className="font-display text-2xl font-semibold">Notifications</h1>
    <section className="mt-5 divide-y divide-border rounded-lg border border-border bg-card px-5">
      <div className="flex items-center gap-4 py-5">
        <BellRing className="size-5 shrink-0 text-primary" />
        <div className="min-w-0 flex-1"><h2 className="font-semibold">{t("importantAlerts")}</h2><p className="text-sm text-muted-foreground">Reminders and non-critical updates inside the app.</p></div>
        <Switch aria-label={t("importantAlerts")} checked={profile?.notify_important ?? true} disabled={!profile} onCheckedChange={setImportant} />
      </div>
      <div className="flex items-center gap-4 py-5">
        <HeartPulse className="size-5 shrink-0 text-primary" />
        <div className="min-w-0 flex-1"><h2 className="font-semibold">Heart rate alerts</h2><p className="text-sm text-muted-foreground">High and dangerous readings alert your saved contacts automatically.</p></div>
        <span className="text-sm font-medium text-primary">Always on</span>
      </div>
      <div className="flex items-center gap-4 py-5">
        <ShieldAlert className="size-5 shrink-0 text-danger" />
        <div className="min-w-0 flex-1"><h2 className="font-semibold">{t("emergencyAlerts")}</h2><p className="text-sm text-muted-foreground">Emergency SMS and email to your saved contacts cannot be switched off here.</p></div>
        <span className="text-sm font-medium text-primary">Always on</span>
      </div>
    </section>
    <div className="mt-5 flex items-start gap-3 rounded-lg border border-border bg-secondary p-4 text-sm text-secondary-foreground"><Bell className="mt-0.5 size-4 shrink-0" /><p>Emergency alerts depend on your saved contacts and the availability of connected messaging services.</p></div>
  </AppShell>;
}