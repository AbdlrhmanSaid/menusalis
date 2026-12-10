"use client";

import Link from "next/link";
import { ArrowRight, Tag, UtensilsCrossed } from "lucide-react";

interface SiteHeaderProps {
  action?: "offers" | "home";
}

/** Clean sticky top navigation bar shared across directory and offers pages. */
export function SiteHeader({ action = "offers" }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-surface shadow-xs">
            <UtensilsCrossed size={18} strokeWidth={2} />
          </span>
          <div className="flex flex-col">
            <span className="font-display text-base font-bold leading-tight text-ink">
              منيو سَلِس
            </span>
            <span className="text-[11px] font-medium leading-none text-ink-soft">
              قوائم الطعام الرقمية
            </span>
          </div>
        </Link>

        {action === "offers" ? (
          <Link
            href="/offers"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-accent/25 bg-accent-soft px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Tag size={15} strokeWidth={2} />
            <span>العروض</span>
          </Link>
        ) : (
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-ink-soft/40 hover:bg-sand/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ArrowRight size={16} strokeWidth={2} />
            <span>كل المطاعم</span>
          </Link>
        )}
      </div>
    </header>
  );
}

/** Subtle footer shared across public pages. */
export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-paper/70">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-ink-soft sm:px-6">
        <span>منيو سَلِس · تصفح أسرع لقوائم الطعام</span>
        <span>مصمم لتجربة مريحة على الهاتف</span>
      </div>
    </footer>
  );
}
