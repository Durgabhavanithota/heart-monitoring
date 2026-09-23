import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LogOut, Settings, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { deleteMyAccount } from "@/lib/account.functions";
import { usePrefs } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile - Heart Monitor" },
      { name: "description", content: "Manage your Heart Monitor account details, password and preferences." },
      { property: "og:title", content: "Profile - Heart Monitor" },
      { property: "og:description", content: "Manage your Heart Monitor account details, password and preferences." },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { t } = usePrefs();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const removeAccount = useServerFn(deleteMyAccount);
  const [fullName, setFullName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (profile?.full_name) setFullName(profile.full_name);
  }, [profile?.full_name]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ full_name: fullName }).eq("id", profile!.id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Profile updated");
    qc.invalidateQueries({ queryKey: ["profile"] });
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
      // @ts-expect-error current_password is supported by Lovable Cloud auth
      current_password: currentPassword,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Password changed");
    setCurrentPassword("");
    setNewPassword("");
  }

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  async function deleteAccount() {
    try {
      await removeAccount({});
      await qc.cancelQueries();
      qc.clear();
      await supabase.auth.signOut();
      toast.success("Your account has been deleted");
      navigate({ to: "/", replace: true });
    } catch (e) {
      toast.error(`Could not delete the account: ${(e as Error).message}`);
    }
  }

  return (
    <AppShell title={t("profile")}>
      <section className="surface-card p-5">
        <p className="text-sm text-muted-foreground">{t("email")}</p>
        <p className="font-medium">{profile?.email}</p>
      </section>

      <form onSubmit={saveProfile} className="surface-card mt-4 space-y-4 p-5">
        <h2 className="text-lg font-semibold">{t("editProfile")}</h2>
        <div className="space-y-2">
          <Label htmlFor="p-name">{t("fullName")}</Label>
          <Input id="p-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <Button type="submit" disabled={busy}>
          {t("save")}
        </Button>
      </form>

      <form onSubmit={changePassword} className="surface-card mt-4 space-y-4 p-5">
        <h2 className="text-lg font-semibold">{t("changePassword")}</h2>
        <div className="space-y-2">
          <Label htmlFor="cur-pass">Current password</Label>
          <Input id="cur-pass" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="new-pass">New password</Label>
          <Input id="new-pass" type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </div>
        <Button type="submit" variant="secondary" disabled={busy}>
          {t("changePassword")}
        </Button>
      </form>

      <div className="mt-4 space-y-3">
        <Button asChild variant="outline" className="w-full justify-start">
          <Link to="/settings">
            <Settings className="mr-2 size-4" />
            {t("settings")}
          </Link>
        </Button>

        <Button variant="outline" className="w-full justify-start" onClick={signOut}>
          <LogOut className="mr-2 size-4" />
          {t("logout")}
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="w-full justify-start text-danger">
              <Trash2 className="mr-2 size-4" />
              {t("deleteAccount")}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete your account?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently removes your profile, emergency contacts and heart-rate history.
                It cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
              <AlertDialogAction onClick={deleteAccount}>{t("delete")}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AppShell>
  );
}
