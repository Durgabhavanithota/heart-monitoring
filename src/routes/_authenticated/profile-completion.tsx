import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { HeartLogo } from "@/components/HeartLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { profileFormSchema } from "@/lib/profile-validation";

export const Route = createFileRoute("/_authenticated/profile-completion")({
  head: () => ({
    meta: [
      { title: "Complete your profile - Heart Monitor" },
      { name: "description", content: "Complete your personal details to continue to Heart Monitor." },
      { property: "og:title", content: "Complete your profile - Heart Monitor" },
      { property: "og:description", content: "Add your personal details to finish setting up your Heart Monitor account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfileCompletion,
});

function ProfileCompletion() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [secondaryPhoneNumber, setSecondaryPhoneNumber] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [medicalConditions, setMedicalConditions] = useState("");
  const [saving, setSaving] = useState(false);

  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      if (!user) throw new Error("Please sign in to complete your profile.");
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, age, gender, phone_number, secondary_phone_number, blood_group, medical_conditions")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!user) return;
    const metadataName = typeof user.user_metadata["full_name"] === "string"
      ? user.user_metadata["full_name"]
      : typeof user.user_metadata["name"] === "string"
        ? user.user_metadata["name"]
        : "";
    setFullName(profileQuery.data?.full_name ?? metadataName);
    setAge(profileQuery.data?.age?.toString() ?? "");
    setGender(profileQuery.data?.gender ?? "");
    setPhoneNumber(profileQuery.data?.phone_number ?? "");
    setSecondaryPhoneNumber(profileQuery.data?.secondary_phone_number ?? "");
    setBloodGroup(profileQuery.data?.blood_group ?? "");
    setMedicalConditions(profileQuery.data?.medical_conditions ?? "");
  }, [user, profileQuery.data]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      toast.error("Please sign in again to save your profile.");
      return;
    }

    const parsed = profileFormSchema.safeParse({
      fullName,
      age,
      gender,
      phoneNumber,
      secondaryPhoneNumber,
      bloodGroup,
      medicalConditions,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your details and try again.");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from("profiles").upsert({
        user_id: user.id,
        full_name: parsed.data.fullName,
        age: parsed.data.age,
        gender: parsed.data.gender,
        phone_number: parsed.data.phoneNumber,
        secondary_phone_number: parsed.data.secondaryPhoneNumber,
        blood_group: parsed.data.bloodGroup,
        medical_conditions: parsed.data.medicalConditions || null,
        email: user.email ?? null,
      }, { onConflict: "user_id" });
      if (error) throw error;

      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile saved");
      await navigate({ to: "/dashboard", replace: true });
    } catch (error) {
      toast.error(`Could not save your profile: ${(error as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  const waiting = authLoading || profileQuery.isPending;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-xl">
        <header className="mb-6 flex flex-col items-center text-center">
          <HeartLogo className="size-14" />
          <h1 className="mt-4 font-display text-2xl font-bold">Complete your profile</h1>
          <p className="mt-2 text-sm text-muted-foreground">Add your details before continuing to Heart Monitor.</p>
        </header>

        {waiting ? (
          <div role="status" className="surface-card p-6 text-center text-sm text-muted-foreground">Loading your saved details…</div>
        ) : profileQuery.error ? (
          <div className="surface-card space-y-4 p-6 text-center">
            <p className="text-sm text-destructive">We couldn’t load your saved details.</p>
            <Button type="button" variant="outline" onClick={() => void profileQuery.refetch()}>Try again</Button>
          </div>
        ) : (
          <form onSubmit={saveProfile} className="surface-card space-y-4 p-6">
            <div className="space-y-2">
              <Label htmlFor="details-name">Full name</Label>
              <Input id="details-name" required maxLength={100} autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="details-age">Age</Label>
                <Input id="details-age" type="number" required min={1} max={120} step={1} inputMode="numeric" value={age} onChange={(event) => setAge(event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="details-gender">Gender</Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger id="details-gender" aria-label="Gender"><SelectValue placeholder="Select gender" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                    <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="details-phone">Phone number</Label>
              <Input id="details-phone" type="tel" required maxLength={24} autoComplete="tel" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} placeholder="+1 555 123 4567" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="details-secondary-phone">Secondary phone number</Label>
              <Input id="details-secondary-phone" type="tel" required maxLength={24} autoComplete="tel-national" value={secondaryPhoneNumber} onChange={(event) => setSecondaryPhoneNumber(event.target.value)} placeholder="+1 555 987 6543" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="details-blood">Blood group</Label>
              <Select value={bloodGroup} onValueChange={setBloodGroup}>
                <SelectTrigger id="details-blood" aria-label="Blood group"><SelectValue placeholder="Select blood group" /></SelectTrigger>
                <SelectContent>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => <SelectItem key={group} value={group}>{group}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="details-conditions">Medical conditions <span className="text-muted-foreground">(optional)</span></Label>
              <Textarea id="details-conditions" maxLength={500} rows={4} value={medicalConditions} onChange={(event) => setMedicalConditions(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="details-email">Email address</Label>
              <Input id="details-email" type="email" readOnly value={user?.email ?? ""} />
            </div>
            <Button type="submit" className="w-full" disabled={saving || !user}>
              {saving ? "Saving…" : "Save profile"}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}