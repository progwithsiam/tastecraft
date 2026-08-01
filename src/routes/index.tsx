import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ChefHat,
  Clock,
  Leaf,
  Quote,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { ProductCard, ProductCardSkeleton } from "@/components/store/ProductCard";
import { categoriesQuery, productsQuery, settingsQuery } from "@/lib/queries";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "Noah's Mom Homemade | Fresh Homemade Cake, Pitha & Protein Food",
      },
      {
        name: "description",
        content:
          "Homemade cakes, traditional pitha and high-protein meal boxes baked to order in a home kitchen. Cash on delivery, bKash and Nagad accepted.",
      },
      { property: "og:title", content: "Noah's Mom Homemade" },
      {
        property: "og:description",
        content: "Fresh Homemade Cake, Pitha & Protein Food — baked to order, delivered fresh.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const CATEGORY_IMAGES: Record<string, string> = {
  cake: "/images/cake-chocolate.jpg",
  pitha: "/images/pitha-bhapa.jpg",
  "protein-food": "/images/protein-chicken.jpg",
};

const WHY_US = [
  {
    icon: ChefHat,
    title: "Cooked to order",
    body: "Nothing sits on a shelf. Every cake, pitha and meal box is made after you order.",
  },
  {
    icon: Leaf,
    title: "No preservatives",
    body: "Real butter, farm eggs, stone-ground rice flour. Clean labels, honest food.",
  },
  {
    icon: Truck,
    title: "Same-day delivery",
    body: "Order before 2pm and we deliver across Dhaka the very same evening.",
  },
  {
    icon: ShieldCheck,
    title: "Hygiene first",
    body: "A home kitchen held to restaurant standards, sealed and labelled packaging.",
  },
];

const REVIEWS = [
  {
    name: "Farhana Rahman",
    text: "The chocolate fudge cake was the softest I've had in Dhaka. Delivered warm, packed beautifully.",
  },
  {
    name: "Tanvir Ahmed",
    text: "Their protein boxes keep my whole week sorted. Real portions, real chicken, fair price.",
  },
  {
    name: "Nusrat Jahan",
    text: "Bhapa pitha exactly like my nanu made. Ordered three times this winter already.",
  },
];

const FAQS = [
  {
    q: "How do I place an order?",
    a: "Add items to your cart and checkout — no account needed. Just your name, phone number and address.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "Cash on Delivery, bKash and Nagad. For bKash and Nagad, send the amount and enter your Transaction ID at checkout.",
  },
  {
    q: "How long does delivery take?",
    a: "Orders placed before 2pm are delivered the same evening inside Dhaka. Cakes may need 24 hours' notice.",
  },
  {
    q: "Can I customise a cake?",
    a: "Absolutely. Message us on WhatsApp with your flavour, size and message on the cake, and we'll confirm pricing.",
  },
  {
    q: "Do you deliver outside Dhaka?",
    a: "We currently deliver inside Dhaka city. For nearby areas, contact us on WhatsApp and we'll try to arrange it.",
  },
];

function HomePage() {
  const { data: products, isLoading } = useQuery(productsQuery());
  const { data: categories } = useQuery(categoriesQuery());
  const { data: settings } = useQuery(settingsQuery());

  const featured = (products ?? []).filter((p) => p.is_featured).slice(0, 4);
  const showcase = featured.length ? featured : (products ?? []).slice(0, 4);

  return (
    <StoreLayout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-accent blur-3xl" />
        <div className="container-page relative grid items-center gap-12 py-14 md:py-24 lg:grid-cols-2">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" />
              Home kitchen · Dhaka
            </span>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
              Noah's Mom <span className="text-gradient-brand">Homemade</span>
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
              {settings?.tagline ?? "Fresh Homemade Cake, Pitha & Protein Food"}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition-transform hover:scale-[1.03]"
              >
                Order Now
                <ArrowRight className="size-4" />
              </Link>
              <a
                href="#categories"
                className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 text-sm font-semibold transition-colors hover:bg-accent"
              >
                Explore menu
              </a>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <Star className="size-4 fill-primary text-primary" /> 4.9 average rating
              </span>
              <span className="flex items-center gap-2">
                <Clock className="size-4 text-primary" /> Same-day delivery
              </span>
            </div>
          </div>

          <div className="relative animate-fade-in">
            <div className="overflow-hidden rounded-4xl border border-border shadow-[var(--shadow-lift)]">
              <img
                src="/images/hero.jpg"
                alt="Homemade cake, pitha and a protein bowl on a bright kitchen table"
                width={1536}
                height={1024}
                className="aspect-4/3 w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 left-4 hidden rounded-3xl border border-border bg-background p-4 shadow-[var(--shadow-lift)] sm:block">
              <p className="font-display text-2xl font-semibold">500+</p>
              <p className="text-xs text-muted-foreground">happy home deliveries</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="container-page scroll-mt-24 py-16">
        <SectionHeading
          eyebrow="Categories"
          title="Three things we make really well"
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(categories ?? []).map((c) => (
            <Link
              key={c.id}
              to="/products"
              search={{ category: c.slug, q: "" }}
              className="card-soft card-hover group overflow-hidden"
            >
              <div className="aspect-16/10 overflow-hidden bg-muted">
                <img
                  src={CATEGORY_IMAGES[c.slug] ?? c.image_url}
                  alt={c.name}
                  loading="lazy"
                  width={1024}
                  height={640}
                  className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between gap-4 p-5">
                <div>
                  <h3 className="font-display text-lg font-semibold">{c.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{c.description}</p>
                </div>
                <ArrowRight className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="surface-cream py-16">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Featured" title="Loved by our regulars" />
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:gap-3"
            >
              View all products <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : showcase.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="container-page py-16">
        <SectionHeading eyebrow="Why choose us" title="Homemade, never mass made" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_US.map((item) => (
            <div key={item.title} className="card-soft p-6">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <item.icon className="size-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="surface-cream py-16">
        <div className="container-page">
          <SectionHeading eyebrow="Reviews" title="What our customers say" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <figure key={r.name} className="card-soft p-6">
                <Quote className="size-6 text-primary" />
                <blockquote className="mt-4 text-sm leading-relaxed text-foreground">
                  “{r.text}”
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-accent font-display text-sm font-semibold text-accent-foreground">
                    {r.name.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{r.name}</p>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="size-3 fill-primary text-primary" />
                      ))}
                    </div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-page scroll-mt-24 py-16">
        <SectionHeading eyebrow="FAQ" title="Everything you might ask" />
        <div className="mx-auto mt-10 max-w-3xl">
          <Accordion type="single" collapsible className="w-full">
            {FAQS.map((f, i) => (
              <AccordionItem key={f.q} value={`item-${i}`}>
                <AccordionTrigger className="text-left font-display text-base font-semibold">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page pb-4">
        <div className="rounded-4xl bg-primary px-8 py-14 text-center shadow-[var(--shadow-glow)]">
          <h2 className="font-display text-3xl font-semibold text-primary-foreground sm:text-4xl">
            Hungry already?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-primary-foreground/85">
            Place your order today and taste the difference a home kitchen makes.
          </p>
          <Link
            to="/products"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-background px-7 py-3.5 text-sm font-semibold text-foreground transition-transform hover:scale-[1.03]"
          >
            Order Now <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </StoreLayout>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">{title}</h2>
    </div>
  );
}
