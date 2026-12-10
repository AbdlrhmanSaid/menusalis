"use client";

import {
  useActivePromotions,
  useBranches,
  useCompany,
} from "@/hooks/usePublicData";
import Link from "next/link";
import { use } from "react";
import {
  ArrowRight,
  ChevronLeft,
  Clock,
  MapPin,
  RefreshCw,
  Tag,
  UtensilsCrossed,
} from "lucide-react";
import { SiteFooter } from "@/components/SiteChrome";
import {
  formatArabicCount,
  formatDiscountLabel,
  getBrandStyle,
  getMediaUrl,
} from "@/lib/ui-helpers";

export default function BranchesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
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
  const { data: promotions, isLoading: promosLoading } =
    useActivePromotions(slug);

  const isLoading = companyLoading || branchesLoading || promosLoading;

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <div className="h-44 w-full animate-pulse bg-sand sm:h-56" />
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-16 sm:px-6">
          <div className="-mt-10 rounded-2xl border border-line bg-surface p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <div className="h-20 w-20 shrink-0 animate-pulse rounded-2xl bg-sand sm:h-24 sm:w-24" />
              <div className="flex-1 space-y-3 py-1">
                <div className="h-6 w-48 animate-pulse rounded bg-sand" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-sand/70" />
              </div>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl border border-line bg-surface"
              />
            ))}
          </div>
        </main>
      </div>
    );
  }

  if (companyError || branchesError) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-16 sm:px-6">
          <div className="w-full rounded-2xl border border-line bg-surface p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
              <RefreshCw size={22} strokeWidth={1.8} />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-ink">
              تعذر تحميل بيانات المطعم
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  refetchCompany();
                  refetchBranches();
                }}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-surface transition-opacity hover:opacity-90"
              >
                <RefreshCw size={16} strokeWidth={2} />
                إعادة المحاولة
              </button>
              <Link
                href="/"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-paper px-5 text-sm font-semibold text-ink transition-colors hover:bg-sand"
              >
                <ArrowRight size={16} strokeWidth={2} />
                كل المطاعم
              </Link>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-16 sm:px-6">
          <div className="w-full rounded-2xl border border-line bg-surface p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-ink-soft">
              <UtensilsCrossed size={22} strokeWidth={1.7} />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-ink">
              المطعم غير موجود
            </h1>
            <p className="mt-2 text-sm text-ink-soft">
              تحقق من الرابط أو عد إلى قائمة المطاعم.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-surface transition-opacity hover:opacity-90"
            >
              <ArrowRight size={16} strokeWidth={2} />
              كل المطاعم
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const brandStyle = getBrandStyle(company.primaryColor);
  const coverUrl = getMediaUrl(company.cover);
  const logoUrl = getMediaUrl(company.logo);
  const companyPromotions = promotions ?? [];
  const branchList = branches ?? [];
  const activeBranches = branchList.filter((b) => b.isActive);
  const singleActiveBranch =
    activeBranches.length === 1 ? activeBranches[0] : null;

  return (
    <div className="flex min-h-screen flex-col bg-paper" style={brandStyle}>
      {/* شريط التنقل العلوي الثابت */}
      <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex h-13 w-full max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ArrowRight size={16} strokeWidth={2} />
            <span>كل المطاعم</span>
          </Link>

          <Link
            href="/offers"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-xs font-semibold text-ink-soft transition-colors hover:text-ink"
          >
            <Tag size={14} strokeWidth={2} />
            <span>العروض</span>
          </Link>
        </div>
      </header>

      {/* غلاف المطعم */}
      <div className="relative h-36 w-full overflow-hidden bg-sand sm:h-48">
        {coverUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverUrl}
              alt={`غلاف ${company.name}`}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-ink/15 to-transparent" />
          </>
        ) : (
          <div
            className="h-full w-full"
            style={{
              background:
                "linear-gradient(135deg, var(--brand-primary-soft) 0%, var(--color-sand) 100%)",
            }}
          />
        )}
      </div>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-16 sm:px-6">
        {/* بطاقة تعريف المطعم */}
        <section className="relative z-10 -mt-12 rounded-2xl border border-line bg-surface p-5 shadow-[0_4px_20px_rgba(31,36,33,0.05)] sm:-mt-14 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-surface bg-sand shadow-sm ring-1 ring-line sm:h-24 sm:w-24">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={company.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-ink-soft">
                    <UtensilsCrossed size={28} strokeWidth={1.6} />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h1
                  dir="auto"
                  className="text-right font-display text-2xl font-bold leading-tight text-ink sm:text-3xl"
                >
                  {company.name}
                </h1>
                {company.description && (
                  <p
                    dir="auto"
                    className="mt-2 max-w-xl text-right text-sm leading-relaxed text-ink-soft sm:text-[15px]"
                  >
                    {company.description}
                  </p>
                )}
              </div>
            </div>

            {singleActiveBranch && (
              <Link
                href={`/companies/${slug}/${singleActiveBranch._id}`}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold shadow-xs transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                style={{
                  backgroundColor: "var(--brand-primary)",
                  color: "var(--brand-on-primary)",
                }}
              >
                <span>تصفح المنيو الآن</span>
                <ChevronLeft size={17} strokeWidth={2.2} />
              </Link>
            )}
          </div>
        </section>

        {/* العروض */}
        {companyPromotions.length > 0 && (
          <section className="mt-10">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-ink">
                عروض {company.name}
              </h2>
              <span className="tnum rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink-soft">
                {formatArabicCount(
                  companyPromotions.length,
                  "عرض",
                  "عرضان",
                  "عروض",
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {companyPromotions.map((promo) => (
                <div
                  key={promo._id}
                  className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: "var(--brand-primary-soft)",
                          color: "var(--brand-primary)",
                        }}
                      >
                        <Tag size={15} strokeWidth={2} />
                      </span>
                      <h3
                        dir="auto"
                        className="text-right font-display text-base font-bold leading-snug text-ink"
                      >
                        {promo.title}
                      </h3>
                    </div>

                    <span
                      className="tnum shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold"
                      style={{
                        backgroundColor: "var(--brand-primary)",
                        color: "var(--brand-on-primary)",
                      }}
                    >
                      {formatDiscountLabel(promo)}
                    </span>
                  </div>

                  {promo.description && (
                    <p
                      dir="auto"
                      className="mt-2.5 text-right text-sm leading-relaxed text-ink-soft"
                    >
                      {promo.description}
                    </p>
                  )}

                  <div className="mt-3 flex items-center gap-1.5 border-t border-line/70 pt-2.5 text-xs font-medium text-ink-soft">
                    <Clock size={13} strokeWidth={1.8} />
                    <span>
                      ساري حتى{" "}
                      {new Date(promo.endDate).toLocaleDateString("ar-EG")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* الفروع */}
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
            <div>
              <h2 className="font-display text-xl font-bold text-ink">
                الفروع
              </h2>
              <p className="mt-0.5 text-sm text-ink-soft">
                اختر الفرع الأقرب إليك لعرض قائمة الطعام والأسعار.
              </p>
            </div>
            <span className="tnum shrink-0 rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink-soft">
              {formatArabicCount(branchList.length, "فرع", "فرعان", "فروع")}
            </span>
          </div>

          {branchList.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-ink-soft">
                <MapPin size={22} strokeWidth={1.7} />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">
                لا توجد فروع متاحة حالياً
              </h3>
              <p className="mt-1.5 text-sm text-ink-soft">
                يرجى المحاولة مرة أخرى بعد قليل.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {branchList.map((branch) => {
                const isOpen = branch.isActive;
                const cardBody = (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: isOpen
                              ? "var(--brand-primary-soft)"
                              : "var(--color-sand)",
                            color: isOpen
                              ? "var(--brand-primary)"
                              : "var(--color-ink-soft)",
                          }}
                        >
                          <MapPin size={18} strokeWidth={1.9} />
                        </span>

                        <div className="min-w-0">
                          <h3
                            dir="auto"
                            className={`text-right font-display text-base font-bold leading-snug ${
                              isOpen
                                ? "text-ink group-hover:text-[var(--brand-primary)]"
                                : "text-ink-soft"
                            }`}
                          >
                            {branch.name}
                          </h3>
                          {branch.address && (
                            <p
                              dir="auto"
                              className="mt-1 line-clamp-2 text-right text-xs leading-relaxed text-ink-soft"
                            >
                              {branch.address}
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          isOpen
                            ? "bg-success/10 text-success"
                            : "bg-sand text-ink-soft"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            isOpen ? "bg-success" : "bg-ink-soft/60"
                          }`}
                        />
                        {isOpen ? "مفتوح الآن" : "مغلق حالياً"}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3 text-xs font-semibold">
                      <span className="text-ink-soft">
                        {isOpen
                          ? "اضغط لفتح قائمة الطعام"
                          : "هذا الفرع غير متاح حالياً"}
                      </span>
                      {isOpen && (
                        <span
                          className="inline-flex items-center gap-1"
                          style={{ color: "var(--brand-primary)" }}
                        >
                          <span>عرض المنيو</span>
                          <ChevronLeft
                            size={16}
                            strokeWidth={2}
                            className="transition-transform duration-200 group-hover:-translate-x-1"
                          />
                        </span>
                      )}
                    </div>
                  </>
                );

                return isOpen ? (
                  <Link
                    key={branch._id}
                    href={`/companies/${slug}/${branch._id}`}
                    className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_3px_rgba(31,36,33,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--brand-primary)]/40 hover:shadow-[0_10px_24px_rgba(31,36,33,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5"
                  >
                    {cardBody}
                  </Link>
                ) : (
                  <div
                    key={branch._id}
                    aria-disabled="true"
                    className="flex cursor-not-allowed flex-col justify-between rounded-2xl border border-line bg-surface/65 p-4 opacity-75 sm:p-5"
                  >
                    {cardBody}
                  </div>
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
