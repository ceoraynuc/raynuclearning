import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-semibold tracking-[-0.01em] transition-[background,color,border,box-shadow,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-brand text-brand-fg shadow-[0_1px_0_rgb(255_255_255/0.2)_inset,0_1px_2px_rgb(34_81_255/0.35)] hover:bg-brand-hover",
        ink: "bg-ink text-ink-fg hover:opacity-90",
        secondary: "bg-surface text-fg shadow-sm ring-1 ring-line-strong/70 hover:bg-surface-2",
        soft: "bg-brand-soft text-brand hover:bg-brand-soft/70",
        ghost: "text-fg hover:bg-surface-2",
        outline: "ring-1 ring-line-strong text-fg hover:bg-surface-2",
        danger: "bg-danger text-white hover:opacity-90",
        raynuc: "bg-raynuc text-white shadow-[0_6px_20px_-6px_rgb(123_77_255/0.55)] hover:brightness-110",
        link: "h-auto px-0 text-brand underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 rounded-[10px] px-3 text-[13px]",
        md: "h-10 rounded-xl px-4 text-sm",
        lg: "h-12 rounded-[14px] px-5 text-[15px]",
        xl: "h-14 rounded-2xl px-7 text-base",
        icon: "size-9 rounded-xl",
        "icon-sm": "size-8 rounded-[10px]",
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
