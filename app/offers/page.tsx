"use client";

import { useActivePromotions } from "@/hooks/usePromotions";
import Link from "next/link";
import { ArrowRight, ChevronLeft, Clock, RefreshCw, Tag } from "lucide-react";
import { Promotion } from "@/types/promotion";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import {
  formatArabicCount,
  formatDiscountLabel,
  getMediaUrl,
} from "@/lib/ui-helpers";

function targetLink(promo: Promotion) {
  if (promo.targetType === "Company" && promo.target) {
    return `/companies/${promo.target.slug || promo.target._id}`;
  }
  return null;
}

export default function OffersPage() {
  const { data: promotions, isLoading, isError, refetch } =
    useActivePromotions();
  const offers = promotions ?? [];

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteHeader action="home" />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        <header className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold leading-[1.3] text-ink sm:text-4xl">
            العروض الحالية
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-soft">
            خصومات متاحة الآن على منتجات وأقسام مختارة، وتُطبق تلقائيًا داخل المنيو.
          </p>
        </header>

        <section className="mt-10">
          {!isLoading && !isError && offers.length > 0 && (
            <div className="mb-5 flex items-center justify-between border-b border-line pb-3">
              <h2 className="font-display text-xl font-bold text-ink">
                كل العروض
              </h2>
              <span className="tnum rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink-soft">
                {formatArabicCount(offers.length, "عرض", "عرضان", "عروض")}
              </span>
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-line bg-surface"
                >
                  <div className="h-40 w-full animate-pulse bg-sand" />
                  <div className="space-y-2.5 p-5">
                    <div className="h-4 w-44 animate-pulse rounded bg-sand" />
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
              <h2 className="mt-4 font-display text-lg font-bold text-ink">
                تعذر تحميل العروض
              </h2>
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
          ) : offers.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-ink-soft">
                <Tag size={22} strokeWidth={1.7} />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-ink">
                لا توجد عروض حالياً
              </h2>
              <p className="mt-1.5 text-sm text-ink-soft">
                تابعنا باستمرار، نضيف عروضًا جديدة قريبًا.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-surface transition-opacity hover:opacity-90"
              >
                <ArrowRight size={16} strokeWidth={2} />
                تصفح المطاعم
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {offers.map((promo) => {
                const href = targetLink(promo);
                const bannerUrl = getMediaUrl(promo.banner);

                return (
                  <article
                    key={promo._id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_3px_rgba(31,36,33,0.03)] transition-all duration-200 hover:border-accent/35 hover:shadow-[0_10px_24px_rgba(31,36,33,0.06)]"
                  >
                    <div>
                      {bannerUrl ? (
                        <div className="relative h-44 w-full overflow-hidden bg-sand">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={bannerUrl}
                            alt={promo.title}
                            className="h-full w-full object-cover"
                          />
                          <span className="tnum absolute left-3 top-3 rounded-lg bg-accent px-3 py-1 text-xs font-bold text-surface shadow-xs">
                            {formatDiscountLabel(promo)}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between border-b border-line/70 bg-sand/50 px-5 py-3.5">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-ink-soft">
                            <Tag size={15} strokeWidth={2} className="text-accent" />
                            <span>عرض خاص</span>
                          </span>
                          <span className="tnum rounded-lg bg-accent px-3 py-1 text-xs font-bold text-surface">
                            {formatDiscountLabel(promo)}
                          </span>
                        </div>
                      )}

                      <div className="p-5">
                        {promo.target?.name && (
                          <span className="mb-1.5 inline-block rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-semibold text-ink-soft">
                            {promo.target.name}
                          </span>
                        )}
                        <h3
                          dir="auto"
                          className="text-right font-display text-lg font-bold leading-snug text-ink"
                        >
                          {promo.title}
                        </h3>
                        {promo.description && (
                          <p
                            dir="auto"
                            className="mt-2 text-right text-sm leading-relaxed text-ink-soft"
                          >
                            {promo.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-line/70 px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft">
                        <Clock size={13} strokeWidth={1.8} />
                        <span>
                          ينتهي{" "}
                          {new Date(promo.endDate).toLocaleDateString("ar-EG")}
                        </span>
                      </span>

                      {href && (
                        <Link
                          href={href}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          <span>عرض المنيو</span>
                          <ChevronLeft size={16} strokeWidth={2} />
                        </Link>
                      )}
                    </div>
                  </article>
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
