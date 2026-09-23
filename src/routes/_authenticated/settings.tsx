import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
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
      <section className="surface-card space-y-4 p-5">
        <h2 className="text-lg font-semibold">{t("language")}</h2>
        <Select
          value={lang}
          onValueChange={(v) => {
            setLang(v as Lang);
            patch({ language: v });
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((l) => (
              <SelectItem key={l.code} value={l.code}>
                {l.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      <section className="surface-card mt-4 flex items-center justify-between p-5">
        <div>
          <h2 className="text-lg font-semibold">{t("darkMode")}</h2>
          <p className="text-sm text-muted-foreground">Easier on the eyes at night.</p>
        </div>
        <Switch
          checked={dark}
          onCheckedChange={(v) => {
            setDark(v);
            patch({ dark_mode: v });
          }}
        />
      </section>

      <section className="surface-card mt-4 space-y-5 p-5">
        <h2 className="text-lg font-semibold">{t("notifications")}</h2>
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label className="text-base">{t("importantAlerts")}</Label>
            <p className="text-sm text-muted-foreground">
              Reminders and non-critical updates inside the app.
            </p>
          </div>
          <Switch
            checked={profile?.notify_important ?? true}
            onCheckedChange={(v) => patch({ notify_important: v })}
          />
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-border pt-5">
          <div>
            <Label className="text-base">{t("emergencyAlerts")}</Label>
            <p className="text-sm text-muted-foreground">
              Always on. Emergency SMS and email are sent to your contacts whatever this shows.
            </p>
          </div>
          <Switch checked disabled aria-label={t("emergencyAlerts")} />
        </div>
      </section>
    </AppShell>
  );
}
