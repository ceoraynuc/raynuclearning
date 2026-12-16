import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const card = cva("rounded-[20px]", {
  variants: {
    variant: {
      /** Default content surface. */
      default: "border border-line bg-surface",
      /** Lifted: hero tiles and focal content. */
      raised: "border border-line bg-surface shadow-soft",
      /** Quiet grouping on the page background. */
      muted: "bg-surface-2",
      /** Dark feature panel (countdowns, highlights). Inverts in dark mode via tokens. */
      ink: "bg-panel text-white ring-1 ring-white/5 dark:ring-line",
      /** Interactive card. */
      interactive: "border border-line bg-surface transition-colors hover:border-line-strong",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Card({ className, variant, ...p }: React.ComponentProps<"div"> & VariantProps<typeof card>) {
  return <div className={cn(card({ variant }), className)} {...p} />;
}
export function CardHeader({ className, ...p }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-1 p-5 pb-0 sm:p-6 sm:pb-0", className)} {...p} />;
}
export function CardTitle({ className, ...p }: React.ComponentProps<"h3">) {
  return <h3 className={cn("text-[1.0625rem] font-bold", className)} {...p} />;
}
export function CardDescription({ className, ...p }: React.ComponentProps<"p">) {
  return <p className={cn("text-sm text-muted", className)} {...p} />;
}
export function CardContent({ className, ...p }: React.ComponentProps<"div">) {
  return <div className={cn("p-5 sm:p-6", className)} {...p} />;
}
