import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-bold transition-[background,color,border,box-shadow,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-brand text-brand-fg shadow-[0_3px_0_var(--brand-press)] hover:bg-brand-hover active:shadow-[0_1px_0_var(--brand-press)]",
        ink: "bg-ink text-ink-fg hover:opacity-90",
        secondary: "bg-surface text-fg ring-2 ring-inset ring-line shadow-[0_2px_0_var(--border)] hover:bg-surface-2 hover:ring-line-strong",
        soft: "bg-brand-soft text-brand hover:bg-brand-soft/70",
        ghost: "text-fg hover:bg-surface-2",
        outline: "ring-1 ring-line-strong text-fg hover:bg-surface-2",
        danger: "bg-danger text-white hover:opacity-90",
        raynuc: "bg-raynuc text-white shadow-[0_3px_0_rgb(70_40_170/0.6)] hover:brightness-110",
        link: "h-auto px-0 text-brand underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 rounded-xl px-3.5 text-[13.5px]",
        md: "h-11 rounded-2xl px-5 text-[14.5px]",
        lg: "h-13 rounded-2xl px-6 text-[15.5px]",
        xl: "h-15 rounded-[20px] px-8 text-[17px]",
        icon: "size-10 rounded-xl",
        "icon-sm": "size-9 rounded-xl",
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
