/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";

type Uni = { slug: string; short_name: string; logo_url?: string | null };

const sizes = { xs: "size-7 rounded-md text-[0.5625rem]", sm: "size-9 rounded-lg text-[0.625rem]", md: "size-12 rounded-xl text-[0.75rem]", lg: "size-16 rounded-2xl text-[0.9375rem]" };

/**
 * A university's official logo on a white tile. Logos are uploaded by an admin
 * (Universities in the admin panel) and arrive as `logo_url`; until one is uploaded
 * the tile shows the test's short name so the row still reads clearly.
 */
export function UniversityLogo({ test, size = "md", className }: { test: Uni; size?: keyof typeof sizes; className?: string }) {
  const word = test.short_name.replace(/\(.*?\)/g, "").trim().split(/[\s-]+/)[0] ?? test.short_name;
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden border border-line bg-white font-bold tracking-[-0.02em] text-[#1f4a3f]",
        sizes[size],
        className,
      )}
    >
      {test.logo_url ? (
        <img src={test.logo_url} alt={`${test.short_name} logo`} className="size-full object-contain p-1" loading="lazy" />
      ) : (
        <span aria-hidden>{word.slice(0, 5).toUpperCase()}</span>
      )}
    </span>
  );
}
