import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { settingsQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({
    meta: [
      { title: "Settings | Noah's Mom Homemade Admin" },
      {
        name: "description",
        content: "Update delivery charge, store information and payment numbers.",
      },
      { property: "og:title", content: "Settings | Admin" },
      { property: "og:description", content: "Store configuration." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminSettings,
});

const input =
  "w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring/40";

function AdminSettings() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery(settingsQuery());
  const [form, setForm] = useState({
    store_name: "",
    tagline: "",
    contact_number: "",
    whatsapp_number: "",
    bkash_number: "",
    nagad_number: "",
    address: "",
    email: "",
    delivery_charge: "0",
  });

  useEffect(() => {
    if (!data) return;
    setForm({
      store_name: data.store_name,
      tagline: data.tagline,
      contact_number: data.contact_number,
      whatsapp_number: data.whatsapp_number,
      bkash_number: data.bkash_number,
      nagad_number: data.nagad_number,
      address: data.address,
      email: data.email,
      delivery_charge: String(data.delivery_charge),
    });
  }, [data]);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("settings")
        .update({
          ...form,
          delivery_charge: Number(form.delivery_charge) || 0,
        })
        .eq("id", 1);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Settings saved");
      void qc.invalidateQueries({ queryKey: ["settings"] });
    },
    onError: (e: Error) => toast.error("Could not save", { description: e.message }),
  });

  const fields: { key: keyof typeof form; label: string; type?: string }[] = [
    { key: "store_name", label: "Store name" },
    { key: "tagline", label: "Tagline" },
    { key: "contact_number", label: "Contact number" },
    { key: "whatsapp_number", label: "WhatsApp number (with country code)" },
    { key: "bkash_number", label: "bKash number" },
    { key: "nagad_number", label: "Nagad number" },
    { key: "email", label: "Email" },
    { key: "delivery_charge", label: "Delivery charge (৳)", type: "number" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Store information, payment numbers and delivery charge.
        </p>
      </div>

      {isLoading ? (
        <div className="h-96 animate-pulse rounded-3xl bg-muted" />
      ) : (
        <form
          className="card-soft space-y-4 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <label key={f.key} className="block">
                <span className="mb-2 block text-sm font-semibold">{f.label}</span>
                <input
                  type={f.type ?? "text"}
                  className={input}
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Store address</span>
            <textarea
              className={`${input} min-h-24`}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </label>
          <button
            type="submit"
            disabled={save.isPending}
            className="rounded-2xl bg-primary px-8 py-3.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {save.isPending ? "Saving…" : "Save settings"}
          </button>
        </form>
      )}
    </div>
  );
}
