import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { isProfileComplete } from "@/lib/profile-completion";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, age, gender, phone_number, secondary_phone_number, blood_group, medical_conditions, email")
      .eq("user_id", data.user.id)
      .maybeSingle();
    if (profileError) throw profileError;

    if (!isProfileComplete(profile) && location.pathname !== "/profile-completion") {
      throw redirect({ to: "/profile-completion" });
    }
    if (isProfileComplete(profile) && location.pathname === "/profile-completion") {
      throw redirect({ to: "/dashboard" });
    }

    return { user: data.user };
  },
  component: () => <Outlet />,
});
