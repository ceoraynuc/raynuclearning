import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badge = cva(
  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-5 [&_svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-line bg-surface-2 text-muted",
        ink: "border-transparent bg-ink text-ink-fg",
        outline: "border-line-strong text-fg",
        success: "border-transparent bg-success-bg text-success",
        danger: "border-transparent bg-danger-bg text-danger",
        warn: "border-transparent bg-warn-bg text-warn",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({ className, variant, ...p }: React.ComponentProps<"span"> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ variant }), className)} {...p} />;
}
