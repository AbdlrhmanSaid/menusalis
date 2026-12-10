"use client";

import { useActivePromotions, useBranches, useCompany } from "@/hooks/usePublicData";
import Link from "next/link";
import { use } from "react";
import {
  ArrowRight,
  ChevronLeft,
  MapPin,
  RefreshCw,
  Tag,
  UtensilsCrossed,
} from "lucide-react";

export default function BranchesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  const {
    data: company,
    isLoading: companyLoading,
    isError: companyError,
    refetch: refetchCompany,
  } = useCompany(slug);
  const {
    data: branches,
    isLoading: branchesLoading,
    isError: branchesError,
    refetch: refetchBranches,
  } = useBranches(slug);
  const { data: promotions, isLoading: promosLoading } = useActivePromotions(slug);

  const isLoading = companyLoading || branchesLoading || promosLoading;

  if (isLoading) {
    return (
      <main className="min-h-screen bg-paper">
        <div className="mx-auto w-full max-w-3xl px-5 py-10">
          <div className="h-6 w-24 animate-pulse rounded bg-line/60" />
          <div className="mt-8 flex items-center gap-4">
            <div className="h-20 w-20 animate-pulse rounded-[10px] bg-line/60" />
            <div className="flex-1">
              <div className="mb-2 h-5 w-40 animate-pulse rounded bg-line/60" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-line/40" />
            </div>
          </div>
          <div className="mt-10 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-[10px] border border-line bg-surface" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (companyError || branchesError) {
    return (
      <main className="min-h-screen bg-paper">
        <div className="mx-auto w-full max-w-3xl px-5 py-16">
          <div className="rounded-[10px] border border-line bg-surface p-6">
            <h1 className="font-display text-lg text-ink">تعذر تحميل بيانات الشركة</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.
            </p>
            <button
              onClick={() => {
                refetchCompany();
                refetchBranches();
              }}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-[4px] bg-accent px-5 text-sm font-semibold text-surface hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RefreshCw size={16} strokeWidth={2} />
              إعادة المحاولة
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!company) {
    return (
      <main className="min-h-screen bg-paper">
        <div className="mx-auto w-full max-w-3xl px-5 py-16">
          <div className="rounded-[10px] border border-line bg-surface p-6">
            <h1 className="font-display text-lg text-ink">المطعم غير موجود</h1>
            <p className="mt-2 text-sm text-ink-soft">تحقق من الرابط أو عد إلى قائمة المطاعم.</p>
            <Link
              href="/"
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-[4px] bg-accent px-5 text-sm font-semibold text-surface hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowRight size={16} strokeWidth={2} />
              كل المطاعم
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const primaryColor = company.primaryColor || undefined;
  const companyPromotions = promotions || [];
  const branchList = branches ?? [];

  return (
    <main
      className="min-h-screen bg-paper"
      style={
        primaryColor
          ? ({
              "--brand-primary": primaryColor,
              "--brand-primary-soft": `${primaryColor}12`,
            } as React.CSSProperties)
          : undefined
      }
    >
      {/* شريط الغلاف */}
      {company.cover && (
        <div className="relative h-36 w-full overflow-hidden bg-ink sm:h-52">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={typeof company.cover === "string" ? company.cover : company.cover?.url || ""}
            alt={`غلاف ${company.name}`}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-ink/35" />
        </div>
      )}

      <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-[4px] py-1 text-sm font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowRight size={16} strokeWidth={1.8} />
          كل المطاعم
        </Link>

        {/* تعريف المطعم */}
        <header className="flex items-start gap-4 border-b border-line pb-6 pt-4">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[10px] border border-line bg-surface sm:h-24 sm:w-24">
            {company.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={typeof company.logo === "string" ? company.logo : company.logo?.url || ""}
                alt={company.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-ink-soft">
                <UtensilsCrossed size={26} strokeWidth={1.6} />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 dir="auto" className="text-right font-display font-medium text-[25px] leading-tight text-ink sm:text-[31px]">
              {company.name}
            </h1>
            {company.description && (
              <p dir="auto" className="mt-2 text-right text-sm leading-relaxed text-ink-soft">
                {company.description}
              </p>
            )}
          </div>
        </header>

        {/* العروض */}
        {companyPromotions.length > 0 && (
          <section className="pt-8">
            <h2 className="font-display font-medium text-lg text-ink">عروض {company.name}</h2>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {companyPromotions.map((promo) => (
                <li key={promo._id} className="flex items-center gap-3 py-3">
                  <Tag size={16} strokeWidth={1.8} className="shrink-0 text-[var(--brand-primary)]" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{promo.title}</p>
                    {promo.description && (
                      <p className="truncate text-[13px] text-ink-soft">{promo.description}</p>
                    )}
                  </div>
                  <div className="leader" />
                  <span className="tnum shrink-0 rounded-[4px] bg-[var(--brand-primary-soft)] px-2 py-1 text-[13px] font-bold text-[var(--brand-primary)]">
                    {promo.discountType === "Percentage" && `${promo.discountValue}%`}
                    {promo.discountType === "Fixed Amount" && `خصم ${promo.discountValue} ج.م`}
                    {promo.discountType === "Fixed Price" && `${promo.discountValue} ج.م`}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* الفروع */}
        <section className="pt-10">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display font-medium text-xl text-ink">الفروع</h2>
            <span className="tnum text-[13px] font-medium text-ink-soft">
              {branchList.length} فرع
            </span>
          </div>
          <p className="mt-1 text-[13px] text-ink-soft">اختر الفرع لعرض المنيو الخاص به.</p>

          {branchList.length === 0 ? (
            <div className="mt-5 rounded-[10px] border border-line bg-surface p-8 text-center">
              <MapPin size={22} strokeWidth={1.6} className="mx-auto text-ink-soft" />
              <h3 className="mt-3 font-display text-base text-ink">لا توجد فروع متاحة</h3>
              <p className="mt-1 text-sm text-ink-soft">جرّب مرة أخرى بعد قليل.</p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {branchList.map((branch) => {
                const isOpen = branch.isActive;
                const content = (
                  <>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border border-line bg-surface text-[var(--brand-primary)]">
                      <MapPin size={17} strokeWidth={1.8} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3
                        dir="auto"
                        className={`text-right font-display font-medium text-base leading-snug ${
                          isOpen ? "text-ink" : "text-ink-soft"
                        }`}
                      >
                        {branch.name}
                      </h3>
                      {branch.address && (
                        <p dir="auto" className="mt-0.5 truncate text-right text-[13px] text-ink-soft">
                          {branch.address}
                        </p>
                      )}
                    </div>

                    <span className="flex shrink-0 items-center gap-1.5 text-[12px] font-semibold">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${
                          isOpen ? "bg-success" : "bg-ink-soft/50"
                        }`}
                      />
                      <span className={isOpen ? "text-success" : "text-ink-soft"}>
                        {isOpen ? "مفتوح الآن" : "مغلق حالياً"}
                      </span>
                    </span>

                    {isOpen && (
                      <ChevronLeft
                        size={18}
                        strokeWidth={1.8}
                        className="shrink-0 text-ink-soft transition-transform group-hover:-translate-x-1 group-hover:text-[var(--brand-primary)]"
                      />
                    )}
                  </>
                );

                return (
                  <li key={branch._id}>
                    {isOpen ? (
                      <Link
                        href={`/companies/${slug}/${branch._id}`}
                        className="group flex items-center gap-3 py-4 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                      >
                        {content}
                      </Link>
                    ) : (
                      <div
                        aria-disabled="true"
                        className="flex cursor-not-allowed items-center gap-3 py-4 opacity-70"
                      >
                        {content}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <footer className="mt-10 border-t border-line pt-4 text-[12px] text-ink-soft">
          منيو سَلِس · قوائم الطعام الرقمية
        </footer>
      </div>
    </main>
  );
}
