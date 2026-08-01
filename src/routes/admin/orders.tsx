import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ChevronDown, Search,Trash2 } from "lucide-react";
import { ordersQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { formatBDT } from "@/lib/currency";
import {
  ORDER_STATUSES,
  PAYMENT_LABELS,
  type OrderStatus,
} from "@/lib/types";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/orders")({
  head: () => ({
    meta: [
      { title: "Orders | Noah's Mom Homemade Admin" },
      { name: "description", content: "View, search, filter and update customer orders." },
      { property: "og:title", content: "Orders | Admin" },
      { property: "og:description", content: "Manage customer orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminOrders,
});

function AdminOrders() {
  const qc = useQueryClient();
  const { data: orders, isLoading } = useQuery(ordersQuery());
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [openId, setOpenId] = useState<string | null>(null);

const updateStatus = useMutation({
  mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id);

    if (error) throw new Error(error.message);
  },
  onSuccess: () => {
    toast.success("Order status updated");
    void qc.invalidateQueries({ queryKey: ["orders"] });
  },
  onError: (e: Error) =>
    toast.error("Update failed", { description: e.message }),
});

const deleteOrder = useMutation({
  mutationFn: async (id: string) => {
    const { error } = await supabase
      .from("orders")
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  },
  onSuccess: () => {
    toast.success("Order deleted");
    void qc.invalidateQueries({ queryKey: ["orders"] });
  },
  onError: (e: Error) =>
    toast.error("Delete failed", { description: e.message }),
});


  const term = search.trim().toLowerCase();
  const list = (orders ?? []).filter((o) => {
    const matchStatus = filter === "all" || o.status === filter;
    const matchSearch =
      !term ||
      o.order_number.toLowerCase().includes(term) ||
      o.customer_name.toLowerCase().includes(term) ||
      o.phone.includes(term);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search, filter and update the status of every order.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:max-w-xs sm:flex-1">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, name or phone…"
            className="w-full rounded-2xl border border-border bg-background py-3 pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-ring/40"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["all", ...ORDER_STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-semibold capitalize transition-colors",
                filter === s
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:bg-accent",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {isLoading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-3xl bg-muted" />
          ))}

        {!isLoading && list.length === 0 && (
          <div className="card-soft p-10 text-center text-sm text-muted-foreground">
            No orders match your filters.
          </div>
        )}

        {list.map((o) => (
          <div key={o.id} className="card-soft overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenId(openId === o.id ? null : o.id)}
              className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left"
            >
              <div>
                <p className="font-semibold">{o.order_number}</p>
                <p className="text-xs text-muted-foreground">
                  {o.customer_name} · {o.phone} ·{" "}
                  {new Date(o.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold tabular-nums">
                  {formatBDT(Number(o.total))}
                </span>
                <StatusBadge status={o.status} />
                <ChevronDown
                  className={cn(
                    "size-4 text-muted-foreground transition-transform",
                    openId === o.id && "rotate-180",
                  )}
                />
              </div>
            </button>

            {openId === o.id && (
              <div className="animate-fade-in border-t border-border p-5">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2 text-sm">
                    <p className="font-semibold">Delivery details</p>
                    <p className="text-muted-foreground">{o.address}</p>
                    {o.note && (
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Note:</span>{" "}
                        {o.note}
                      </p>
                    )}
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Payment:</span>{" "}
                      {PAYMENT_LABELS[o.payment_method]}
                      {o.transaction_id ? ` · TrxID ${o.transaction_id}` : ""}
                    </p>
                  </div>

                  <div className="space-y-2 text-sm">
                    <p className="font-semibold">Items</p>
                    <ul className="space-y-1.5">
                      {(o.order_items ?? []).map((it) => (
                        <li key={it.id} className="flex justify-between gap-4">
                          <span className="text-muted-foreground">
                            {it.quantity} × {it.product_name}
                          </span>
                          <span className="tabular-nums">
                            {formatBDT(Number(it.line_total))}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex justify-between border-t border-border pt-2 text-muted-foreground">
                      <span>Delivery</span>
                      <span className="tabular-nums">
                        {formatBDT(Number(o.delivery_charge))}
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span className="tabular-nums">{formatBDT(Number(o.total))}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-5">
                  <span className="text-sm font-semibold">Update status:</span>
                  {ORDER_STATUSES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      disabled={updateStatus.isPending || o.status === s}
                      onClick={() => updateStatus.mutate({ id: o.id, status: s })}
                      className={cn(
                        "rounded-full border px-4 py-2 text-xs font-semibold capitalize transition-colors disabled:opacity-40",
                        o.status === s
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:bg-accent",
                      )}
                    >
                      {s}
                    </button>
                  ))}
<button
  type="button"
  onClick={() => {
    if (confirm("Delete this order?")) {
      deleteOrder.mutate(o.id);
    }
  }}
  disabled={deleteOrder.isPending}
  className="ml-auto flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
>
  <Trash2 className="h-4 w-4" />
  Delete
</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
