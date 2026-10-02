import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import { Bell, ChevronLeft, ChevronRight, Globe2, LockKeyhole, Moon, UserRound } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { LANGUAGES, usePrefs, type Lang } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings - Heart Monitor" },
      { name: "description", content: "Choose your language, appearance and notification preferences." },
      { property: "og:title", content: "Settings - Heart Monitor" },
      { property: "og:description", content: "Choose your language, appearance and notification preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { t, lang, setLang, dark, setDark } = usePrefs();
  const qc = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  // Adopt the saved preferences the first time they load.
  useEffect(() => {
    if (!profile) return;
    if (profile.language && profile.language !== lang) setLang(profile.language as Lang);
    if (profile.dark_mode !== dark) setDark(profile.dark_mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  type ProfilePatch = {
    language?: string;
    dark_mode?: boolean;
    notify_important?: boolean;
  };

  async function patch(values: ProfilePatch) {
    if (!profile) return;
    const { error } = await supabase.from("profiles").update(values).eq("id", profile.id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["profile"] });
  }

  return (
    <AppShell title={t("settings")}>
      <Button asChild variant="ghost" className="mb-5 -ml-2 gap-2"><Link to="/profile"><ChevronLeft className="size-4" />{t("profile")}</Link></Button>
      <h1 className="font-display text-2xl font-semibold">App Settings</h1>
      <section className="mt-5 rounded-lg border border-border bg-card p-5">
        <h2 className="font-semibold">App Preferences</h2>
        <div className="mt-4 flex items-center gap-3 border-b border-border pb-4">
          <Moon className="size-5 shrink-0 text-primary" />
          <div className="flex-1"><Label htmlFor="dark-toggle" className="text-base">{t("darkMode")}</Label><p className="text-sm text-muted-foreground">Use dark theme</p></div>
          <Switch id="dark-toggle" checked={dark} onCheckedChange={(v) => { setDark(v); patch({ dark_mode: v }); }} />
        </div>
        <div className="mt-4 flex items-start gap-3">
          <Globe2 className="mt-1 size-5 shrink-0 text-primary" />
          <div className="flex-1 space-y-2"><Label>{t("language")}</Label><Select value={lang} onValueChange={(v) => { setLang(v as Lang); patch({ language: v }); }}><SelectTrigger aria-label={t("language")} className="max-w-xs"><SelectValue /></SelectTrigger><SelectContent>{LANGUAGES.map((l) => <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>)}</SelectContent></Select></div>
        </div>
      </section>
      <section className="mt-4 rounded-lg border border-border bg-card p-5">
        <h2 className="font-semibold">{t("notifications")}</h2>
        <div className="mt-4 flex items-center gap-3 border-b border-border pb-4">
          <Bell className="size-5 shrink-0 text-primary" /><div className="flex-1"><Label htmlFor="important-toggle" className="text-base">{t("importantAlerts")}</Label><p className="text-sm text-muted-foreground">Reminders and non-critical updates inside the app.</p></div>
          <Switch id="important-toggle" checked={profile?.notify_important ?? true} disabled={!profile} onCheckedChange={(v) => patch({ notify_important: v })} />
        </div>
        <div className="mt-4 flex items-center justify-between gap-3"><div><p className="font-medium">{t("emergencyAlerts")}</p><p className="text-sm text-muted-foreground">Emergency alerts to saved contacts are always on.</p></div><span className="text-sm font-medium text-primary">Always on</span></div>
        <Button asChild variant="link" className="mt-2 px-0"><Link to="/notifications">Open Notifications <ChevronRight className="ml-1 size-4" /></Link></Button>
      </section>
      <section className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
        <Button asChild variant="ghost" className="h-14 w-full justify-start rounded-none px-5"><Link to="/privacy"><LockKeyhole className="mr-3 size-5 text-primary" />Privacy <ChevronRight className="ml-auto size-4" /></Link></Button>
        <Button asChild variant="ghost" className="h-14 w-full justify-start rounded-none px-5"><Link to="/profile"><UserRound className="mr-3 size-5 text-primary" />Account management <ChevronRight className="ml-auto size-4" /></Link></Button>
      </section>
    </AppShell>
  );
}
