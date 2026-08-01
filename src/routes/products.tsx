import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, PackageOpen } from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { ProductCard, ProductCardSkeleton } from "@/components/store/ProductCard";
import { EmptyState } from "@/components/store/EmptyState";
import { categoriesQuery, productsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

interface ProductSearch {
  category: string;
  q: string;
}

export const Route = createFileRoute("/products")({
  validateSearch: (search: Record<string, unknown>): ProductSearch => ({
    category: typeof search["category"] === "string" ? (search["category"] as string) : "all",
    q: typeof search["q"] === "string" ? (search["q"] as string) : "",
  }),
  head: () => ({
    meta: [
      { title: "Shop Cake, Pitha & Protein Food | Noah's Mom Homemade" },
      {
        name: "description",
        content:
          "Browse homemade cakes, traditional pitha and high-protein meal boxes. Fresh, preservative-free and delivered across Dhaka.",
      },
      { property: "og:title", content: "Shop | Noah's Mom Homemade" },
      {
        property: "og:description",
        content: "Homemade cake, pitha and protein food, made to order.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const { category, q } = Route.useSearch();
  const navigate = useNavigate({ from: "/products" });
  const { data: products, isLoading } = useQuery(productsQuery());
  const { data: categories } = useQuery(categoriesQuery());

  const activeCategory = categories?.find((c) => c.slug === category);
  const term = q.trim().toLowerCase();

  const filtered = (products ?? []).filter((p) => {
    const matchesCategory =
      category === "all" || (activeCategory && p.category_id === activeCategory.id);
    const matchesSearch =
      !term ||
      p.name.toLowerCase().includes(term) ||
      p.short_description.toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  const setSearch = (next: Partial<ProductSearch>) =>
    navigate({ search: (prev: ProductSearch) => ({ ...prev, ...next }), replace: true });

  const tabs = [{ slug: "all", name: "All" }, ...(categories ?? [])];

  return (
    <StoreLayout>
      <section className="surface-cream border-b border-border">
        <div className="container-page py-12 md:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Our menu
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">
            Freshly made, every order
          </h1>
          <p className="mt-3 max-w-lg text-muted-foreground">
            Cakes, pitha and protein food cooked in small batches after you order.
          </p>
        </div>
      </section>

      <section className="container-page py-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button
                key={t.slug}
                type="button"
                onClick={() => setSearch({ category: t.slug })}
                className={cn(
                  "rounded-full border px-5 py-2.5 text-sm font-medium transition-colors",
                  category === t.slug
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {t.name}
              </button>
            ))}
          </div>

          <div className="relative w-full md:max-w-xs">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={q}
              onChange={(e) => setSearch({ q: e.target.value })}
              placeholder="Search products…"
              aria-label="Search products"
              className="w-full rounded-full border border-border bg-background py-3 pl-11 pr-4 text-sm outline-none transition-shadow focus:ring-2 focus:ring-ring/40"
            />
          </div>
        </div>

        <div className="mt-8">
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<PackageOpen className="size-6" />}
              title="No products found"
              description="Try a different category or search term — new items are added every week."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </StoreLayout>
  );
}
