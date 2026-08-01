import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Mail, MapPin, Phone } from "lucide-react";
import { settingsQuery } from "@/lib/queries";

export function Footer() {
  const { data: settings } = useQuery(settingsQuery());

  return (
    <footer id="contact" className="mt-24 surface-cream border-t border-border">
      <div className="container-page grid gap-10 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <h3 className="font-display text-2xl font-semibold">
            Noah's Mom Homemade
          </h3>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {settings?.tagline || "Fresh Homemade Cake, Pitha & Protein Food"}. Every
            order is cooked in a home kitchen, in small batches, with no preservatives.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Shop
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/products" className="hover:text-primary">
                All Products
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-primary">
                Cart
              </Link>
            </li>
            <li>
              <Link to="/checkout" className="hover:text-primary">
                Checkout
              </Link>
            </li>
            <li>
              <Link to="/admin-login" className="hover:text-primary">
                Admin
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Contact
          </p>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 size-4 text-primary" />
              <a href={`tel:${settings?.contact_number ?? ""}`}>
                {settings?.contact_number || "—"}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 text-primary" />
              <a href={`mailto:${settings?.email ?? ""}`}>{settings?.email || "—"}</a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 text-primary" />
              <span>{settings?.address || "—"}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} Noah's Mom Homemade. All rights reserved.
          </p>
          <p>Handmade with love in Dhaka.</p>
        </div>
      </div>
    </footer>
  );
}
