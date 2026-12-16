"use client";
import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

export function DialogContent({ className, children, title, description, ...p }: React.ComponentProps<typeof D.Content> & { title: string; description?: string }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px]" />
      <D.Content
        className={cn(
          "fixed left-1/2 top-1/2 z-[61] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[28px] bg-surface p-6 shadow-lift sm:p-7 ring-1 ring-line focus:outline-none",
          className,
        )}
        {...p}
      >
        <D.Title className="pr-8 text-[1.25rem] font-bold tracking-tight">{title}</D.Title>
        {description ? <D.Description className="mt-1 text-sm text-muted">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
        <div className="mt-5">{children}</div>
        <D.Close className="absolute right-4 top-4 rounded-full p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label="Close">
          <X className="size-4" />
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}

/** Slide-in panel from the right (desktop) / bottom sheet (mobile). */
export function SheetContent({ className, children, title, ...p }: React.ComponentProps<typeof D.Content> & { title: string }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-[60] bg-black/30" />
      <D.Content
        className={cn(
          "fixed inset-y-0 right-0 z-[61] flex w-[min(88vw,360px)] flex-col border-l border-line bg-surface shadow-soft focus:outline-none",
          className,
        )}
        {...p}
      >
        <D.Title className="sr-only">{title}</D.Title>
        <D.Description className="sr-only">{title}</D.Description>
        {children}
      </D.Content>
    </D.Portal>
  );
}

/** Phone-style bottom sheet: slides up from the bottom edge, with a grab handle. */
export function BottomSheetContent({ className, children, title, onOpenAutoFocus, ...p }: React.ComponentProps<typeof D.Content> & { title: string }) {
  return (
    <D.Portal>
      <D.Overlay className="sheet-overlay fixed inset-0 z-[60] bg-black/40" />
      <D.Content
        className={cn(
          "sheet fixed inset-x-0 bottom-0 mx-auto max-w-xl z-[61] flex max-h-[88dvh] flex-col rounded-t-[28px] bg-surface pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lift ring-1 ring-line focus:outline-none",
          className,
        )}
        // Like a native sheet: don't jump focus (and a focus ring) onto the first row when it opens.
        onOpenAutoFocus={onOpenAutoFocus ?? ((e) => e.preventDefault())}
        {...p}
      >
        <div className="flex justify-center pb-1 pt-2.5" aria-hidden>
          <span className="h-1.5 w-10 rounded-full bg-line-strong" />
        </div>
        <D.Title className="sr-only">{title}</D.Title>
        <D.Description className="sr-only">{title}</D.Description>
        {children}
      </D.Content>
    </D.Portal>
  );
}
