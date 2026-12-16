"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download, ExternalLink, Lock } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError, tokenStore } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState, ProLock } from "@/components/ui/states";
import { libraryTypeLabel } from "@/lib/utils";
import { TypeIcon } from "./type-icon";

function embedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtube.com" && u.searchParams.get("v")) return `https://www.youtube-nocookie.com/embed/${u.searchParams.get("v")}`;
    if (host === "youtube.com" && u.pathname.startsWith("/embed/")) return url;
    if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed${u.pathname}`;
    if (host === "vimeo.com" && /^\/\d+/.test(u.pathname)) return `https://player.vimeo.com/video${u.pathname.match(/^\/\d+/)![0]}`;
    if (host === "player.vimeo.com") return url;
  } catch {
    /* not a URL */
  }
  return null;
}

export function LibraryItemView({ slug }: { slug: string }) {
  const { status } = useAuth();
  const [downloading, setDownloading] = useState(false);
  const q = useQuery({ queryKey: ["library-item", slug, status], queryFn: () => api.libraryItem(slug), enabled: status !== "loading" });

  if (q.isPending) {
    return (
      <div className="mt-10 space-y-4" aria-busy="true">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }
  if (q.isError) {
    const e = q.error as ApiError;
    if (e.code === "pro_required") return <ProLock what="this resource" className="mt-10" />;
    return <ErrorState className="mt-10" title={e.status === 404 ? "Resource not found" : undefined} error={e} onRetry={e.status === 404 ? undefined : () => q.refetch()} />;
  }
  const item = q.data;

  const download = async () => {
    setDownloading(true);
    try {
      const token = tokenStore.get();
      const res = await fetch(api.libraryFileUrl(slug), { headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
      if (res.status === 402) throw new Error("This file is part of Pro.");
      if (!res.ok) throw new Error("Couldn't download the file. Please try again.");
      const blob = await res.blob();
      const cd = res.headers.get("content-disposition") ?? "";
      const name = /filename\*?=(?:UTF-8'')?"?([^";]+)/i.exec(cd)?.[1] ?? `${slug}.pdf`;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = decodeURIComponent(name);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setDownloading(false);
    }
  };

  const embed = item.video_url ? embedUrl(item.video_url) : null;

  return (
    <article className="pb-10">
      <Link href="/library" className="mt-8 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Library
      </Link>
      <header className="mt-6 border-b border-line pb-8">
        <p className="flex items-center gap-2 text-[0.8125rem] font-semibold text-brand">
          <TypeIcon type={item.type} className="size-3.5" />
          {libraryTypeLabel[item.type] ?? item.type}
          {item.subject && <span className="font-medium text-muted">{item.subject.name}</span>}
          {item.topic && <span className="font-medium text-subtle">{item.topic.name}</span>}
        </p>
        <h1 className="display mt-3 text-[2rem] font-bold text-balance sm:text-[2.5rem]">{item.title}</h1>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {item.access === "pro" ? <Badge variant="ink">{item.locked && <Lock />}Pro</Badge> : <Badge variant="outline">Free</Badge>}
          {item.is_sample && <Badge>Sample content</Badge>}
          {item.entry_test && <Badge>{item.entry_test.short_name}</Badge>}
          {item.year && <Badge>{item.year}</Badge>}
        </div>
      </header>

      {item.locked ? (
        <ProLock what={`this ${(libraryTypeLabel[item.type] ?? "resource").toLowerCase()}`} className="mt-8" />
      ) : (
        <div className="mt-8 grid gap-8">
          {item.video_url &&
            (embed ? (
              <div className="aspect-video overflow-hidden rounded-2xl border border-line bg-surface-2">
                <iframe src={embed} title={item.title} className="size-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
              </div>
            ) : (
              <Button asChild variant="secondary" className="w-fit">
                <a href={item.video_url} target="_blank" rel="noopener noreferrer"><ExternalLink /> Watch lecture</a>
              </Button>
            ))}
          {item.has_file && (
            <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">Download the file</p>
                <p className="text-sm text-muted">{status === "authenticated" ? "Saved to your device for offline study." : "Free files download without an account."}</p>
              </div>
              <Button onClick={download} loading={downloading}><Download /> Download</Button>
            </div>
          )}
          {item.body ? (
            <div className="rounded-2xl border border-line bg-surface p-5 sm:p-8">
              <Markdown>{item.body}</Markdown>
            </div>
          ) : (
            !item.has_file && !item.video_url && <p className="text-sm text-muted">This item has no content yet.</p>
          )}
          {item.is_sample && (
            <p className="text-xs text-subtle">
              Sample content written for Raynuc Learning. Spotted a mistake?{" "}
              <Link href="/contact" className="underline underline-offset-2">Tell us</Link>.
            </p>
          )}
        </div>
      )}
    </article>
  );
}
