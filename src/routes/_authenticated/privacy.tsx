import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, Database, LockKeyhole, MapPin, ShieldCheck, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/privacy")({
  head: () => ({ meta: [
    { title: "Privacy - Heart Monitor" },
    { name: "description", content: "Understand how your Heart Monitor profile, location, and contacts are used." },
    { property: "og:title", content: "Privacy - Heart Monitor" },
    { property: "og:description", content: "Understand how your Heart Monitor profile, location, and contacts are used." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { t } = usePrefs();
  return <AppShell title="Privacy">
    <Button asChild variant="ghost" className="mb-5 -ml-2 gap-2"><Link to="/profile"><ChevronLeft className="size-4" />{t("profile")}</Link></Button>
    <h1 className="font-display text-2xl font-semibold">Privacy</h1>
    <section className="mt-5 divide-y divide-border rounded-lg border border-border bg-card px-5">
      <div className="flex gap-4 py-5"><MapPin className="size-5 shrink-0 text-primary" /><div><h2 className="font-semibold">Location sharing</h2><p className="mt-1 text-sm text-muted-foreground">Location is requested only when you analyze a reading that triggers an alert or use Emergency. If available, its Google Maps link is shared with your saved emergency contacts. Alerts are still attempted if location is unavailable.</p></div></div>
      <div className="flex gap-4 py-5"><Users className="size-5 shrink-0 text-primary" /><div><h2 className="font-semibold">Your emergency contacts</h2><p className="mt-1 text-sm text-muted-foreground">Only contacts saved to your account receive your emergency alerts.</p><Button asChild variant="link" className="h-auto px-0"><Link to="/contacts">Manage contacts</Link></Button></div></div>
      <div className="flex gap-4 py-5"><Database className="size-5 shrink-0 text-primary" /><div><h2 className="font-semibold">Your health history</h2><p className="mt-1 text-sm text-muted-foreground">Readings and available locations are saved to your account so you can review them later.</p><Button asChild variant="link" className="h-auto px-0"><Link to="/history">View history</Link></Button></div></div>
    </section>
    <section className="mt-5 rounded-lg border border-border bg-secondary p-5">
      <div className="flex items-center gap-3"><ShieldCheck className="size-5 text-primary" /><h2 className="font-semibold">Your account, your data</h2></div>
      <p className="mt-2 text-sm text-secondary-foreground">Your profile, contacts, and readings are restricted to your signed-in account. Alert details are sent to your saved contacts through the connected email and SMS services.</p>
    </section>
    <div className="mt-5 flex gap-3 text-sm text-muted-foreground"><LockKeyhole className="size-4 shrink-0" /><p>You can delete your account and its saved data from your Profile page.</p></div>
  </AppShell>;
}