import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  // Flat, quiet buttons: one solid fill or one 1px border, no lips, no gradients.
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-semibold tracking-[-0.005em] transition-colors duration-150 disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-[1.05em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-brand text-brand-fg hover:bg-brand-hover active:bg-brand-press",
        ink: "bg-ink text-ink-fg hover:opacity-90",
        secondary: "border border-line-strong bg-surface text-fg hover:border-fg/25 hover:bg-surface-2",
        soft: "bg-brand-soft text-brand hover:bg-brand-soft/70",
        ghost: "text-fg hover:bg-surface-2",
        outline: "border border-line-strong text-fg hover:bg-surface-2",
        danger: "bg-danger text-white hover:opacity-90",
        raynuc: "bg-brand text-brand-fg hover:bg-brand-hover active:bg-brand-press",
        link: "h-auto px-0 text-brand underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 rounded-lg px-3.5 text-[0.8125rem]",
        md: "h-11 rounded-xl px-5 text-[0.9375rem]",
        lg: "h-12 rounded-xl px-6 text-[1rem]",
        xl: "h-14 rounded-2xl px-7 text-[1.0625rem]",
        icon: "size-10 rounded-xl",
        "icon-sm": "size-9 rounded-lg",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Props = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean; loading?: boolean };

export function Button({ className, variant, size, asChild, loading, children, disabled, ...props }: Props) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp className={cn(buttonVariants({ variant, size }), className)} disabled={disabled || loading} {...props}>
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Loader2 className="animate-spin" aria-hidden />}
          {children}
        </>
      )}
    </Comp>
  );
}
