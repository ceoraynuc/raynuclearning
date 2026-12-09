import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const card = cva("rounded-[20px]", {
  variants: {
    variant: {
      /** Default content surface. */
      default: "bg-surface ring-1 ring-line shadow-sm",
      /** Lifted: hero tiles and focal content. */
      raised: "bg-surface shadow-lift ring-1 ring-line/60",
      /** Quiet grouping on the page background. */
      muted: "bg-surface-2",
      /** Dark feature panel (countdowns, highlights). Inverts in dark mode via tokens. */
      ink: "bg-[#0f1218] text-white ring-1 ring-white/5 dark:bg-surface-2 dark:ring-line",
      /** Interactive card. */
      interactive: "bg-surface ring-1 ring-line shadow-sm transition hover:ring-line-strong hover:shadow-soft",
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
  return <h3 className={cn("text-[15px] font-semibold tracking-[-0.01em]", className)} {...p} />;
}
export function CardDescription({ className, ...p }: React.ComponentProps<"p">) {
  return <p className={cn("text-sm text-muted", className)} {...p} />;
}
export function CardContent({ className, ...p }: React.ComponentProps<"div">) {
  return <div className={cn("p-5 sm:p-6", className)} {...p} />;
}
