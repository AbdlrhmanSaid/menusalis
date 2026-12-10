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
  ChevronDown,
  RotateCcw,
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

export default function MenuPage({
  params,
}: {
  params: Promise<{ slug: string; branchId: string }>;
}) {
  const { slug, branchId } = use(params);

  const { data: company, isLoading: companyLoading } = useCompany(slug);
  const { data: branch, isLoading: branchLoading } = useBranch(slug, branchId);
  const { data: menus, isLoading: menusLoading } = useMenus(slug);
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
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
          // Price Filter
          const price =
            typeof p.price === "number"
              ? p.price
              : parseFloat(p.price as unknown as string) || 0;
          if (price < min || price > max) return false;

          // Search Query Filter
          if (lowerQuery) {
            const matchesName = p.name.toLowerCase().includes(lowerQuery);
            const matchesDesc =
              p.description && p.description.toLowerCase().includes(lowerQuery);
            if (!matchesName && !matchesDesc) return false;
          }

          return true;
        });
        return { ...menu, products: filteredProducts };
      })
      .filter((menu) => menu.products.length > 0);
  }, [menusWithProducts, searchQuery, minPrice, maxPrice, selectedMenuId]);

  const isLoading =
    companyLoading || branchLoading || menusLoading || productsLoading;

  const totalFilteredProducts = filteredMenusWithProducts.reduce(
    (sum, menu) => sum + menu.products.length,
    0,
  );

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
      <main className="min-h-screen bg-paper">
        <div className="mx-auto w-full max-w-3xl px-5 py-8">
          <div className="h-32 w-full animate-pulse rounded-[10px] bg-line/60" />
          <div className="mt-6 flex items-center gap-4">
            <div className="h-16 w-16 animate-pulse rounded-[10px] bg-line/60" />
            <div className="flex-1">
              <div className="mb-2 h-5 w-40 animate-pulse rounded bg-line/60" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-line/40" />
            </div>
          </div>
          <div className="mt-8 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-[10px] border border-line bg-surface" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!company || !branch) {
    return (
      <main className="min-h-screen bg-paper">
        <div className="mx-auto w-full max-w-3xl px-5 py-16">
          <div className="rounded-[10px] border border-line bg-surface p-6">
            <h1 className="font-display text-lg text-ink">الصفحة غير موجودة</h1>
            <p className="mt-2 text-sm text-ink-soft">
              تحقق من الرابط أو ابدأ من قائمة المطاعم.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-[4px] bg-accent px-5 text-sm font-semibold text-surface hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowRight size={16} strokeWidth={2} /> كل المطاعم
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const handleShare = async () => {
    const url = window.location.href;
    const title =
      company && branch
        ? `منيو ${company.name} - فرع ${branch.name}`
        : "منيو ساليس";

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch (err) {
        console.error("Error sharing", err);
      }
    } else {
      try {
        // Try the modern clipboard API first
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(url);
          toast.success("تم نسخ الرابط بنجاح!");
        } else {
          throw new Error("Clipboard API not available");
        }
      } catch {
        // Fallback for non-HTTPS local network testing (e.g., testing on mobile via IP address)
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

  return (
    <main
      className="min-h-screen bg-paper pb-24"
      style={
        company?.primaryColor
          ? ({ "--theme-color": company.primaryColor } as React.CSSProperties)
          : undefined
      }
    >
      <div ref={contentRef} className="print:bg-white print:m-0 print:p-0">
        {/* Header Area */}
        <div 
          className="h-36 sm:h-52 w-full relative overflow-hidden print:hidden flex items-center justify-center bg-ink"
          style={company?.primaryColor ? { '--theme-color': company.primaryColor } as React.CSSProperties : undefined}
        >
          <div className="absolute inset-0 bg-ink/40 z-10 print:hidden" />

          {/* Cover Image or Blur effect based on Logo */}
          {(typeof company.cover === 'object' && company.cover?.url) || typeof company.cover === 'string' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={typeof company.cover === 'string' ? company.cover : (company.cover?.url || '')}
              alt="Cover"
              className="w-full h-full object-cover opacity-90 print:opacity-10 print:grayscale"
            />
          ) : company.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={typeof company.logo === 'string' ? company.logo : (company.logo?.url || '')}
              alt="Cover"
              className="w-full h-full object-cover blur-xl scale-125 opacity-60 print:opacity-10 print:grayscale print:blur-none"
            />
          ) : (
            <div className="w-full h-full bg-linear-to-br from-(--theme-color)/20 to-[#FFF9F0]" />
          )}

          {/* Top Actions */}
          <div className="absolute top-3 right-3 sm:top-5 sm:right-5 z-20 flex gap-2 print:hidden">
            <Link
              href={`/companies/${slug}`}
              aria-label="العودة للفروع"
              className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-line bg-surface/95 text-ink transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowRight size={20} strokeWidth={1.8} />
            </Link>
          </div>

          <div className="absolute top-3 left-3 sm:top-5 sm:left-5 z-20 flex gap-2 print:hidden">
            <button
              onClick={handleShare}
              aria-label="مشاركة المنيو"
              className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-line bg-surface/95 text-ink transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Share2 size={18} strokeWidth={1.8} />
            </button>
            <button
              onClick={handlePrint}
              aria-label="تنزيل المنيو PDF"
              className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-line bg-surface/95 text-ink transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Download size={18} strokeWidth={1.8} />
            </button>
          </div>
        </div>

        <div className="mx-auto w-full max-w-3xl px-5 relative z-20 -mt-10 print:mt-0 print:p-0">
          <div className="bg-surface border border-line rounded-[10px] p-5 sm:p-7 min-h-[60vh] print:border-none print:min-h-0 print:p-0">
            {/* Restaurant Profile */}
            <div className="flex flex-col items-start mb-8 pb-6 border-b border-line print:border-solid print:pb-6 print:mb-8">
              {company.logo && (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[10px] overflow-hidden border border-line -mt-14 sm:-mt-16 mb-4 bg-surface shrink-0 print:mt-0 print:border print:border-stone-300">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={typeof company.logo === 'string' ? company.logo : (company.logo?.url || '')}
                    alt={company.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <h1 dir="auto" className="text-right font-display font-medium text-[25px] sm:text-[31px] leading-tight text-ink mb-2">
                {company.name}
              </h1>
              {company.description && (
                <p dir="auto" className="text-right text-ink-soft max-w-lg leading-relaxed text-sm">
                  {company.description}
                </p>
              )}

              <div className="mt-4 flex items-center gap-2 rounded-[4px] border border-line bg-paper px-3 py-2 text-[13px] font-semibold text-ink-soft print:bg-transparent print:p-0 print:border-none">
                <MapPin size={16} strokeWidth={1.8} style={{ color: 'var(--theme-color)' }} />
                <span dir="auto">{branch.name}{branch.address ? ` — ${branch.address}` : ""}</span>
              </div>
            </div>

            {/* Print Watermark */}
            <div className="hidden print:block text-center text-ink-soft text-xs mb-8">
              تم إنشاء هذه القائمة بواسطة منصة منيو سَلِس
            </div>

            {/* Search & Filters */}
            <div className="mb-12 max-w-3xl mx-auto print:hidden space-y-4">
              {/* Main Search Input */}
              <div className="relative">
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                  <Search size={17} strokeWidth={1.8} className="text-ink-soft" />
                </div>
                <input
                  type="text"
                  placeholder="ابحث عن وجبة، مشروب، أو مكون..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-12 bg-surface border border-line text-ink rounded-[4px] pr-11 pl-4 focus:outline-none focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/25 transition-colors text-[15px]"
                />
              </div>

              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                {/* Menu Categories Dropdown */}
                <div className="relative w-full md:w-auto shrink-0">
                  <select
                    value={selectedMenuId}
                    onChange={(e) => setSelectedMenuId(e.target.value)}
                    aria-label="تصفية حسب القسم"
                    className="appearance-none w-full h-11 bg-surface border border-line text-ink font-semibold rounded-[4px] pr-10 pl-4 hover:border-ink-soft/40 focus:outline-none focus:border-accent cursor-pointer transition-colors text-sm"
                  >
                    <option value="all">كل الأقسام</option>
                    {menusWithProducts.map((menu) => (
                      <option key={menu._id} value={menu._id}>
                        {menu.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                    <ChevronDown size={17} strokeWidth={1.8} className="text-ink-soft" />
                  </div>
                </div>

                {/* Price Filter */}
                <div className="flex items-center gap-2 bg-surface border border-line rounded-[4px] h-11 px-3 w-full md:w-auto shrink-0">
                  <span className="text-sm font-semibold text-ink-soft shrink-0">
                    السعر:
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="من"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="tnum w-16 shrink-0 bg-paper border border-line rounded-[4px] py-1.5 px-2 text-center focus:outline-none focus:border-accent font-semibold text-ink text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-line shrink-0">-</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="إلى"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="tnum w-16 shrink-0 bg-paper border border-line rounded-[4px] py-1.5 px-2 text-center focus:outline-none focus:border-accent font-semibold text-ink text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-xs font-semibold text-ink-soft shrink-0">
                    ج.م
                  </span>

                  {/* Reset Price Button */}
                  <div
                    className={`overflow-hidden transition-all duration-300 ${minPrice || maxPrice ? "w-8 opacity-100 ml-1" : "w-0 opacity-0"}`}
                  >
                    <button
                      onClick={() => {
                        setMinPrice("");
                        setMaxPrice("");
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-line bg-paper text-ink-soft transition-colors hover:border-ink-soft/40 hover:text-ink"
                      aria-label="إعادة تعيين السعر"
                      title="إعادة تعيين السعر"
                    >
                      <RotateCcw size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </div>
            </div>



            {/* Closed Branch Notice */}
            {branch.isActive === false && (
              <div className="mb-6 rounded-[4px] border border-warning/40 bg-warning/10 px-4 py-3 text-center text-[13px] font-semibold text-ink print:hidden">
                هذا الفرع مغلق حالياً. يمكنك تصفح المنيو، لكن الطلب غير متاح الآن.
              </div>
            )}

            {filteredMenusWithProducts.length > 0 && (
              <div className="tnum mb-3 text-center text-[13px] font-medium text-ink-soft print:hidden">
                {totalFilteredProducts} صنف
              </div>
            )}

            {/* Menu Items */}
            {filteredMenusWithProducts.length === 0 ? (
              <div className="text-center py-16 print:hidden bg-surface rounded-[10px] border border-line">
                <div className="w-14 h-14 bg-paper border border-line rounded-[10px] flex items-center justify-center mx-auto mb-4 text-ink-soft">
                  <UtensilsCrossed size={24} strokeWidth={1.6} />
                </div>
                <h3 className="font-display text-lg text-ink mb-1">
                  {searchQuery || minPrice || maxPrice
                    ? "لا توجد نتائج مطابقة للفلتر الحالي"
                    : "القائمة فارغة"}
                </h3>
                <p className="text-ink-soft">
                  {searchQuery || minPrice || maxPrice
                    ? "جرب البحث بكلمات مختلفة أو أوسع نطاق السعر."
                    : "لا توجد منتجات متاحة في هذا الفرع حالياً، يرجى التحقق لاحقاً."}
                </p>
              </div>
            ) : (
              <div className="space-y-16">
                {filteredMenusWithProducts.map((menu, menuIndex) => (
                  <div
                    key={menu._id}
                    className={`menu-section ${menuIndex > 0 ? "page-break-before-category" : ""}`}
                  >
                    <div className="flex flex-wrap items-baseline gap-2 mb-4 pb-2 border-b border-line print:mb-4 print:border-stone-300">
                      <h2
                        dir="auto"
                        className="text-right font-display font-medium text-xl sm:text-2xl text-ink leading-tight print:text-xl print:text-black"
                      >
                        {menu.name}
                      </h2>
                      {menu.description && (
                        <p
                          dir="auto"
                          className="text-ink-soft font-medium text-sm md:text-base pt-1"
                        >
                          ({menu.description})
                        </p>
                      )}
                      <span className="tnum text-[12px] font-semibold text-ink-soft bg-paper border border-line rounded-[4px] px-2 py-0.5 print:hidden">
                        {menu.products.length} صنف
                      </span>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-8 print:flex print:flex-col print:gap-y-6">
                      {menu.products.map(
                        (product: Product & { isAvailable?: boolean }) => (
                          <div
                            key={product._id}
                            onClick={() =>
                              product.isAvailable && setSelectedProduct(product)
                            }
                          >
                            <div
                              className={`group relative print:break-inside-avoid print:page-break-inside-avoid print:mb-4 ${!product.isAvailable ? "opacity-60" : "cursor-pointer"}`}
                            >
                              {/* Screen Layout */}
                              <div
                                className={`flex items-start gap-3 py-4 border-b border-line print:hidden ${product.isAvailable ? "hover:bg-paper/70 transition-colors duration-150" : ""}`}
                              >
                                {product.image?.url && (
                                  <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-[10px] overflow-hidden shrink-0 bg-paper border border-line relative">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={product.image.url}
                                      alt={product.name}
                                      className={`w-full h-full object-cover transition-transform duration-700 ${product.isAvailable ? "group-hover:scale-110" : ""}`}
                                    />
                                    {!product.isAvailable && (
                                      <div className="absolute inset-0 bg-paper/75 flex items-center justify-center">
                                        <span className="bg-ink/90 text-surface text-[10px] font-semibold px-1.5 py-0.5 rounded-[4px]">
                                          غير متاح
                                        </span>
                                      </div>
                                    )}
                                    {product.isAvailable && product.activePromotion && (
                                      <div className="absolute top-1.5 right-1.5 text-surface text-[10px] font-semibold px-1.5 py-0.5 rounded-[4px] z-10" style={{ backgroundColor: 'var(--theme-color)' }}>
                                        عرض
                                      </div>
                                    )}
                                  </div>
                                )}
                                <div className="flex flex-col flex-1 min-w-0 justify-between py-0.5 relative">
                                  {!product.image?.url &&
                                    !product.isAvailable && (
                                      <span className="absolute top-0 left-0 bg-ink/90 text-surface text-[10px] font-semibold px-1.5 py-0.5 rounded-[4px]">
                                        غير متاح
                                      </span>
                                    )}
                                  <div>
                                    <h3
                                      dir="auto"
                                      className="text-right font-display font-medium text-base sm:text-lg wrap-break-word leading-snug transition-colors group-hover:text-[var(--theme-color)]"
                                      style={{ color: product.isAvailable ? 'var(--color-ink)' : 'var(--color-ink-soft)', textDecoration: product.isAvailable ? 'none' : 'line-through' }}
                                    >
                                      {product.name}
                                    </h3>
                                    <p
                                      dir="auto"
                                      className="text-right text-ink-soft wrap-break-word leading-relaxed text-[13px] mt-1"
                                    >
                                      {product.description}
                                    </p>
                                  </div>

                                  <div className="mt-2 flex items-end gap-2">
                                    <div className="leader" aria-hidden="true" />
                                    <div className="w-24 shrink-0 flex items-baseline justify-start gap-1.5">
                                      {product.originalPrice && product.originalPrice !== (product.finalPrice ?? product.price) && (
                                        <span className="tnum text-ink-soft line-through text-[13px]">
                                          {product.originalPrice}
                                        </span>
                                      )}
                                      <span
                                        data-price
                                        className="font-display text-lg sm:text-xl leading-none"
                                        style={{ color: product.isAvailable ? 'var(--theme-color)' : 'var(--color-ink-soft)' }}
                                      >
                                        {product.finalPrice ?? product.price}
                                      </span>
                                      <span className="text-[12px] font-semibold text-ink-soft">ج.م</span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Print Layout */}
                              <div className="hidden print:block w-full border-b border-stone-200/60 pb-3">
                                <div className="flex items-baseline justify-between w-full">
                                  <h3
                                    dir="auto"
                                    className="font-bold text-lg leading-snug m-0 p-0 text-black"
                                  >
                                    {product.name}
                                  </h3>
                                  <div className="flex-1 border-b-2 border-dotted border-stone-300 mx-3 mb-1.5 opacity-60"></div>
                                  <div className="font-bold text-lg text-black whitespace-nowrap m-0 p-0 flex items-baseline gap-2">
                                    {product.originalPrice && product.originalPrice !== (product.finalPrice ?? product.price) && (
                                      <span className="text-stone-400 line-through text-sm">
                                        {product.originalPrice}
                                      </span>
                                    )}
                                    <div className="flex items-baseline gap-1">
                                      {product.finalPrice ?? product.price}{" "}
                                      <span className="text-xs font-normal">
                                        ج.م
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                {product.description && (
                                  <p
                                    dir="auto"
                                    className="text-stone-600 text-sm mt-1 leading-relaxed w-[85%]"
                                  >
                                    {product.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Floating Download Button (Mobile Friendly) */}
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 md:hidden print:hidden">
          <button
            onClick={handlePrint}
            className="flex h-12 items-center gap-2 rounded-[4px] px-6 text-sm font-semibold text-surface shadow-[0_12px_32px_oklch(0.24_0.02_250/0.18)] transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--theme-color)' }}
          >
            <Download size={18} />
            تنزيل المنيو PDF
          </button>
        </div>

        {/* Product Details Dialog */}
        <Dialog
          open={!!selectedProduct}
          onOpenChange={(open) => !open && setSelectedProduct(null)}
        >
          <DialogContent
            showCloseButton={false}
            className="w-[95vw] max-w-120 p-0 overflow-hidden bg-surface rounded-[10px] border border-line shadow-[0_12px_32px_oklch(0.24_0.02_250/0.12)]"
            dir="rtl"
          >
            <DialogHeader className="p-0 border-b-0 m-0 relative">
              <DialogTitle className="sr-only">
                {selectedProduct?.name}
              </DialogTitle>
              {selectedProduct?.image?.url ? (
                <div className="w-full h-64 sm:h-80 relative bg-paper overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedProduct.image.url}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />
                </div>
              ) : (
                <div className="w-full h-40 bg-paper" />
              )}

              <button
                onClick={() => setSelectedProduct(null)}
                aria-label="إغلاق"
                className="absolute top-3 right-3 z-20 flex h-11 w-11 items-center justify-center rounded-[4px] border border-line bg-surface text-ink transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <X size={20} strokeWidth={1.8} />
              </button>

              {/* Price Badge overlapping the image */}
              <div
                className={`absolute ${selectedProduct?.image?.url ? "bottom-4" : "-bottom-5"} left-4 z-20 bg-surface px-4 py-2 rounded-[4px] border border-line shadow-[0_12px_32px_oklch(0.24_0.02_250/0.12)] flex items-baseline gap-2`}
              >
                {selectedProduct?.originalPrice && selectedProduct.originalPrice !== (selectedProduct.finalPrice ?? selectedProduct.price) && (
                  <span className="tnum text-base font-medium text-ink-soft line-through">
                    {selectedProduct.originalPrice}
                  </span>
                )}
                <div className="flex items-baseline gap-1.5">
                  <span className="tnum font-display text-2xl leading-none" style={{ color: 'var(--theme-color)' }}>
                    {selectedProduct?.finalPrice ?? selectedProduct?.price}
                  </span>
                  <span className="text-sm font-semibold text-ink-soft">ج.م</span>
                </div>
              </div>
            </DialogHeader>

            <div className="p-5 sm:p-7">
              <h2
                dir="auto"
                className="text-right font-display font-medium text-2xl wrap-break-word leading-tight text-ink mb-2"
              >
                {selectedProduct?.name}
              </h2>

              {selectedProduct?.description && (
                <div className="mt-3 md:mt-4 max-h-[25vh] overflow-y-auto pr-2 custom-scrollbar">
                  <p
                    dir="auto"
                    className="text-right text-ink-soft wrap-break-word leading-relaxed text-sm sm:text-base"
                  >
                    {selectedProduct.description}
                  </p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </main>
  );
}
