import { Link, useRouterState } from "@tanstack/react-router";
import { Activity, Home, Users, User } from "lucide-react";
import type { ReactNode } from "react";
import { HeartLogo } from "@/components/HeartLogo";
import { usePrefs } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const items = [
  { to: "/dashboard", icon: Home, key: "home" },
  { to: "/history", icon: Activity, key: "heart" },
  { to: "/contacts", icon: Users, key: "contacts" },
  { to: "/profile", icon: User, key: "profile" },
] as const;

export function AppShell({ title, children }: { title?: string; children: ReactNode }) {
  const { t } = usePrefs();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3">
          <HeartLogo className="size-9" />
          <div className="min-w-0">
            <p className="font-display text-base font-semibold leading-tight">
              {title ?? t("appName")}
            </p>
            <p className="truncate text-xs text-muted-foreground">{t("appName")}</p>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-28 pt-5">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-stretch justify-around px-2 py-1.5">
          {items.map(({ to, icon: Icon, key }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  "flex flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs font-medium transition-colors",
                  active
                    ? "bg-secondary text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-5" />
                {t(key)}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
