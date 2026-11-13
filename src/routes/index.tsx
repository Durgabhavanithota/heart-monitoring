import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Activity, MapPin, ShieldAlert, Users } from "lucide-react";
import { HeartLogo } from "@/components/HeartLogo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Heart Monitor - know your BPM, alert your people" },
      {
        name: "description",
        content:
          "Enter your heart rate, get an instant safety status and send automatic SMS and email alerts with your location to your emergency contacts.",
      },
      { property: "og:title", content: "Heart Monitor - know your BPM, alert your people" },
      {
        property: "og:description",
        content:
          "Instant heart-rate analysis, personal history and automatic emergency alerts with your live location.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: Activity, title: "Instant BPM analysis", text: "Clear normal, high and dangerous status for every reading." },
  { icon: ShieldAlert, title: "Automatic alerts", text: "SMS and email go out on their own when a reading is risky." },
  { icon: Users, title: "Your own contacts", text: "Add the people who should be told, and only them." },
  { icon: MapPin, title: "Location shared", text: "Every alert carries a Google Maps link to where you are." },
];

function Landing() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard", replace: true });
  }, [loading, user, navigate]);

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-3">
          <HeartLogo className="size-10" beat />
          <span className="font-display text-lg font-semibold">Heart Monitor</span>
        </div>
        <Button asChild variant="ghost">
          <Link to="/auth">{user ? "Open app" : "Sign in"}</Link>
        </Button>
      </header>

      <main className="mx-auto w-full max-w-4xl px-5 pb-20">
        <section className="hero-gradient rounded-3xl px-6 py-12 text-center shadow-card sm:px-12 sm:py-16">
          <p className="text-sm font-medium uppercase tracking-widest opacity-90">Personal heart safety</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
            Check your heart rate. We handle the emergency.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base opacity-95">
            Enter your BPM and get an instant status. If something looks wrong, your saved contacts
            receive an SMS and email with your location - automatically.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="secondary" className="rounded-full px-8">
              <Link to="/auth">Create free account</Link>
            </Button>
          </div>
        </section>

        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="surface-card p-5">
              <Icon className="size-6 text-primary" />
              <h2 className="mt-3 text-lg font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </section>

        <p className="mt-10 text-center text-xs text-muted-foreground">
          Heart Monitor supports your care routine. It is not a medical device - call your local
          emergency number in a crisis.
        </p>
      </main>
    </div>
  );
}
