"use client";

import { useActivePromotions } from "@/hooks/usePromotions";
import Link from "next/link";
import { ArrowRight, Clock, RefreshCw, Tag } from "lucide-react";
import { Promotion } from "@/types/promotion";

function discountLabel(promo: Promotion) {
  if (promo.discountType === "Percentage") return `خصم ${promo.discountValue}%`;
  if (promo.discountType === "Fixed Amount") return `توفير ${promo.discountValue} ج.م`;
  return `${promo.discountValue} ج.م`;
}

function targetLink(promo: Promotion) {
  if (promo.targetType === "Company" && promo.target) {
    return `/companies/${promo.target.slug || promo.target._id}`;
  }
  return null;
}

export default function OffersPage() {
  const { data: promotions, isLoading, isError, refetch } = useActivePromotions();
  const offers = promotions ?? [];

  return (
    <main className="min-h-screen bg-paper">
      <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:pt-10">
        {/* الشريط العلوي */}
        <div className="flex items-center justify-between border-b border-line pb-3">
          <span className="font-display text-base font-semibold text-ink">منيو سَلِس</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-[4px] px-1 py-1 text-sm font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ArrowRight size={16} strokeWidth={1.8} />
            كل المطاعم
          </Link>
        </div>

        <header className="pb-8 pt-10">
          <h1 className="font-display font-medium text-[31px] leading-[1.25] text-ink sm:text-[39px]">
            العروض الحالية
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-soft">
            خصومات مفتوحة الآن على منتجات وأقسام مختارة. تُطبق تلقائيًا عند الطلب.
          </p>
        </header>

        {isLoading ? (
          <ul className="divide-y divide-line border-y border-line">
            {[1, 2, 3].map((i) => (
              <li key={i} className="flex items-start gap-4 py-4">
                <div className="h-16 w-16 shrink-0 animate-pulse rounded-[10px] bg-line/60" />
                <div className="flex-1">
                  <div className="mb-2 h-3.5 w-40 animate-pulse rounded bg-line/60" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-line/40" />
                </div>
              </li>
            ))}
          </ul>
        ) : isError ? (
          <div className="rounded-[10px] border border-line bg-surface p-6">
            <h2 className="font-display font-medium text-lg text-ink">تعذر تحميل العروض</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.
            </p>
            <button
              onClick={() => refetch()}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-[4px] bg-accent px-5 text-sm font-semibold text-surface hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RefreshCw size={16} strokeWidth={2} />
              إعادة المحاولة
            </button>
          </div>
        ) : offers.length === 0 ? (
          <div className="rounded-[10px] border border-line bg-surface p-8 text-center">
            <Tag size={24} strokeWidth={1.6} className="mx-auto text-ink-soft" />
            <h2 className="mt-3 font-display font-medium text-base text-ink">
              لا توجد عروض حالياً
            </h2>
            <p className="mt-1 text-sm text-ink-soft">تابعنا، نضيف عروضًا جديدة قريبًا.</p>
            <Link
              href="/"
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-[4px] border border-line bg-paper px-5 text-sm font-semibold text-ink hover:border-ink-soft/40"
            >
              <ArrowRight size={16} strokeWidth={1.8} />
              تصفح المطاعم
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-1 flex items-baseline justify-between">
              <h2 className="font-display font-medium text-xl text-ink">العروض</h2>
              <span className="tnum text-[13px] font-medium text-ink-soft">
                {offers.length} عرض
              </span>
            </div>

            <ul className="divide-y divide-line border-y border-line">
              {offers.map((promo) => {
                const href = targetLink(promo);

                return (
                  <li key={promo._id} className="py-4">
                    <div className="flex items-start gap-4">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[10px] border border-line bg-paper">
                        {promo.banner?.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={promo.banner.url}
                            alt={promo.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-ink-soft">
                            <Tag size={20} strokeWidth={1.6} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 dir="auto" className="text-right font-display font-medium text-base leading-snug text-ink">
                          {promo.title}
                        </h3>
                        {promo.description && (
                          <p dir="auto" className="mt-1 text-right text-[13px] leading-relaxed text-ink-soft">
                            {promo.description}
                          </p>
                        )}

                        <div className="mt-2 flex items-end gap-2">
                          <span className="flex shrink-0 items-center gap-1 text-[12px] font-medium text-ink-soft">
                            <Clock size={13} strokeWidth={1.8} />
                            ينتهي {new Date(promo.endDate).toLocaleDateString("ar-EG")}
                          </span>
                          <div className="leader" aria-hidden="true" />
                          <span className="tnum shrink-0 rounded-[4px] bg-accent/10 px-2 py-0.5 text-[13px] font-bold text-accent">
                            {discountLabel(promo)}
                          </span>
                        </div>

                        {href && (
                          <Link
                            href={href}
                            className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          >
                            عرض المنيو
                            <ArrowRight size={14} strokeWidth={1.8} className="rotate-180" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <footer className="mt-10 border-t border-line pt-4 text-[12px] text-ink-soft">
          منيو سَلِس · قوائم الطعام الرقمية
        </footer>
      </div>
    </main>
  );
}
