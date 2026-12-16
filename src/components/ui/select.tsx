"use client";

import * as S from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A styled dropdown that takes the same props as a native <select> with <option>
 * and <optgroup> children, so existing forms keep working: onChange still gets
 * an event-like object with target.value. The open list is a rounded panel with
 * a tick on the chosen row, instead of the browser's own grey list.
 */
const EMPTY = "__empty__";

type Opt = { value: string; label: ReactNode; disabled?: boolean };
type Group = { label: string | null; options: Opt[] };

function readOptions(children: ReactNode): Group[] {
  const groups: Group[] = [{ label: null, options: [] }];
  const visit = (nodes: ReactNode, group: Group) => {
    Children.forEach(nodes, (child) => {
      if (!isValidElement(child)) return;
      const el = child as ReactElement<{ value?: string | number; children?: ReactNode; label?: string; disabled?: boolean }>;
      if (el.type === "option") {
        const v = el.props.value === undefined ? String(el.props.children ?? "") : String(el.props.value);
        group.options.push({ value: v === "" ? EMPTY : v, label: el.props.children, disabled: el.props.disabled });
      } else if (el.type === "optgroup") {
        const g: Group = { label: el.props.label ?? null, options: [] };
        groups.push(g);
        visit(el.props.children, g);
      } else if (el.props.children) {
        visit(el.props.children, group);
      }
    });
  };
  visit(children, groups[0]);
  return groups.filter((g) => g.options.length > 0);
}

type Props = {
  value?: string | number | readonly string[];
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  children?: ReactNode;
  id?: string;
  className?: string;
  disabled?: boolean;
  "aria-label"?: string;
  name?: string;
  required?: boolean;
};

export function Select({ value, onChange, children, id, className, disabled, name, required, ...rest }: Props) {
  const groups = readOptions(children);
  const current = value === undefined || value === null || value === "" ? EMPTY : String(value);
  const all = groups.flatMap((g) => g.options);
  const selected = all.find((o) => o.value === current);
  return (
    <S.Root
      value={selected ? current : undefined}
      onValueChange={(v) => onChange?.({ target: { value: v === EMPTY ? "" : v }, currentTarget: { value: v === EMPTY ? "" : v } } as unknown as React.ChangeEvent<HTMLSelectElement>)}
      disabled={disabled}
      name={name}
      required={required}
    >
      <S.Trigger
        id={id}
        aria-label={rest["aria-label"]}
        className={cn(
          "group flex h-12 w-full items-center justify-between gap-2 rounded-xl border border-line-strong bg-surface px-4 text-left text-[0.9375rem] text-fg transition-colors",
          "hover:border-fg/25 focus:outline-none focus-visible:border-brand focus-visible:ring-4 focus-visible:ring-brand/15 data-[state=open]:border-brand disabled:cursor-not-allowed disabled:opacity-55",
          className,
        )}
      >
        <span className="min-w-0 truncate">
          <S.Value placeholder={<span className="text-subtle">Choose</span>}>{selected?.label}</S.Value>
        </span>
        <S.Icon asChild>
          <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-data-[state=open]:rotate-180" aria-hidden />
        </S.Icon>
      </S.Trigger>
      <S.Portal>
        <S.Content
          position="popper"
          sideOffset={6}
          className="z-[80] max-h-[min(22rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-lift data-[state=open]:animate-[fade-in_0.12s_ease-out]"
        >
          <S.Viewport className="max-h-[inherit] overflow-y-auto">
            {groups.map((g, gi) => (
              <S.Group key={gi}>
                {g.label && <S.Label className="px-3 pb-1 pt-2.5 text-[0.75rem] font-semibold text-muted">{g.label}</S.Label>}
                {g.options.map((o) => (
                  <S.Item
                    key={o.value}
                    value={o.value}
                    disabled={o.disabled}
                    className="relative flex cursor-pointer select-none items-center gap-2 rounded-lg py-2.5 pl-3 pr-9 text-[0.9375rem] text-fg outline-none data-[disabled]:cursor-default data-[disabled]:opacity-45 data-[highlighted]:bg-surface-2 data-[state=checked]:font-semibold data-[state=checked]:text-brand"
                  >
                    <S.ItemText>{o.label}</S.ItemText>
                    <S.ItemIndicator className="absolute right-3 inline-flex">
                      <Check className="size-4" aria-hidden />
                    </S.ItemIndicator>
                  </S.Item>
                ))}
                {gi < groups.length - 1 && <S.Separator className="my-1 h-px bg-line" />}
              </S.Group>
            ))}
          </S.Viewport>
        </S.Content>
      </S.Portal>
    </S.Root>
  );
}
