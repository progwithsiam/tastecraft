import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { categoriesQuery, productsQuery, productImage } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { formatBDT } from "@/lib/currency";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/products")({
  head: () => ({
    meta: [
      { title: "Products | Noah's Mom Homemade Admin" },
      { name: "description", content: "Add, edit and remove products and categories." },
      { property: "og:title", content: "Products | Admin" },
      { property: "og:description", content: "Manage the product catalogue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminProducts,
});

const input =
  "w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring/40";

const emptyForm = {
  name: "",
  slug: "",
  short_description: "",
  description: "",
  price: "0",
  images: "",
  category_id: "",
  is_featured: false,
  is_available: true,
};

function AdminProducts() {
  const qc = useQueryClient();
  const { data: products, isLoading } = useQuery(productsQuery());
  const { data: categories } = useQuery(categoriesQuery());
  const [editing, setEditing] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

const fileInputRef = useRef<HTMLInputElement>(null);
const [uploading, setUploading] = useState(false);

  const openNew = () => {
    setEditing(null);
    setForm({ ...emptyForm, category_id: categories?.[0]?.id ?? "" });
    setOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      slug: p.slug,
      short_description: p.short_description,
      description: p.description,
      price: String(p.price),
      images: (p.images ?? []).join(", "),
      category_id: p.category_id ?? "",
      is_featured: p.is_featured,
      is_available: p.is_available,
    });
    setOpen(true);
  };

const uploadImage = async (file: File) => {
  try {
    setUploading(true);

    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from("Products")
      .upload(fileName, file);

    if (error) throw error;

    const { data } = supabase.storage
      .from("Products")
      .getPublicUrl(fileName);

    setForm((prev) => ({
      ...prev,
      images: data.publicUrl,
    }));

    toast.success("Image uploaded");
  } catch (err: any) {
    toast.error(err.message);
  } finally {
    setUploading(false);
  }
}; 
 const save = useMutation({
    mutationFn: async () => {
      const payload = {
        name: form.name.trim(),
        slug:
          form.slug.trim() ||
          form.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        short_description: form.short_description.trim(),
        description: form.description.trim(),
        price: Number(form.price) || 0,
        images: form.images
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        category_id: form.category_id || null,
        is_featured: form.is_featured,
        is_available: form.is_available,
      };
      const res = editing
        ? await supabase.from("products").update(payload).eq("id", editing.id)
        : await supabase.from("products").insert(payload);
      if (res.error) throw new Error(res.error.message);
    },
    onSuccess: () => {
      toast.success(editing ? "Product updated" : "Product added");
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (e: Error) => toast.error("Could not save", { description: e.message }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Product deleted");
      void qc.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (e: Error) => toast.error("Could not delete", { description: e.message }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {products?.length ?? 0} items across {categories?.length ?? 0} categories.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
        >
          <Plus className="size-4" /> Add Product
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading &&
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-3xl bg-muted" />
          ))}
        {(products ?? []).map((p) => (
          <div key={p.id} className="card-soft overflow-hidden">
            <img
              src={productImage(p)}
              alt={p.name}
              loading="lazy"
              width={512}
              height={384}
              className="aspect-4/3 w-full object-cover"
            />
            <div className="p-4">
              <p className="font-display text-base font-semibold">{p.name}</p>
              <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                {p.short_description}
              </p>
              <p className="mt-2 text-sm font-semibold text-primary">
                {formatBDT(Number(p.price))}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border py-2 text-xs font-semibold hover:bg-accent"
                >
                  <Pencil className="size-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Delete "${p.name}"?`)) remove.mutate(p.id);
                  }}
                  className="inline-flex items-center justify-center rounded-xl border border-border px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-foreground/40 p-4 backdrop-blur-sm">
          <div className="card-soft my-8 w-full max-w-lg p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">
                {editing ? "Edit product" : "Add product"}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl p-2 hover:bg-accent"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </div>

            <form
              className="mt-5 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                save.mutate();
              }}
            >
              <Labeled label="Name">
                <input
                  required
                  className={input}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Labeled>
              <Labeled label="Slug (leave blank to auto-generate)">
                <input
                  className={input}
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                />
              </Labeled>
              <Labeled label="Short description">
                <input
                  className={input}
                  value={form.short_description}
                  onChange={(e) =>
                    setForm({ ...form, short_description: e.target.value })
                  }
                />
              </Labeled>
              <Labeled label="Full description">
                <textarea
                  className={cn(input, "min-h-24")}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Labeled>
              <div className="grid gap-4 sm:grid-cols-2">
                <Labeled label="Price (৳)">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className={input}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </Labeled>
                <Labeled label="Category">
                  <select
                    className={input}
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  >
                    <option value="">Uncategorised</option>
                    {(categories ?? []).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Labeled>
              </div>
              <Labeled label="Product Image">

  <input
    ref={fileInputRef}
    type="file"
    accept="image/*"
    className="hidden"
    onChange={async (e) => {
      const file = e.target.files?.[0];
      if (file) {
        await uploadImage(file);
      }
    }}
  />

  <button
    type="button"
    onClick={() => fileInputRef.current?.click()}
    className="rounded-xl bg-primary px-4 py-2 text-primary-foreground"
    disabled={uploading}
  >
    {uploading ? "Uploading..." : "📷 Upload Image"}
  </button>

  {form.images && (
    <img
      src={form.images}
      alt="Preview"
      className="mt-4 h-40 w-full rounded-xl object-cover"
    />
  )}

</Labeled>
              <div className="flex flex-wrap gap-5 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm({ ...form, is_featured: e.target.checked })
                    }
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_available}
                    onChange={(e) =>
                      setForm({ ...form, is_available: e.target.checked })
                    }
                  />
                  Available
                </label>
              </div>

              <button
                type="submit"
                disabled={save.isPending}
                className="w-full rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
              >
                {save.isPending ? "Saving…" : "Save product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      {children}
    </label>
  );
}
