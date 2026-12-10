"use client";

import {
  useBranch,
  useCompany,
  useMenus,
  useAllMenusProducts,
} from "@/hooks/usePublicData";
import {
  ArrowRight,
  Download,
  Share2,
  MapPin,
  UtensilsCrossed,
  X,
  Search,
  RotateCcw,
  SlidersHorizontal,
  RefreshCw,
  Check,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useMemo, use, useState, useRef } from "react";
import { Product } from "@/types/product";
import { useReactToPrint } from "react-to-print";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "react-hot-toast";
import { SiteFooter } from "@/components/SiteChrome";
import {
  formatArabicCount,
  getBrandStyle,
  getMediaUrl,
} from "@/lib/ui-helpers";

type MenuProduct = Product & { isAvailable?: boolean };

export default function MenuPage({
  params,
}: {
  params: Promise<{ slug: string; branchId: string }>;
}) {
  const { slug, branchId } = use(params);

  const {
    data: company,
    isLoading: companyLoading,
    isError: companyError,
    refetch: refetchCompany,
  } = useCompany(slug);
  const {
    data: branch,
    isLoading: branchLoading,
    isError: branchError,
    refetch: refetchBranch,
  } = useBranch(slug, branchId);
  const {
    data: menus,
    isLoading: menusLoading,
    isError: menusError,
    refetch: refetchMenus,
  } = useMenus(slug);

  const [selectedProduct, setSelectedProduct] = useState<MenuProduct | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedMenuId, setSelectedMenuId] = useState<string>("all");

  const productQueries = useAllMenusProducts(menus || []);
  const productsLoading = productQueries.some((q) => q.isLoading);

  const menusWithProducts = useMemo(() => {
    if (!menus) return [];
    return menus
      .map((menu, index) => {
        const allProducts = productQueries[index]?.data || [];
        return {
          ...menu,
          products: allProducts.map((p) => ({
            ...p,
            isAvailable: p.availableBranches?.some((b) => b._id === branchId),
          })),
        };
      })
      .filter((m) => m.products.length > 0);
  }, [menus, productQueries, branchId]);

  const totalAllProducts = useMemo(
    () => menusWithProducts.reduce((sum, menu) => sum + menu.products.length, 0),
    [menusWithProducts],
  );

  const filteredMenusWithProducts = useMemo(() => {
    let filtered = menusWithProducts;

    if (selectedMenuId !== "all") {
      filtered = filtered.filter((menu) => menu._id === selectedMenuId);
    }

    const lowerQuery = searchQuery.toLowerCase().trim();
    const min = minPrice ? parseFloat(minPrice) : 0;
    const max = maxPrice ? parseFloat(maxPrice) : Infinity;

    return filtered
      .map((menu) => {
        const filteredProducts = menu.products.filter((p) => {
          if (availableOnly && !p.isAvailable) return false;

          const priceValue = p.finalPrice ?? p.price;
          const price =
            typeof priceValue === "number"
              ? priceValue
              : parseFloat(String(priceValue ?? 0)) || 0;
          if (price < min || price > max) return false;

          if (lowerQuery) {
            const matchesName = p.name.toLowerCase().includes(lowerQuery);
            const matchesDesc =
              p.description &&
              p.description.toLowerCase().includes(lowerQuery);
            if (!matchesName && !matchesDesc) return false;
          }

          return true;
        });
        return { ...menu, products: filteredProducts };
      })
      .filter((menu) => menu.products.length > 0);
  }, [
    menusWithProducts,
    searchQuery,
    minPrice,
    maxPrice,
    availableOnly,
    selectedMenuId,
  ]);

  const isLoading =
    companyLoading || branchLoading || menusLoading || productsLoading;

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      minPrice ||
      maxPrice ||
      availableOnly ||
      selectedMenuId !== "all",
  );
  const hasSecondaryFilters = Boolean(minPrice || maxPrice || availableOnly);

  const totalFilteredProducts = filteredMenusWithProducts.reduce(
    (sum, menu) => sum + menu.products.length,
    0,
  );

  const resetAllFilters = () => {
    setSearchQuery("");
    setMinPrice("");
    setMaxPrice("");
    setAvailableOnly(false);
    setSelectedMenuId("all");
  };

  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: contentRef,
    documentTitle:
      company && branch
        ? `منيو_${company.name}_فرع_${branch.name}`
        : "منيو_ساليس",
    pageStyle: `
      @page {
        size: A4 portrait;
        margin: 15mm;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          background-color: white !important;
        }
        .page-break-before-category {
          break-before: page !important;
          page-break-before: always !important;
          padding-top: 20px;
        }
      }
    `,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <div className="h-40 w-full animate-pulse bg-sand sm:h-52" />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 sm:px-6">
          <div className="-mt-10 rounded-2xl border border-line bg-surface p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <div className="h-20 w-20 shrink-0 animate-pulse rounded-2xl bg-sand" />
              <div className="flex-1 space-y-3 py-1">
                <div className="h-6 w-44 animate-pulse rounded bg-sand" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-sand/70" />
              </div>
            </div>
          </div>
          <div className="mt-6 h-11 w-full animate-pulse rounded-xl bg-surface" />
          <div className="mt-6 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-line bg-surface"
              />
            ))}
          </div>
        </main>
      </div>
    );
  }

  if (companyError || branchError || menusError) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-16 sm:px-6">
          <div className="w-full rounded-2xl border border-line bg-surface p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
              <RefreshCw size={22} strokeWidth={1.8} />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-ink">
              تعذر تحميل قائمة الطعام
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  refetchCompany();
                  refetchBranch();
                  refetchMenus();
                }}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-surface transition-opacity hover:opacity-90"
              >
                <RefreshCw size={16} strokeWidth={2} />
                إعادة المحاولة
              </button>
              <Link
                href={`/companies/${slug}`}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-paper px-5 text-sm font-semibold text-ink transition-colors hover:bg-sand"
              >
                <ArrowRight size={16} strokeWidth={2} />
                العودة للفروع
              </Link>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!company || !branch) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-16 sm:px-6">
          <div className="w-full rounded-2xl border border-line bg-surface p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-ink-soft">
              <UtensilsCrossed size={22} strokeWidth={1.7} />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-ink">
              القائمة غير موجودة
            </h1>
            <p className="mt-2 text-sm text-ink-soft">
              تحقق من الرابط أو ابدأ من قائمة المطاعم.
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

  const handleShare = async () => {
    const url = window.location.href;
    const title = `منيو ${company.name} - فرع ${branch.name}`;

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch (err) {
        console.error("Error sharing", err);
      }
    } else {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(url);
          toast.success("تم نسخ الرابط بنجاح!");
        } else {
          throw new Error("Clipboard API not available");
        }
      } catch {
        const textArea = document.createElement("textarea");
        textArea.value = url;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
          document.execCommand("copy");
          toast.success("تم نسخ الرابط بنجاح!");
        } catch (e) {
          toast.error("فشل نسخ الرابط");
          console.error("Fallback copy failed", e);
        }
        textArea.remove();
      }
    }
  };

  const brandStyle = getBrandStyle(company.primaryColor);
  const coverUrl = getMediaUrl(company.cover);
  const logoUrl = getMediaUrl(company.logo);

  return (
    <div className="flex min-h-screen flex-col bg-paper" style={brandStyle}>
      <div
        ref={contentRef}
        className="flex-1 print:m-0 print:bg-white print:p-0"
      >
        {/* شريط التنقل والإجراءات العلوي الثابت */}
        <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/95 backdrop-blur-sm print:hidden">
          <div className="mx-auto flex h-13 w-full max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
            <Link
              href={`/companies/${slug}`}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowRight size={16} strokeWidth={2} />
              <span>الفروع</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                aria-label="مشاركة المنيو"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-sm"
              >
                <Share2 size={15} strokeWidth={2} />
                <span>مشاركة</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                aria-label="تحميل المنيو PDF"
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold shadow-xs transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-sm"
                style={{
                  backgroundColor: "var(--brand-primary)",
                  color: "var(--brand-on-primary)",
                }}
              >
                <Download size={15} strokeWidth={2} />
                <span>تحميل المنيو PDF</span>
              </button>
            </div>
          </div>
        </header>

        {/* الغلاف */}
        <div className="relative h-36 w-full overflow-hidden bg-sand sm:h-48 print:hidden">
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

        <div className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6 print:max-w-none print:p-0">
          {/* بطاقة المطعم والفرع */}
          <section className="relative z-20 -mt-12 rounded-2xl border border-line bg-surface p-5 shadow-[0_4px_20px_rgba(31,36,33,0.05)] sm:-mt-14 sm:p-7 print:mt-0 print:rounded-none print:border-0 print:border-b print:border-stone-300 print:p-0 print:pb-6 print:shadow-none">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              {logoUrl && (
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-surface bg-sand shadow-sm ring-1 ring-line sm:h-24 sm:w-24 print:border print:border-stone-300 print:shadow-none print:ring-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logoUrl}
                    alt={company.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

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
                    className="mt-1.5 max-w-2xl text-right text-sm leading-relaxed text-ink-soft sm:text-[15px]"
                  >
                    {company.description}
                  </p>
                )}

                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink sm:text-[13px] print:border-none print:bg-transparent print:p-0">
                    <MapPin
                      size={15}
                      strokeWidth={2}
                      style={{ color: "var(--brand-primary)" }}
                    />
                    <span dir="auto">
                      {branch.name}
                      {branch.address ? ` — ${branch.address}` : ""}
                    </span>
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold print:hidden ${
                      branch.isActive
                        ? "bg-success/10 text-success"
                        : "bg-sand text-ink-soft"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        branch.isActive ? "bg-success" : "bg-ink-soft/60"
                      }`}
                    />
                    {branch.isActive ? "مفتوح الآن" : "مغلق حالياً"}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* علامة الطباعة */}
          <div className="mb-8 mt-4 hidden text-center text-xs text-ink-soft print:block">
            تم إنشاء هذه القائمة بواسطة منصة منيو سَلِس
          </div>

          {/* تنبيه الفرع المغلق */}
          {branch.isActive === false && (
            <div className="mt-5 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-right text-sm font-medium text-ink print:hidden">
              هذا الفرع مغلق حالياً. يمكنك تصفح المنيو والأسعار، لكن الطلب غير متاح في الوقت الحالي.
            </div>
          )}

          {/* شريط البحث والأقسام الثابت */}
          {menusWithProducts.length > 0 && (
            <div className="sticky top-13 z-30 -mx-4 mt-6 border-b border-line/90 bg-paper/95 px-4 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6 print:hidden">
              <div className="flex items-center gap-2.5">
                <div className="relative flex-1">
                  <Search
                    size={17}
                    strokeWidth={2}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-soft"
                  />
                  <input
                    type="search"
                    placeholder="ابحث عن وجبة، مشروب، أو مكون..."
                    aria-label="ابحث في المنيو"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-11 w-full rounded-xl border border-line bg-surface pr-10 pl-10 text-sm text-ink transition-colors placeholder:text-ink-soft/65 focus:border-accent focus:outline-none focus-visible:ring-3 focus-visible:ring-accent/15 [&::-webkit-search-cancel-button]:hidden"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="مسح البحث"
                      className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-sand hover:text-ink"
                    >
                      <X size={15} strokeWidth={2} />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setFiltersOpen((prev) => !prev)}
                  aria-expanded={filtersOpen}
                  className={`relative inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-colors ${
                    filtersOpen || hasSecondaryFilters
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary-soft)] text-ink"
                      : "border-line bg-surface text-ink-soft hover:border-ink-soft/40 hover:text-ink"
                  }`}
                >
                  <SlidersHorizontal size={16} strokeWidth={2} />
                  <span className="hidden sm:inline">تصفية</span>
                  {hasSecondaryFilters && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: "var(--brand-primary)" }}
                    />
                  )}
                </button>
              </div>

              {/* خيارات التصفية القابلة للطي */}
              {filtersOpen && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAvailableOnly((prev) => !prev)}
                      aria-pressed={availableOnly}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                        availableOnly
                          ? "border-success/40 bg-success/10 text-success"
                          : "border-line bg-paper text-ink-soft hover:text-ink"
                      }`}
                    >
                      {availableOnly && <Check size={14} strokeWidth={2.4} />}
                      <span>المتاح الآن فقط</span>
                    </button>

                    <div className="flex items-center gap-1.5 rounded-lg border border-line bg-paper px-2.5 py-1">
                      <span className="text-xs font-semibold text-ink-soft">
                        السعر:
                      </span>
                      <input
                        type="number"
                        inputMode="numeric"
                        placeholder="من"
                        aria-label="أقل سعر"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        className="tnum w-14 rounded bg-surface px-1.5 py-1 text-center text-xs font-semibold text-ink focus:outline-none focus:ring-1 focus:ring-accent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <span className="text-xs text-ink-soft">—</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        placeholder="إلى"
                        aria-label="أعلى سعر"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="tnum w-14 rounded bg-surface px-1.5 py-1 text-center text-xs font-semibold text-ink focus:outline-none focus:ring-1 focus:ring-accent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <span className="text-[11px] font-semibold text-ink-soft">
                        ج.م
                      </span>
                    </div>
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-sand hover:text-ink"
                    >
                      <RotateCcw size={13} strokeWidth={2} />
                      <span>مسح الكل</span>
                    </button>
                  )}
                </div>
              )}

              {/* تبويبات الأقسام الأفقية */}
              <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedMenuId("all")}
                  className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors ${
                    selectedMenuId === "all"
                      ? "shadow-xs"
                      : "border border-line bg-surface text-ink-soft hover:border-ink-soft/40 hover:text-ink"
                  }`}
                  style={
                    selectedMenuId === "all"
                      ? {
                          backgroundColor: "var(--brand-primary)",
                          color: "var(--brand-on-primary)",
                        }
                      : undefined
                  }
                >
                  <span>الكل</span>
                  <span className="tnum opacity-80">({totalAllProducts})</span>
                </button>

                {menusWithProducts.map((menu) => {
                  const active = selectedMenuId === menu._id;
                  return (
                    <button
                      key={menu._id}
                      type="button"
                      onClick={() => setSelectedMenuId(menu._id)}
                      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors ${
                        active
                          ? "shadow-xs"
                          : "border border-line bg-surface text-ink-soft hover:border-ink-soft/40 hover:text-ink"
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: "var(--brand-primary)",
                              color: "var(--brand-on-primary)",
                            }
                          : undefined
                      }
                    >
                      <span dir="auto">{menu.name}</span>
                      <span className="tnum opacity-80">
                        ({menu.products.length})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* عداد النتائج عند التصفية */}
          {filteredMenusWithProducts.length > 0 && hasActiveFilters && (
            <div className="mt-5 flex items-center justify-between text-xs font-medium text-ink-soft print:hidden">
              <span className="tnum">
                يتم عرض{" "}
                {formatArabicCount(
                  totalFilteredProducts,
                  "صنف",
                  "صنفين",
                  "أصناف",
                )}
              </span>
              <button
                type="button"
                onClick={resetAllFilters}
                className="font-semibold text-accent hover:underline"
              >
                عرض المنيو كاملًا
              </button>
            </div>
          )}

          {/* قائمة الأصناف */}
          {filteredMenusWithProducts.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-line bg-surface p-10 text-center print:hidden">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-ink-soft">
                <UtensilsCrossed size={22} strokeWidth={1.7} />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">
                {hasActiveFilters
                  ? "لا توجد أصناف مطابقة للبحث"
                  : "القائمة فارغة حالياً"}
              </h3>
              <p className="mt-1.5 text-sm text-ink-soft">
                {hasActiveFilters
                  ? "جرّب كلمات بحث أخرى أو ألغِ التصفية لعرض جميع الأصناف."
                  : "لا توجد منتجات متاحة في هذا الفرع حالياً."}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-surface transition-opacity hover:opacity-90"
                >
                  <RotateCcw size={15} strokeWidth={2} />
                  إعادة ضبط الفلاتر
                </button>
              )}
            </div>
          ) : (
            <div className="mt-7 space-y-10 print:mt-6 print:space-y-8">
              {filteredMenusWithProducts.map((menu, menuIndex) => (
                <section
                  key={menu._id}
                  className={`menu-section ${
                    menuIndex > 0 ? "page-break-before-category" : ""
                  }`}
                >
                  <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2.5 print:border-stone-300">
                    <div>
                      <h2
                        dir="auto"
                        className="text-right font-display text-xl font-bold leading-tight text-ink sm:text-2xl print:text-xl print:text-black"
                      >
                        {menu.name}
                      </h2>
                      {menu.description && (
                        <p
                          dir="auto"
                          className="mt-1 text-right text-xs text-ink-soft sm:text-sm"
                        >
                          {menu.description}
                        </p>
                      )}
                    </div>
                    <span className="tnum rounded-full bg-sand px-3 py-0.5 text-xs font-semibold text-ink-soft print:hidden">
                      {formatArabicCount(
                        menu.products.length,
                        "صنف",
                        "صنفين",
                        "أصناف",
                      )}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 print:flex print:flex-col print:gap-y-5">
                    {menu.products.map((product: MenuProduct) => {
                      const available = Boolean(product.isAvailable);
                      const finalPrice = product.finalPrice ?? product.price;
                      const hasDiscount = Boolean(
                        product.originalPrice &&
                          product.originalPrice !== finalPrice,
                      );

                      const cardInner = (
                        <>
                          {product.image?.url && (
                            <div className="relative h-22 w-22 shrink-0 overflow-hidden rounded-xl border border-line/80 bg-sand sm:h-24 sm:w-24">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={product.image.url}
                                alt={product.name}
                                className={`h-full w-full object-cover transition-transform duration-300 ${
                                  available ? "group-hover:scale-105" : "grayscale-[40%]"
                                }`}
                                loading="lazy"
                              />
                              {!available && (
                                <div className="absolute inset-0 flex items-center justify-center bg-ink/45">
                                  <span className="rounded-md bg-surface/95 px-2 py-0.5 text-[10px] font-bold text-ink">
                                    غير متاح
                                  </span>
                                </div>
                              )}
                              {available && product.activePromotion && (
                                <span
                                  className="absolute right-1.5 top-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold shadow-xs"
                                  style={{
                                    backgroundColor: "var(--brand-primary)",
                                    color: "var(--brand-on-primary)",
                                  }}
                                >
                                  عرض
                                </span>
                              )}
                            </div>
                          )}

                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <h3
                                  dir="auto"
                                  className={`text-right font-display text-base font-bold leading-snug sm:text-[17px] ${
                                    available
                                      ? "text-ink transition-colors group-hover:text-[var(--brand-primary)]"
                                      : "text-ink-soft"
                                  }`}
                                >
                                  {product.name}
                                </h3>

                                {!product.image?.url && !available && (
                                  <span className="shrink-0 rounded-full bg-sand px-2 py-0.5 text-[11px] font-semibold text-ink-soft">
                                    غير متاح
                                  </span>
                                )}
                                {!product.image?.url &&
                                  available &&
                                  product.activePromotion && (
                                    <span
                                      className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold"
                                      style={{
                                        backgroundColor:
                                          "var(--brand-primary-soft)",
                                        color: "var(--brand-primary)",
                                      }}
                                    >
                                      عرض
                                    </span>
                                  )}
                              </div>

                              {product.description && (
                                <p
                                  dir="auto"
                                  className="mt-1 line-clamp-2 text-right text-xs leading-relaxed text-ink-soft sm:text-[13px]"
                                >
                                  {product.description}
                                </p>
                              )}
                            </div>

                            <div className="mt-3 flex items-end gap-2.5">
                              <div className="leader" aria-hidden="true" />
                              <div className="flex shrink-0 items-baseline gap-1.5">
                                {hasDiscount && (
                                  <span className="tnum text-xs text-ink-soft line-through">
                                    {product.originalPrice}
                                  </span>
                                )}
                                <span
                                  data-price
                                  className="tnum font-display text-lg font-bold leading-none sm:text-xl"
                                  style={{
                                    color: available
                                      ? "var(--brand-primary)"
                                      : "var(--color-ink-soft)",
                                  }}
                                >
                                  {finalPrice}
                                </span>
                                <span className="text-[11px] font-semibold text-ink-soft">
                                  ج.م
                                </span>
                              </div>
                            </div>
                          </div>
                        </>
                      );

                      return (
                        <div
                          key={product._id}
                          className="print:mb-4 print:break-inside-avoid print:page-break-inside-avoid"
                        >
                          {/* عرض الشاشة */}
                          {available ? (
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="group flex h-full w-full items-stretch gap-3.5 rounded-2xl border border-line bg-surface p-3.5 text-right shadow-[0_1px_2px_rgba(31,36,33,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--brand-primary)]/40 hover:shadow-[0_8px_20px_rgba(31,36,33,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-4 print:hidden"
                            >
                              {cardInner}
                            </button>
                          ) : (
                            <div
                              aria-disabled="true"
                              className="flex h-full w-full items-stretch gap-3.5 rounded-2xl border border-line/80 bg-surface/65 p-3.5 text-right opacity-75 sm:p-4 print:hidden"
                            >
                              {cardInner}
                            </div>
                          )}

                          {/* تخطيط الطباعة (PDF) */}
                          <div className="hidden w-full border-b border-stone-200/70 pb-3 print:block">
                            <div className="flex w-full items-baseline justify-between">
                              <h3
                                dir="auto"
                                className="m-0 p-0 text-lg font-bold leading-snug text-black"
                              >
                                {product.name}
                              </h3>
                              <div className="mx-3 mb-1.5 flex-1 border-b-2 border-dotted border-stone-300 opacity-60" />
                              <div className="m-0 flex items-baseline gap-2 whitespace-nowrap p-0 text-lg font-bold text-black">
                                {hasDiscount && (
                                  <span className="text-sm text-stone-400 line-through">
                                    {product.originalPrice}
                                  </span>
                                )}
                                <div className="flex items-baseline gap-1">
                                  {finalPrice}{" "}
                                  <span className="text-xs font-normal">
                                    ج.م
                                  </span>
                                </div>
                              </div>
                            </div>
                            {product.description && (
                              <p
                                dir="auto"
                                className="mt-1 w-[85%] text-sm leading-relaxed text-stone-600"
                              >
                                {product.description}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        {/* نافذة تفاصيل الصنف */}
        <Dialog
          open={!!selectedProduct}
          onOpenChange={(open) => !open && setSelectedProduct(null)}
        >
          <DialogContent
            showCloseButton={false}
            className="w-[94vw] max-w-lg overflow-hidden rounded-2xl border border-line bg-surface p-0 shadow-[0_20px_50px_rgba(31,36,33,0.16)]"
            dir="rtl"
          >
            <DialogHeader className="relative m-0 border-b-0 p-0">
              <DialogTitle className="sr-only">
                {selectedProduct?.name}
              </DialogTitle>

              {selectedProduct?.image?.url ? (
                <div className="relative h-60 w-full overflow-hidden bg-sand sm:h-72">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedProduct.image.url}
                    alt={selectedProduct.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-ink/20" />
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="إغلاق"
                className={`flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface/95 text-ink shadow-sm transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  selectedProduct?.image?.url
                    ? "absolute right-3.5 top-3.5 z-20"
                    : "absolute left-4 top-4 z-20"
                }`}
              >
                <X size={18} strokeWidth={2} />
              </button>
            </DialogHeader>

            {selectedProduct && (
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedProduct.menu?.name && (
                    <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink-soft">
                      {selectedProduct.menu.name}
                    </span>
                  )}
                  {selectedProduct.activePromotion && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold"
                      style={{
                        backgroundColor: "var(--brand-primary)",
                        color: "var(--brand-on-primary)",
                      }}
                    >
                      <Tag size={12} strokeWidth={2.2} />
                      <span>عرض خاص</span>
                    </span>
                  )}
                </div>

                <h2
                  dir="auto"
                  className="mt-3 text-right font-display text-2xl font-bold leading-snug text-ink"
                >
                  {selectedProduct.name}
                </h2>

                <div className="mt-3 inline-flex items-baseline gap-2 rounded-xl border border-line bg-paper px-3.5 py-2">
                  {selectedProduct.originalPrice &&
                    selectedProduct.originalPrice !==
                      (selectedProduct.finalPrice ?? selectedProduct.price) && (
                      <span className="tnum text-sm font-medium text-ink-soft line-through">
                        {selectedProduct.originalPrice}
                      </span>
                    )}
                  <span
                    className="tnum font-display text-2xl font-bold leading-none"
                    style={{ color: "var(--brand-primary)" }}
                  >
                    {selectedProduct.finalPrice ?? selectedProduct.price}
                  </span>
                  <span className="text-xs font-semibold text-ink-soft">
                    ج.م
                  </span>
                </div>

                {selectedProduct.description && (
                  <div className="mt-4 max-h-[30vh] overflow-y-auto border-t border-line/70 pt-4">
                    <p
                      dir="auto"
                      className="text-right text-sm leading-relaxed text-ink-soft sm:text-[15px]"
                    >
                      {selectedProduct.description}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="mt-6 h-11 w-full rounded-xl bg-sand text-sm font-semibold text-ink transition-colors hover:bg-line/80 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  إغلاق
                </button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <div className="print:hidden">
        <SiteFooter />
      </div>
    </div>
  );
}
