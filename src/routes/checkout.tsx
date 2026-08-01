import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, Loader2, ShoppingCart } from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { EmptyState } from "@/components/store/EmptyState";
import { useCart } from "@/lib/cart";
import { formatBDT } from "@/lib/currency";
import { settingsQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { PAYMENT_LABELS, type PaymentMethod } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout | Noah's Mom Homemade" },
      {
        name: "description",
        content:
          "Place your order with Cash on Delivery, bKash or Nagad. No account needed — just your name, phone and address.",
      },
      { property: "og:title", content: "Checkout | Noah's Mom Homemade" },
      {
        property: "og:description",
        content: "Fast checkout with Cash on Delivery, bKash or Nagad.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckoutPage,
});

const inputClass =
  "w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40";

function CheckoutPage() {
  const { lines, subtotal, clear } = useCart();
  const { data: settings } = useQuery(settingsQuery());

  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    address: "",
    note: "",
    transaction_id: "",
  });
  const [method, setMethod] = useState<PaymentMethod>("cod");
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const delivery = Number(settings?.delivery_charge ?? 0);
  const total = subtotal + delivery;

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.customer_name.trim().length < 3) next["customer_name"] = "Please enter your full name";
    if (!/^[0-9+\-\s]{11,20}$/.test(form.phone.trim()))
      next["phone"] = "Enter a valid phone number";
    if (form.address.trim().length < 10) next["address"] = "Please enter your full address";
    if (method !== "cod" && form.transaction_id.trim().length < 4)
      next["transaction_id"] = "Enter the Transaction ID";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const placeOrder = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          customer_name: form.customer_name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          note: form.note.trim(),
          payment_method: method,
          transaction_id: method === "cod" ? "" : form.transaction_id.trim(),
          subtotal,
          delivery_charge: delivery,
          total,
        })
        .select("id, order_number")
        .single();

      if (error || !order) throw new Error(error?.message ?? "Order failed");

      const { error: itemsError } = await supabase.from("order_items").insert(
        lines.map((l) => ({
          order_id: order.id,
          product_id: l.productId,
          product_name: l.name,
          product_image: l.image,
          unit_price: l.price,
          quantity: l.quantity,
          line_total: l.price * l.quantity,
        })),
      );
      if (itemsError) throw new Error(itemsError.message);

      clear();
      setPlaced(order.order_number);
    } catch (e) {
      toast.error("We couldn't place your order", {
        description: e instanceof Error ? e.message : "Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (placed) {
    return (
      <StoreLayout>
        <div className="container-page py-24">
          <div className="card-soft mx-auto max-w-lg animate-fade-up p-10 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/10">
              <CheckCircle2 className="size-8 text-success" />
            </div>
            <h1 className="mt-6 font-display text-2xl font-semibold sm:text-3xl">
              Thank you! Your order has been placed successfully.
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Your order number is{" "}
              <span className="font-semibold text-foreground">{placed}</span>. We will
              call you shortly on your phone number to confirm delivery.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/products"
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
              >
                Order something else
              </Link>
              <Link
                to="/"
                className="rounded-full border border-border px-6 py-3 text-sm font-semibold hover:bg-accent"
              >
                Back home
              </Link>
            </div>
          </div>
        </div>
      </StoreLayout>
    );
  }

  if (lines.length === 0) {
    return (
      <StoreLayout>
        <div className="container-page py-20">
          <EmptyState
            icon={<ShoppingCart className="size-6" />}
            title="Your cart is empty"
            description="Add a few items before heading to checkout."
            action={
              <Link
                to="/products"
                className="inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
              >
                Browse products
              </Link>
            }
          />
        </div>
      </StoreLayout>
    );
  }

  return (
    <StoreLayout>
      <div className="container-page py-12">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Checkout</h1>
        <p className="mt-2 text-muted-foreground">
          No account needed — just tell us where to deliver.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_22rem]">
          <form
            className="card-soft space-y-5 p-6"
            onSubmit={(e) => {
              e.preventDefault();
              void placeOrder();
            }}
          >
            <Field label="Customer Name" error={errors["customer_name"]}>
              <input
                className={inputClass}
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                placeholder="e.g. Rahim Uddin"
              />
            </Field>

            <Field label="Phone Number" error={errors["phone"]}>
              <input
                className={inputClass}
                value={form.phone}
                inputMode="tel"
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="01XXXXXXXXX"
              />
            </Field>

            <Field label="Full Address" error={errors["address"]}>
              <textarea
                className={cn(inputClass, "min-h-28 resize-y")}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="House, road, area, city"
              />
            </Field>

            <Field label="Order Note (optional)">
              <textarea
                className={cn(inputClass, "min-h-20 resize-y")}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Delivery time preference, cake message, allergies…"
              />
            </Field>

            <div>
              <p className="mb-3 text-sm font-semibold">Payment Method</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {(Object.keys(PAYMENT_LABELS) as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    className={cn(
                      "rounded-2xl border px-4 py-3 text-sm font-medium transition-colors",
                      method === m
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border hover:bg-accent",
                    )}
                  >
                    {PAYMENT_LABELS[m]}
                  </button>
                ))}
              </div>
            </div>

            {method !== "cod" && (
              <div className="animate-fade-in rounded-2xl bg-accent/60 p-4">
                <p className="text-sm text-accent-foreground">
                  Send {formatBDT(total)} to our{" "}
                  <span className="font-semibold">
                    {method === "bkash" ? "bKash" : "Nagad"}
                  </span>{" "}
                  number{" "}
                  <span className="font-semibold">
                    {method === "bkash"
                      ? settings?.bkash_number
                      : settings?.nagad_number}
                  </span>{" "}
                  (Send Money), then enter the Transaction ID below.
                </p>
                <div className="mt-4">
                  <Field label="Transaction ID" error={errors["transaction_id"]}>
                    <input
                      className={inputClass}
                      value={form.transaction_id}
                      onChange={(e) =>
                        setForm({ ...form, transaction_id: e.target.value })
                      }
                      placeholder="e.g. 8N7A6B5C4D"
                    />
                  </Field>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition-transform hover:scale-[1.01] disabled:opacity-60"
            >
              {submitting && <Loader2 className="size-4 animate-spin" />}
              {submitting ? "Placing order…" : `Place Order · ${formatBDT(total)}`}
            </button>
          </form>

          <aside className="card-soft h-fit p-6 lg:sticky lg:top-28">
            <h2 className="font-display text-xl font-semibold">Your order</h2>
            <ul className="mt-5 space-y-4">
              {lines.map((l) => (
                <li key={l.productId} className="flex items-center gap-3">
                  <img
                    src={l.image}
                    alt={l.name}
                    loading="lazy"
                    width={96}
                    height={96}
                    className="size-12 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{l.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {l.quantity} × {formatBDT(l.price)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold tabular-nums">
                    {formatBDT(l.price * l.quantity)}
                  </p>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-3 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatBDT(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery charge</dt>
                <dd className="tabular-nums">{formatBDT(delivery)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3">
                <dt className="font-semibold">Total</dt>
                <dd className="font-display text-xl font-semibold text-primary tabular-nums">
                  {formatBDT(total)}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </StoreLayout>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-destructive">{error}</span>}
    </label>
  );
}
