import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { BookmarksList } from "./bookmarks-list";

export const metadata: Metadata = { title: "Bookmarks", robots: { index: false } };

export default function Page() {
  return (
    <RequireAuth>
      <BookmarksList />
    </RequireAuth>
  );
}
