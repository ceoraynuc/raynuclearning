"use client";
import * as M from "@radix-ui/react-dropdown-menu";
import { cn } from "@/lib/utils";

export const Dropdown = M.Root;
export const DropdownTrigger = M.Trigger;
export function DropdownContent({ className, ...p }: React.ComponentProps<typeof M.Content>) {
  return (
    <M.Portal>
      <M.Content sideOffset={8} align="end" className={cn("z-[70] min-w-52 rounded-2xl border border-line bg-surface p-1.5 shadow-lift", className)} {...p} />
    </M.Portal>
  );
}
export function DropdownItem({ className, ...p }: React.ComponentProps<typeof M.Item>) {
  return <M.Item className={cn("flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-[0.875rem] outline-none data-[highlighted]:bg-surface-2 [&_svg]:size-4 [&_svg]:text-muted", className)} {...p} />;
}
export function DropdownSeparator() {
  return <M.Separator className="my-1 h-px bg-line" />;
}
export const DropdownLabel = ({ className, ...p }: React.ComponentProps<typeof M.Label>) => <M.Label className={cn("px-2.5 py-1.5 text-xs text-muted", className)} {...p} />;
