import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badge = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.75rem] font-bold leading-5 [&_svg]:size-3.5",
  {
    variants: {
      variant: {
        default: "bg-surface-2 text-muted",
        ink: "bg-ink text-ink-fg",
        brand: "bg-brand-soft text-brand",
        outline: "ring-1 ring-line-strong text-muted",
        success: "bg-success-bg text-success",
        danger: "bg-danger-bg text-danger",
        warn: "bg-warn-bg text-warn",
        pro: "bg-raynuc text-white",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({ className, variant, ...p }: React.ComponentProps<"span"> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ variant }), className)} {...p} />;
}
