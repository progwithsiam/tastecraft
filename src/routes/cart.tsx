import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShoppingCart, Trash2 } from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { EmptyState } from "@/components/store/EmptyState";
import { QuantityStepper } from "@/components/store/QuantityStepper";
import { useCart } from "@/lib/cart";
import { formatBDT } from "@/lib/currency";
import { settingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart | Noah's Mom Homemade" },
      {
        name: "description",
        content:
          "Review your homemade cake, pitha and protein food order before checking out.",
      },
      { property: "og:title", content: "Your Cart | Noah's Mom Homemade" },
      {
        property: "og:description",
        content: "Review your order and proceed to checkout.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { lines, subtotal, setQuantity, remove } = useCart();
  const { data: settings } = useQuery(settingsQuery());
  const delivery = lines.length ? Number(settings?.delivery_charge ?? 0) : 0;

  return (
    <StoreLayout>
      <div className="container-page py-12">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Your cart</h1>
        <p className="mt-2 text-muted-foreground">
          {lines.length ? `${lines.length} item(s) ready to go` : "Nothing here yet"}
        </p>

        {lines.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              icon={<ShoppingCart className="size-6" />}
              title="Your cart is empty"
              description="Browse our homemade cakes, pitha and protein boxes and add something delicious."
              action={
                <Link
                  to="/products"
                  className="inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
                >
                  Start shopping
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_22rem]">
            <div className="space-y-4">
              {lines.map((line) => (
                <div
                  key={line.productId}
                  className="card-soft flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={line.image}
                    alt={line.name}
                    loading="lazy"
                    width={160}
                    height={160}
                    className="size-24 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      to="/product/$slug"
                      params={{ slug: line.slug }}
                      className="font-display text-lg font-semibold hover:text-primary"
                    >
                      {line.name}
                    </Link>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatBDT(line.price)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <QuantityStepper
                      value={line.quantity}
                      size="sm"
                      onChange={(n) => setQuantity(line.productId, n)}
                    />
                    <p className="w-24 text-right font-semibold tabular-nums">
                      {formatBDT(line.price * line.quantity)}
                    </p>
                    <button
                      type="button"
                      aria-label={`Remove ${line.name}`}
                      onClick={() => remove(line.productId)}
                      className="inline-flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="card-soft h-fit p-6 lg:sticky lg:top-28">
              <h2 className="font-display text-xl font-semibold">Order summary</h2>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="font-medium tabular-nums">{formatBDT(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Delivery charge</dt>
                  <dd className="font-medium tabular-nums">{formatBDT(delivery)}</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-base">
                  <dt className="font-semibold">Total</dt>
                  <dd className="font-display text-xl font-semibold text-primary tabular-nums">
                    {formatBDT(subtotal + delivery)}
                  </dd>
                </div>
              </dl>
              <Link
                to="/checkout"
                className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition-transform hover:scale-[1.02]"
              >
                Proceed to Checkout
              </Link>
              <Link
                to="/products"
                className="mt-3 inline-flex w-full items-center justify-center rounded-2xl border border-border px-6 py-3 text-sm font-medium transition-colors hover:bg-accent"
              >
                Continue shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
