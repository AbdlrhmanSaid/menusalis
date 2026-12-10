"use client";

import { useCompanies } from "@/hooks/usePublicData";
import Link from "next/link";
import { useState } from "react";
import { Search, RefreshCw, ChevronLeft, Tag, UtensilsCrossed } from "lucide-react";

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
    <main className="min-h-screen bg-paper">
      <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:pt-10">
        {/* الشريط العلوي */}
        <div className="flex items-center justify-between border-b border-line pb-3">
          <span className="font-display text-base font-semibold text-ink">
            منيو سَلِس
          </span>
          <Link
            href="/offers"
            className="inline-flex items-center gap-1.5 rounded-[4px] px-1 py-1 text-sm font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Tag size={15} strokeWidth={1.8} />
            العروض
          </Link>
        </div>

        {/* العنوان */}
        <header className="pb-8 pt-10">
          <h1 className="font-display font-medium text-[31px] leading-[1.25] text-ink sm:text-[39px]">
            قوائم الطعام
            <br />
            لكل مطعم وفرع
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-soft">
            اختر مطعمًا، ثم اختر الفرع، وسترى المنيو كاملًا بالأسعار والتوفر.
          </p>
        </header>

        {/* البحث */}
        <div className="border-y border-line py-3">
          <div className="relative">
            <Search
              size={17}
              strokeWidth={1.8}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن مطعم بالاسم أو الوصف"
              aria-label="ابحث عن مطعم"
              className="h-11 w-full rounded-[4px] border border-line bg-surface pr-10 pl-3 text-sm text-ink placeholder:text-ink-soft/70 focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/25"
            />
          </div>
        </div>

        {/* رأس القائمة */}
        <div className="mb-1 mt-8 flex items-baseline justify-between">
          <h2 className="font-display font-medium text-xl text-ink">المطاعم</h2>
          <span className="tnum text-[13px] font-medium text-ink-soft">
            {filteredCompanies.length} مطعم
          </span>
        </div>

        {isLoading ? (
          <ul className="divide-y divide-line border-t border-line">
            {[1, 2, 3, 4].map((i) => (
              <li key={i} className="flex items-center gap-4 py-4">
                <div className="h-14 w-14 shrink-0 animate-pulse rounded-[10px] bg-line/60" />
                <div className="flex-1">
                  <div className="mb-2 h-3.5 w-32 animate-pulse rounded bg-line/60" />
                  <div className="h-3 w-3/4 animate-pulse rounded bg-line/40" />
                </div>
              </li>
            ))}
          </ul>
        ) : isError ? (
          <div className="mt-6 rounded-[10px] border border-line bg-surface p-6">
            <h3 className="font-display text-lg text-ink">تعذر تحميل المطاعم</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.
            </p>
            <button
              onClick={() => refetch()}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-[4px] bg-accent px-5 text-sm font-semibold text-surface transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RefreshCw size={16} strokeWidth={2} />
              إعادة المحاولة
            </button>
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="mt-6 rounded-[10px] border border-line bg-surface p-8 text-center">
            <UtensilsCrossed size={24} strokeWidth={1.6} className="mx-auto text-ink-soft" />
            <h3 className="mt-3 font-display text-base text-ink">لا توجد نتائج</h3>
            <p className="mt-1 text-sm text-ink-soft">
              {term ? "جرب البحث باسم آخر." : "لا توجد مطاعم منشورة الآن."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line border-t border-line">
            {filteredCompanies.map((company, index) => (
              <li key={company._id}>
                <Link
                  href={`/companies/${company.slug}`}
                  className="group flex items-center gap-4 py-4 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[10px] border border-line bg-surface">
                    {company.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={typeof company.logo === "string" ? company.logo : company.logo?.url || ""}
                        alt={company.name}
                        className="h-full w-full object-cover"
                        loading={index < 4 ? "eager" : "lazy"}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-ink-soft">
                        <UtensilsCrossed size={20} strokeWidth={1.6} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3
                      dir="auto"
                      className="text-right font-display font-medium text-lg leading-snug text-ink transition-colors group-hover:text-accent"
                    >
                      {company.name}
                    </h3>
                    {company.description && (
                      <p
                        dir="auto"
                        className="mt-0.5 line-clamp-2 text-right text-[13px] leading-relaxed text-ink-soft"
                      >
                        {company.description}
                      </p>
                    )}
                  </div>

                  <ChevronLeft
                    size={18}
                    strokeWidth={1.8}
                    className="shrink-0 text-ink-soft transition-transform group-hover:-translate-x-1 group-hover:text-accent"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}

        <footer className="mt-10 border-t border-line pt-4 text-[12px] text-ink-soft">
          منيو سَلِس · قوائم الطعام الرقمية
        </footer>
      </div>
    </main>
  );
}
