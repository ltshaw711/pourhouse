"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// Search-by-name box for the public read-only library, writing ?q= to
// the URL (debounced, so typing doesn't navigate on every keystroke) and
// preserving every other param — view, sort, styles, have all compose.
// The signed-in Library has its own search input inside LibraryFilters;
// this is a standalone equivalent rather than a refactor of that
// component, which also owns favorites/tags/"Clear filters" state.
export function NameSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A pending debounce must not fire after the visitor has navigated away
  // (e.g. tapped a drink within 250ms of typing) — it would yank them
  // back to the library.
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function handleChange(value: string) {
    setQ(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      // Read the URL at fire time, not the render-time searchParams, so a
      // style/ingredient chip tapped during the debounce window isn't
      // overwritten by a stale copy.
      const params = new URLSearchParams(window.location.search);
      const trimmed = value.trim();
      if (trimmed) params.set("q", trimmed);
      else params.delete("q");
      const next = params.toString();
      router.replace(next ? `${pathname}?${next}` : pathname);
    }, 250);
  }

  return (
    <input
      type="search"
      value={q}
      onChange={(e) => handleChange(e.target.value)}
      placeholder="Search by name…"
      aria-label="Search cocktails by name"
      className="w-full max-w-xs rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-50 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/40"
    />
  );
}
