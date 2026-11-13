import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bell, ChevronRight, LockKeyhole, LogOut, Pencil, Settings, ShieldCheck, Trash2, UserRound, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { profileFormSchema } from "@/lib/profile-validation";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile - Heart Monitor" },
      { name: "description", content: "Manage your Heart Monitor account details, password and preferences." },
      { property: "og:title", content: "Profile - Heart Monitor" },
      { property: "og:description", content: "Manage your Heart Monitor account details, password and preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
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
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [secondaryPhoneNumber, setSecondaryPhoneNumber] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [medicalConditions, setMedicalConditions] = useState("");
  const [editing, setEditing] = useState(false);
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
  const { data: contacts } = useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("emergency_contacts").select("id, full_name, phone").order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name ?? "");
    setAge(profile.age?.toString() ?? "");
    setGender(profile.gender ?? "");
    setPhoneNumber(profile.phone_number ?? "");
    setSecondaryPhoneNumber(profile.secondary_phone_number ?? "");
    setBloodGroup(profile.blood_group ?? "");
    setMedicalConditions(profile.medical_conditions ?? "");
  }, [profile]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) { toast.error("Profile unavailable. Please try again."); return; }
    const parsed = profileFormSchema.safeParse({ fullName, age, gender, phoneNumber, secondaryPhoneNumber, bloodGroup, medicalConditions });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check the profile details and try again.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("profiles").update({
      full_name: parsed.data.fullName, age: parsed.data.age, gender: parsed.data.gender,
      phone_number: parsed.data.phoneNumber, secondary_phone_number: parsed.data.secondaryPhoneNumber,
      blood_group: parsed.data.bloodGroup,
      medical_conditions: parsed.data.medicalConditions || null,
    }).eq("id", profile.id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Profile updated");
    setEditing(false);
    qc.invalidateQueries({ queryKey: ["profile"] });
  }

  function openProfileEditor() {
    setFullName(profile?.full_name ?? "");
    setAge(profile?.age?.toString() ?? "");
    setGender(profile?.gender ?? "");
    setPhoneNumber(profile?.phone_number ?? "");
    setSecondaryPhoneNumber(profile?.secondary_phone_number ?? "");
    setBloodGroup(profile?.blood_group ?? "");
    setMedicalConditions(profile?.medical_conditions ?? "");
    setEditing(true);
  }

  function closeProfileEditor(open: boolean) {
    if (!open) {
      setFullName(profile?.full_name ?? "");
      setAge(profile?.age?.toString() ?? "");
      setGender(profile?.gender ?? "");
      setPhoneNumber(profile?.phone_number ?? "");
      setSecondaryPhoneNumber(profile?.secondary_phone_number ?? "");
      setBloodGroup(profile?.blood_group ?? "");
      setMedicalConditions(profile?.medical_conditions ?? "");
    }
    setEditing(open);
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
      current_password: currentPassword,
    } as Parameters<typeof supabase.auth.updateUser>[0]);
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
      <section className="hero-gradient rounded-lg px-6 py-7 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-foreground/20"><UserRound className="size-8" /></div>
        <h1 className="mt-3 font-display text-xl font-semibold">{profile?.full_name || t("profile")}</h1>
        <p className="mt-1 break-all text-sm opacity-90">{profile?.phone_number || profile?.email}</p>
      </section>
      <section className="mt-4 rounded-lg border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-3"><h2 className="font-display text-lg font-semibold">Personal Information</h2><Button size="sm" onClick={openProfileEditor} disabled={!profile}><Pencil className="mr-2 size-4" />{t("editProfile")}</Button></div>
        <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 text-sm">
          {([ [t("fullName"), profile?.full_name], ["Age", profile?.age ? `${profile.age} years` : null], ["Gender", profile?.gender], [t("phone"), profile?.phone_number], ["Secondary phone number", profile?.secondary_phone_number], ["Blood group", profile?.blood_group], ["Medical conditions", profile?.medical_conditions], [t("email"), profile?.email] ] as const).map(([label, value]) => <div key={label} className={label === t("fullName") || label === "Medical conditions" || label === t("email") ? "col-span-2 min-w-0" : "min-w-0"}><dt className="text-xs uppercase text-muted-foreground">{label}</dt><dd className="mt-1 break-words font-medium">{value || "Not set"}</dd></div>)}
        </dl>
      </section>
      <Dialog open={editing} onOpenChange={closeProfileEditor}>
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-lg">
          <DialogHeader><DialogTitle>{t("editProfile")}</DialogTitle></DialogHeader>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="p-name">{t("fullName")}</Label><Input id="p-name" required maxLength={100} value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="p-age">Age</Label><Input id="p-age" type="number" required min={1} max={120} step={1} value={age} onChange={(e) => setAge(e.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="p-gender">Gender</Label><Select value={gender} onValueChange={setGender}><SelectTrigger id="p-gender" aria-label="Gender"><SelectValue placeholder="Select gender" /></SelectTrigger><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem><SelectItem value="Prefer not to say">Prefer not to say</SelectItem></SelectContent></Select></div>
            </div>
            <div className="space-y-2"><Label htmlFor="p-phone">{t("phone")}</Label><Input id="p-phone" type="tel" required maxLength={24} autoComplete="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="+1 555 123 4567" /></div>
            <div className="space-y-2"><Label htmlFor="p-secondary-phone">Secondary phone number</Label><Input id="p-secondary-phone" type="tel" required maxLength={24} autoComplete="tel-national" value={secondaryPhoneNumber} onChange={(e) => setSecondaryPhoneNumber(e.target.value)} placeholder="+1 555 987 6543" /></div>
            <div className="space-y-2"><Label htmlFor="p-blood">Blood group</Label><Select value={bloodGroup} onValueChange={setBloodGroup}><SelectTrigger id="p-blood" aria-label="Blood group"><SelectValue placeholder="Select blood group" /></SelectTrigger><SelectContent>{["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => <SelectItem key={group} value={group}>{group}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="p-conditions">Medical conditions <span className="text-muted-foreground">(optional)</span></Label><Textarea id="p-conditions" maxLength={500} rows={4} value={medicalConditions} onChange={(e) => setMedicalConditions(e.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor="p-email">{t("email")}</Label><Input id="p-email" type="email" readOnly value={profile?.email ?? ""} /></div>
            <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => closeProfileEditor(false)}>{t("cancel")}</Button><Button type="submit" disabled={busy || !profile}>{busy ? "Saving…" : "Save changes"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      <section className="mt-4 rounded-lg border border-border bg-card p-5">
        <div className="flex items-center gap-2"><Users className="size-5 text-danger" /><h2 className="font-display text-lg font-semibold">{t("emergencyContacts")}</h2></div>
        {contacts?.length ? <div className="mt-4 space-y-3 text-sm">{contacts.slice(0, 2).map((contact, index) => <div key={contact.id}><p className="text-xs uppercase text-muted-foreground">{index === 0 ? "Primary contact" : "Additional contact"} · {contact.full_name}</p><p className="font-medium">{contact.phone}</p></div>)}{contacts.length > 2 && <p className="text-muted-foreground">+{contacts.length - 2} more contacts</p>}</div> : <p className="mt-3 text-sm text-muted-foreground">{t("noContacts")}</p>}
        <Button asChild variant="link" className="mt-2 px-0"><Link to="/contacts">Manage contacts <ChevronRight className="ml-1 size-4" /></Link></Button>
      </section>
      <div className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
        {([{ to: "/settings", icon: Settings, label: "App Settings" }, { to: "/notifications", icon: Bell, label: "Notifications" }, { to: "/privacy", icon: ShieldCheck, label: "Privacy" }] as const).map(({ to, icon: Icon, label }) => <Button key={to} asChild variant="ghost" className="h-14 w-full justify-start rounded-none px-5"><Link to={to}><Icon className="mr-3 size-5 text-primary" />{label}<ChevronRight className="ml-auto size-4 text-muted-foreground" /></Link></Button>)}
      </div>
      <form onSubmit={changePassword} className="mt-4 rounded-lg border border-border bg-card p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><LockKeyhole className="size-5 text-primary" />{t("changePassword")}</h2>
        <div className="mt-4 space-y-2">
          <Label htmlFor="cur-pass">Current password</Label>
          <Input id="cur-pass" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
        </div>
        <div className="mt-4 space-y-2">
          <Label htmlFor="new-pass">New password</Label>
          <Input id="new-pass" type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </div>
        <Button type="submit" variant="secondary" disabled={busy} className="mt-4">
          {t("changePassword")}
        </Button>
      </form>

      <div className="mt-4 space-y-3">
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
