"use client";

import { useCompanies } from "@/hooks/usePublicData";
import Link from "next/link";
import { useState } from "react";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { formatArabicCount, getMediaUrl } from "@/lib/ui-helpers";

export default function Home() {
  const { data: companies, isLoading, isError, refetch } = useCompanies();
  const [query, setQuery] = useState("");

  const term = query.trim().toLowerCase();
  const filteredCompanies = (companies ?? []).filter((company) => {
    if (!term) return true;
    return (
      company.name.toLowerCase().includes(term) ||
      (company.description ?? "").toLowerCase().includes(term)
    );
  });

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteHeader action="offers" />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        {/* الترويسة والبحث */}
        <section className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold leading-[1.3] text-ink sm:text-4xl">
            قوائم الطعام لكل مطعم وفرع
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-soft">
            اختر مطعمًا، ثم حدّد الفرع، لتصفح المنيو كاملًا بالأسعار والتوفر بكل سهولة.
          </p>

          <div className="mt-6">
            <div className="relative">
              <Search
                size={18}
                strokeWidth={2}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-soft"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن مطعم بالاسم أو الوصف..."
                aria-label="ابحث عن مطعم"
                className="h-12 w-full rounded-2xl border border-line bg-surface pr-11 pl-11 text-[15px] text-ink shadow-[0_1px_2px_rgba(31,36,33,0.04)] transition-colors placeholder:text-ink-soft/65 focus:border-accent focus:outline-none focus-visible:ring-3 focus-visible:ring-accent/15 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="مسح البحث"
                  className="absolute left-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-sand hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <X size={16} strokeWidth={2} />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* قائمة المطاعم */}
        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between border-b border-line pb-3">
            <h2 className="font-display text-xl font-bold text-ink">المطاعم</h2>
            {!isLoading && !isError && (
              <span className="tnum rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink-soft">
                {formatArabicCount(filteredCompanies.length, "مطعم", "مطعمين", "مطاعم")}
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-5"
                >
                  <div className="h-18 w-18 shrink-0 animate-pulse rounded-xl bg-sand" />
                  <div className="flex-1 space-y-2.5 py-1">
                    <div className="h-4 w-36 animate-pulse rounded bg-sand" />
                    <div className="h-3 w-full animate-pulse rounded bg-sand/70" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-sand/70" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
                <RefreshCw size={22} strokeWidth={1.8} />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">
                تعذر تحميل المطاعم
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-surface transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <RefreshCw size={16} strokeWidth={2} />
                إعادة المحاولة
              </button>
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-ink-soft">
                <UtensilsCrossed size={22} strokeWidth={1.7} />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">
                لا توجد مطاعم مطابقة
              </h3>
              <p className="mt-1.5 text-sm text-ink-soft">
                {term ? "جرّب البحث باسم آخر أو امسح كلمة البحث." : "لا توجد مطاعم منشورة الآن."}
              </p>
              {term && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:bg-sand"
                >
                  عرض كل المطاعم
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredCompanies.map((company, index) => {
                const logoUrl = getMediaUrl(company.logo);
                const accentColor = company.primaryColor || "var(--color-accent)";

                return (
                  <Link
                    key={company._id}
                    href={`/companies/${company.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_3px_rgba(31,36,33,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_10px_24px_rgba(31,36,33,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5"
                  >
                    <div className="flex items-start gap-4">
                      <div className="h-18 w-18 shrink-0 overflow-hidden rounded-xl border border-line bg-sand/60">
                        {logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={logoUrl}
                            alt={company.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading={index < 4 ? "eager" : "lazy"}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-ink-soft">
                            <UtensilsCrossed size={24} strokeWidth={1.6} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3
                          dir="auto"
                          className="text-right font-display text-lg font-bold leading-snug text-ink transition-colors group-hover:text-accent"
                        >
                          {company.name}
                        </h3>
                        {company.description ? (
                          <p
                            dir="auto"
                            className="mt-1.5 line-clamp-2 text-right text-sm leading-relaxed text-ink-soft"
                          >
                            {company.description}
                          </p>
                        ) : (
                          <p className="mt-1.5 text-right text-xs text-ink-soft/75">
                            اضغط لاستعراض الفروع وقائمة الطعام
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3 text-xs font-semibold">
                      <span className="inline-flex items-center gap-2 text-ink-soft transition-colors group-hover:text-ink">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: accentColor }}
                        />
                        <span>عرض الفروع والمنيو</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-accent">
                        <span>تصفح</span>
                        <ChevronLeft
                          size={16}
                          strokeWidth={2}
                          className="transition-transform duration-200 group-hover:-translate-x-1"
                        />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
