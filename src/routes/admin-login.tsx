import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Loader2, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { createFirstAdmin } from "@/lib/admin.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { title: "Admin Login | Noah's Mom Homemade" },
      {
        name: "description",
        content: "Secure staff area for managing products, orders and store settings.",
      },
      { property: "og:title", content: "Admin Login | Noah's Mom Homemade" },
      { property: "og:description", content: "Staff access only." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLoginPage,
});

const inputClass =
  "w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none transition-shadow focus:ring-2 focus:ring-ring/40";

function AdminLoginPage() {
  const navigate = useNavigate();
  const bootstrap = useServerFn(createFirstAdmin);
  const [mode, setMode] = useState<"login" | "setup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "setup") {
        await bootstrap({ data: { email, password } });
        toast.success("Admin account created. Signing you in…");
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      await navigate({ to: "/admin" });
    } catch (err) {
      toast.error(
        mode === "setup" ? "Could not create admin" : "Sign in failed",
        { description: err instanceof Error ? err.message : "Please try again." },
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 py-16">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2.5 text-center"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-primary font-display font-semibold text-primary-foreground">
            N
          </span>
          <span className="font-display text-lg font-semibold">
            Noah's Mom Homemade
          </span>
        </Link>

        <div className="card-soft p-8">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Lock className="size-5" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-semibold">
            {mode === "login" ? "Admin sign in" : "Create the first admin"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "login"
              ? "Staff access only. Manage products, orders and settings."
              : "This one-time setup only works while no admin account exists yet."}
          </p>

          <form className="mt-6 space-y-4" onSubmit={submit}>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="admin@noahsmomhomemade.com"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">Password</span>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder="At least 8 characters"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.01] disabled:opacity-60"
            >
              {busy && <Loader2 className="size-4 animate-spin" />}
              {mode === "login" ? "Sign in" : "Create admin & sign in"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "setup" : "login")}
            className={cn(
              "mt-5 w-full text-center text-sm font-medium text-muted-foreground hover:text-primary",
            )}
          >
            {mode === "login"
              ? "First time here? Create the admin account"
              : "Already have an admin account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
