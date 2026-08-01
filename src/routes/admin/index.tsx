import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  BadgeDollarSign,
  CheckCircle2,
  Clock3,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import { ordersQuery } from "@/lib/queries";
import { formatBDT } from "@/lib/currency";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Dashboard | Noah's Mom Homemade Admin" },
      { name: "description", content: "Sales overview and order statistics." },
      { property: "og:title", content: "Admin Dashboard" },
      { property: "og:description", content: "Sales overview and order statistics." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminOverview,
});

function AdminOverview() {
  const { data: orders, isLoading } = useQuery(ordersQuery());
  const list = orders ?? [];

  const count = (s: string) => list.filter((o) => o.status === s).length;
  const revenue = list
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total), 0);

  const stats = [
    { label: "Total Orders", value: String(list.length), icon: ShoppingBag },
    { label: "Total Revenue", value: formatBDT(revenue), icon: BadgeDollarSign },
    { label: "Pending", value: String(count("pending")), icon: Clock3 },
    { label: "Confirmed", value: String(count("confirmed")), icon: CheckCircle2 },
    { label: "Delivered", value: String(count("delivered")), icon: Truck },
    { label: "Cancelled", value: String(count("cancelled")), icon: XCircle },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A live snapshot of your store performance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card-soft p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <s.icon className="size-4 text-primary" />
            </div>
            <p className="mt-3 font-display text-3xl font-semibold">
              {isLoading ? (
                <span className="inline-block h-8 w-24 animate-pulse rounded bg-muted" />
              ) : (
                s.value
              )}
            </p>
          </div>
        ))}
      </div>

      <div className="card-soft overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-display text-lg font-semibold">Recent orders</h2>
        </div>
        <div className="divide-y divide-border">
          {isLoading && (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-10 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          )}
          {!isLoading && list.length === 0 && (
            <p className="p-8 text-center text-sm text-muted-foreground">
              No orders yet. They'll appear here as soon as customers check out.
            </p>
          )}
          {list.slice(0, 6).map((o) => (
            <div
              key={o.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            >
              <div>
                <p className="text-sm font-semibold">{o.order_number}</p>
                <p className="text-xs text-muted-foreground">
                  {o.customer_name} · {o.phone}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold tabular-nums">
                  {formatBDT(Number(o.total))}
                </span>
                <StatusBadge status={o.status} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
