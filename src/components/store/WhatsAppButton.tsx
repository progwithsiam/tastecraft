import { useQuery } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { settingsQuery } from "@/lib/queries";

export function WhatsAppButton() {
  const { data: settings } = useQuery(settingsQuery());
  const number = (settings?.whatsapp_number || "").replace(/[^0-9]/g, "");
  if (!number) return null;

  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent(
        "Hi Noah's Mom Homemade! I'd like to place an order.",
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 inline-flex size-14 items-center justify-center rounded-full bg-success text-success-foreground shadow-[var(--shadow-lift)] transition-transform hover:scale-110"
    >
      <MessageCircle className="size-6" />
    </a>
  );
}
