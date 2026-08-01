import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { productImage } from "@/lib/queries";
import { formatBDT } from "@/lib/currency";
import { useCart } from "@/lib/cart";
import { QuantityStepper } from "./QuantityStepper";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);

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
    toast.success(`${product.name} added to cart`, {
      description: `${qty} × ${formatBDT(Number(product.price))}`,
    });
    setQty(1);
  };

  return (
    <article className="card-soft card-hover group flex flex-col overflow-hidden">
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-4/3 overflow-hidden bg-muted"
      >
        <img
          src={productImage(product)}
          alt={product.name}
          loading="lazy"
          width={1024}
          height={768}
          className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {!product.is_available && (
          <span className="absolute left-3 top-3 rounded-full bg-foreground/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-background">
            Sold out
          </span>
        )}
        {product.is_featured && product.is_available && (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary-foreground">
            Bestseller
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link to="/product/$slug" params={{ slug: product.slug }}>
          <h3 className="font-display text-lg font-semibold leading-snug hover:text-primary">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {product.short_description}
        </p>

        <p className="mt-4 font-display text-xl font-semibold text-primary">
          {formatBDT(Number(product.price))}
        </p>

        <div className="mt-4 flex items-center gap-2">
          <QuantityStepper value={qty} onChange={setQty} size="sm" />
          <button
            type="button"
            onClick={handleAdd}
            disabled={!product.is_available}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="size-4" />
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card-soft overflow-hidden">
      <div className="aspect-4/3 animate-pulse bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-full animate-pulse rounded-md bg-muted" />
        <div className="h-6 w-24 animate-pulse rounded-md bg-muted" />
        <div className="h-10 w-full animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
