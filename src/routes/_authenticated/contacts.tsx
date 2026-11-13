import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Mail, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { usePrefs } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/contacts")({
  head: () => ({
    meta: [
      { title: "Emergency contacts - Heart Monitor" },
      { name: "description", content: "Add and manage the people who get alerted when your heart rate is abnormal." },
      { property: "og:title", content: "Emergency contacts - Heart Monitor" },
      { property: "og:description", content: "Add and manage the people who get alerted when your heart rate is abnormal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Contacts,
});

interface Draft {
  id: string | null;
  full_name: string;
  phone: string;
  email: string;
}

const empty: Draft = { id: null, full_name: "", phone: "", email: "" };

function Contacts() {
  const { t } = usePrefs();
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("emergency_contacts")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const save = useMutation({
    mutationFn: async (d: Draft) => {
      const { data: userRes } = await supabase.auth.getUser();
      const userId = userRes.user?.id;
      if (!userId) throw new Error("You are signed out");
      const payload = { full_name: d.full_name, phone: d.phone, email: d.email };
      if (d.id) {
        const { error } = await supabase.from("emergency_contacts").update(payload).eq("id", d.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("emergency_contacts")
          .insert({ ...payload, user_id: userId });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success("Contact saved");
      setDraft(null);
      qc.invalidateQueries({ queryKey: ["contacts"] });
      qc.invalidateQueries({ queryKey: ["contact-count"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("emergency_contacts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Contact removed");
      qc.invalidateQueries({ queryKey: ["contacts"] });
      qc.invalidateQueries({ queryKey: ["contact-count"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AppShell title={t("emergencyContacts")}>
      <p className="text-sm text-muted-foreground">
        These people receive an SMS and an email with your location when an emergency is detected.
      </p>

      {draft ? (
        <form
          className="surface-card mt-4 space-y-4 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate(draft);
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="c-name">{t("fullName")}</Label>
            <Input id="c-name" required value={draft.full_name} onChange={(e) => setDraft({ ...draft, full_name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-phone">{t("phone")}</Label>
            <Input id="c-phone" required type="tel" placeholder="+15558675310" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-email">{t("email")}</Label>
            <Input id="c-email" required type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={save.isPending}>
              {t("save")}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setDraft(null)}>
              {t("cancel")}
            </Button>
          </div>
        </form>
      ) : (
        <Button className="mt-4 w-full" onClick={() => setDraft(empty)}>
          <Plus className="mr-2 size-4" />
          {t("addContact")}
        </Button>
      )}

      <div className="mt-5 space-y-3">
        {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {!isLoading && (data?.length ?? 0) === 0 && (
          <div className="surface-card p-8 text-center text-muted-foreground">{t("noContacts")}</div>
        )}
        {data?.map((c) => (
          <div key={c.id} className="surface-card flex items-start gap-3 p-4">
            <div className="flex-1">
              <p className="font-semibold">{c.full_name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Phone className="size-3.5" /> {c.phone}
              </p>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Mail className="size-3.5" /> {c.email}
              </p>
            </div>
            <div className="flex gap-1">
              <Button size="icon" variant="ghost" aria-label={t("edit")} onClick={() => setDraft({ id: c.id, full_name: c.full_name, phone: c.phone, email: c.email })}>
                <Pencil className="size-4" />
              </Button>
              <Button size="icon" variant="ghost" aria-label={t("delete")} onClick={() => remove.mutate(c.id)}>
                <Trash2 className="size-4 text-danger" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
