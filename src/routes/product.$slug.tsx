import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Check, ShoppingBag } from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { ProductCard } from "@/components/store/ProductCard";
import { QuantityStepper } from "@/components/store/QuantityStepper";
import { productBySlugQuery, productsQuery, productImage } from "@/lib/queries";
import { formatBDT } from "@/lib/currency";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${titleize(params.slug)} | Noah's Mom Homemade` },
      {
        name: "description",
        content: `Order ${titleize(params.slug)} — freshly homemade and delivered across Dhaka by Noah's Mom Homemade.`,
      },
      { property: "og:title", content: `${titleize(params.slug)} | Noah's Mom Homemade` },
      {
        property: "og:description",
        content: `Order ${titleize(params.slug)} fresh from our home kitchen.`,
      },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductDetailsPage,
});

function titleize(slug: string) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function ProductDetailsPage() {
  const { slug } = Route.useParams();
  const { data: product, isLoading } = useQuery(productBySlugQuery(slug));
  const { data: allProducts } = useQuery(productsQuery());
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  if (isLoading) {
    return (
      <StoreLayout>
        <div className="container-page grid gap-10 py-12 lg:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-3xl bg-muted" />
          <div className="space-y-4">
            <div className="h-10 w-2/3 animate-pulse rounded-lg bg-muted" />
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
            <div className="h-12 w-40 animate-pulse rounded-2xl bg-muted" />
          </div>
        </div>
      </StoreLayout>
    );
  }

  if (!product) {
    return (
      <StoreLayout>
        <div className="container-page py-24 text-center">
          <h1 className="font-display text-3xl font-semibold">Product not found</h1>
          <p className="mt-2 text-muted-foreground">
            This item may have been removed from the menu.
          </p>
          <Link
            to="/products"
            className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
          >
            Back to products
          </Link>
        </div>
      </StoreLayout>
    );
  }

  const gallery = product.images?.length ? product.images : [productImage(product)];
  const related = (allProducts ?? [])
    .filter((p) => p.category_id === product.category_id && p.id !== product.id)
    .slice(0, 3);

  const handleAdd = () => {
    add(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: Number(product.price),
        image: productImage(product),
      },
      qty,
    );
    toast.success(`${product.name} added to cart`);
  };

  return (
    <StoreLayout>
      <div className="container-page py-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-4" /> Back to products
        </Link>
      </div>

      <section className="container-page grid gap-12 pb-16 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-4xl border border-border bg-muted shadow-[var(--shadow-soft)]">
            <img
              src={gallery[activeImage]}
              alt={product.name}
              width={1024}
              height={1024}
              className="aspect-square w-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="mt-4 flex gap-3">
              {gallery.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "size-20 overflow-hidden rounded-2xl border-2 transition-colors",
                    i === activeImage ? "border-primary" : "border-border",
                  )}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    loading="lazy"
                    width={160}
                    height={160}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="animate-fade-up">
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            {product.short_description}
          </p>
          <p className="mt-6 font-display text-4xl font-semibold text-primary">
            {formatBDT(Number(product.price))}
          </p>

          <div className="mt-6 space-y-2 text-sm text-muted-foreground">
            {["Cooked fresh after you order", "No preservatives or artificial colour", "Same-day delivery inside Dhaka"].map(
              (line) => (
                <p key={line} className="flex items-center gap-2">
                  <Check className="size-4 text-success" /> {line}
                </p>
              ),
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} />
            <button
              type="button"
              onClick={handleAdd}
              disabled={!product.is_available}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition-transform hover:scale-[1.02] disabled:opacity-50"
            >
              <ShoppingBag className="size-4" />
              {product.is_available ? "Add to Cart" : "Sold out"}
            </button>
            <Link
              to="/cart"
              className="inline-flex items-center justify-center rounded-2xl border border-border px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-accent"
            >
              View cart
            </Link>
          </div>

          <div className="mt-10 border-t border-border pt-8">
            <h2 className="font-display text-xl font-semibold">Description</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              {product.description || product.short_description}
            </p>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="surface-cream py-16">
          <div className="container-page">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">
              You may also like
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </StoreLayout>
  );
}
