import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  className?: string;
  size?: "sm" | "md";
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  className,
  size = "md",
}: Props) {
  const btn =
    size === "sm"
      ? "size-8 rounded-lg"
      : "size-10 rounded-xl";
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-2xl border border-border bg-background p-1",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => onChange(Math.max(min, value - 1))}
        className={cn(
          btn,
          "inline-flex items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40",
        )}
        disabled={value <= min}
      >
        <Minus className="size-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => onChange(value + 1)}
        className={cn(
          btn,
          "inline-flex items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
        )}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
