"use client";

import {
  useBranch,
  useCompany,
  useMenus,
  useAllMenusProducts,
} from "@/hooks/usePublicData";
import { motion } from "framer-motion";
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fafaf9]">
        <div className="w-16 h-16 border-4 border-rose-200 border-t-rose-500 rounded-full animate-spin mb-6" />
        <p className="text-stone-500 font-bold text-lg animate-pulse">
          جاري تحضير قائمة الطعام...
        </p>
      </div>
    );
  }

  if (!company || !branch) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafaf9]">
        <div className="text-center p-10 bg-white rounded-4xl shadow-xl">
          <h2 className="text-2xl font-bold text-stone-800 mb-4">
            عذراً، الصفحة المطلوبة غير موجودة
          </h2>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-rose-50 text-rose-600 font-bold rounded-full hover:bg-rose-100 transition-colors"
          >
            <ArrowRight size={20} /> العودة للرئيسية
          </Link>
        </div>
      </div>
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
    <main className="min-h-screen bg-[#fafaf9] relative pb-24 font-sans selection:bg-rose-200 selection:text-rose-900">
      <div ref={contentRef} className="print:bg-white print:m-0 print:p-0">
        {/* Decorative Background for screen only */}
        <div className="print:hidden absolute top-0 left-0 w-full h-[50vh] bg-linear-to-b from-stone-200/40 to-transparent pointer-events-none" />

        {/* Header Area */}
        <div 
          className="h-[28vh] md:h-[35vh] w-full relative overflow-hidden print:hidden flex items-center justify-center bg-stone-100"
          style={company?.primaryColor ? { '--theme-color': company.primaryColor } as React.CSSProperties : { '--theme-color': '#FF5A5F' } as React.CSSProperties}
        >
          <div className="absolute inset-0 bg-linear-to-b from-[#2A2A2A]/20 via-transparent to-[#2A2A2A]/40 z-10 print:hidden" />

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
          <div className="absolute top-6 right-6 z-20 flex gap-3 print:hidden">
            <Link
              href={`/companies/${slug}`}
              className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-xl border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-[#2A2A2A] transition-all shadow-lg hover:scale-105"
            >
              <ArrowRight size={22} strokeWidth={2.5} />
            </Link>
          </div>

          <div className="absolute top-6 left-6 z-20 flex gap-3 print:hidden">
            <button
              onClick={handleShare}
              className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-xl border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-[#2A2A2A] transition-all shadow-lg hover:scale-105"
            >
              <Share2 size={20} strokeWidth={2.5} />
            </button>
            <button
              onClick={handlePrint}
              className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-xl border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-[#2A2A2A] transition-all shadow-lg hover:scale-105"
            >
              <Download size={20} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        <div className="container mx-auto px-4 relative z-20 -mt-20 max-w-5xl print:mt-0 print:p-0">
          <div className="bg-white/60 backdrop-blur-3xl rounded-[3rem] shadow-[0_10px_40px_rgb(0,0,0,0.04)] border border-white/80 p-6 md:p-12 min-h-[60vh] print:shadow-none print:bg-white print:border-none print:min-h-0 print:p-0">
            {/* Restaurant Profile */}
            <div className="flex flex-col items-center text-center mb-14 pb-10 border-b border-[#2A2A2A]/5 print:border-solid print:pb-6 print:mb-8">
              {company.logo && (
                <div className="w-32 h-32 md:w-44 md:h-44 rounded-[2.5rem] overflow-hidden shadow-[0_15px_35px_rgb(0,0,0,0.06)] border-[6px] border-white -mt-28 md:-mt-36 mb-6 bg-white shrink-0 print:mt-0 print:border-2 print:border-stone-200 print:shadow-none">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={typeof company.logo === 'string' ? company.logo : (company.logo?.url || '')}
                    alt={company.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <h1 className="text-4xl md:text-5xl font-black text-[#2A2A2A] tracking-tight mb-3">
                {company.name}
              </h1>
              <p className="text-[#5F5F5F] font-medium max-w-lg mx-auto leading-relaxed text-base md:text-lg">
                {company.description}
              </p>

              <div className="inline-flex items-center gap-2.5 mt-6 bg-white border border-[var(--theme-color, #FF5A5F)]/10 px-6 py-3 rounded-full text-sm md:text-base font-bold text-[#5F5F5F] shadow-sm print:bg-transparent print:p-0 print:border-none print:shadow-none">
                <MapPin size={20} style={{ color: 'var(--theme-color, #FF5A5F)' }} />
                {branch.name} {branch.address ? `- ${branch.address}` : ""}
              </div>
            </div>

            {/* Print Watermark */}
            <div className="hidden print:block text-center text-stone-400 text-xs mb-8">
              تم إنشاء هذه القائمة بواسطة منصة منيو سَلِس
            </div>

            {/* Search & Filters */}
            <div className="mb-12 max-w-3xl mx-auto print:hidden space-y-4">
              {/* Main Search Input */}
              <div className="relative">
                <div className="absolute inset-y-0 right-5 flex items-center pointer-events-none">
                  <Search size={22} className="text-stone-400" />
                </div>
                <input
                  type="text"
                  placeholder="ابحث عن وجبة، مشروب، أو مكون..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-stone-200 text-[#2A2A2A] rounded-full py-4 pr-14 pl-6 focus:outline-none focus:ring-2 focus:ring-[#FF5A5F]/20 transition-all shadow-sm hover:shadow-md font-medium text-lg"
                />
              </div>

              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                {/* Menu Categories Dropdown */}
                <div className="relative w-full md:w-auto shrink-0 shadow-sm rounded-full">
                  <select
                    value={selectedMenuId}
                    onChange={(e) => setSelectedMenuId(e.target.value)}
                    className="appearance-none w-full bg-white border border-stone-200 text-[#5F5F5F] font-bold rounded-full py-2.5 pr-12 pl-6 hover:border-[#2A2A2A]/30 focus:outline-none focus:ring-2 focus:ring-[var(--theme-color, #FF5A5F)]/20 cursor-pointer transition-colors text-sm"
                  >
                    <option value="all">كل الأقسام</option>
                    {menusWithProducts.map((menu) => (
                      <option key={menu._id} value={menu._id}>
                        {menu.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                    <ChevronDown size={18} className="text-stone-400" />
                  </div>
                </div>

                {/* Price Filter */}
                <div className="flex items-center gap-2 bg-white border border-stone-200 rounded-full p-2 w-full md:w-auto shadow-sm shrink-0">
                  <span className="text-sm font-bold text-stone-500 mr-3">
                    السعر:
                  </span>
                  <input
                    type="number"
                    placeholder="من"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-16 bg-stone-50 rounded-full py-1 text-center focus:outline-none focus:ring-1 focus:ring-[var(--theme-color, #FF5A5F)]/50 font-bold text-[#2A2A2A] text-sm"
                  />
                  <span className="text-stone-300">-</span>
                  <input
                    type="number"
                    placeholder="إلى"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-16 bg-stone-50 rounded-full py-1 text-center focus:outline-none focus:ring-1 focus:ring-[var(--theme-color, #FF5A5F)]/50 font-bold text-[#2A2A2A] text-sm"
                  />
                  <span className="text-xs font-bold text-stone-400 ml-3">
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
                      className="w-8 h-8 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center transition-colors"
                      style={{ 
                        '--hover-bg': company?.primaryColor ? `${company.primaryColor}1A` : '#FF5A5F1A',
                        '--hover-text': company?.primaryColor || '#FF5A5F'
                      } as React.CSSProperties}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = e.currentTarget.style.getPropertyValue('--hover-bg');
                        e.currentTarget.style.color = e.currentTarget.style.getPropertyValue('--hover-text');
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '';
                        e.currentTarget.style.color = '';
                      }}
                      title="إعادة تعيين السعر"
                    >
                      <RotateCcw size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </div>
            </div>



            {/* Menu Items */}
            {filteredMenusWithProducts.length === 0 ? (
              <div className="text-center py-20 print:hidden bg-white/50 rounded-[2.5rem] border border-white/80 shadow-sm">
                <div className="w-24 h-24 bg-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-6 text-stone-300">
                  <UtensilsCrossed size={40} />
                </div>
                <h3 className="text-2xl font-bold text-[#2A2A2A] mb-2">
                  {searchQuery ? "لا توجد نتائج مطابقة لبحثك" : "القائمة فارغة"}
                </h3>
                <p className="text-[#5F5F5F]">
                  {searchQuery
                    ? "جرب البحث بكلمات مختلفة أو تصفح الأقسام الأخرى."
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
                    <div className="flex flex-wrap items-center gap-3 mb-8 print:mb-4 pr-4 border-r-[5px] rounded-sm print:border-stone-800 print:pr-3" style={{ borderColor: 'var(--theme-color, #FF5A5F)' }}>
                      <h2
                        dir="auto"
                        className="text-2xl md:text-3xl font-black text-[#2A2A2A] leading-tight print:text-xl print:text-black"
                      >
                        {menu.name}
                      </h2>
                      {menu.description && (
                        <p
                          dir="auto"
                          className="text-[#5F5F5F] font-semibold text-sm md:text-base pt-1"
                        >
                          ({menu.description})
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-8 print:flex print:flex-col print:gap-y-6">
                      {menu.products.map(
                        (product: Product & { isAvailable?: boolean }, idx) => (
                          <motion.div
                            key={product._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05, duration: 0.4 }}
                            onClick={() =>
                              product.isAvailable && setSelectedProduct(product)
                            }
                          >
                            <div
                              className={`group transition-all duration-500 relative print:break-inside-avoid print:page-break-inside-avoid print:mb-4 ${!product.isAvailable ? "opacity-75 grayscale-20" : "cursor-pointer"}`}
                            >
                              {/* Screen Layout */}
                              <div
                                className={`flex gap-3 md:gap-4 p-2.5 md:p-3 rounded-4xl bg-white/40 border border-white/60 shadow-[0_4px_20px_rgb(0,0,0,0.02)] print:hidden ${product.isAvailable ? "hover:bg-white/80 hover:shadow-[0_15px_40px_rgb(255,90,95,0.08)] hover:border-[#FF5A5F]/20 hover:-translate-y-1 transition-all duration-300" : ""}`}
                              >
                                {product.image?.url && (
                                  <div className="w-20 h-20 md:w-28 md:h-28 rounded-[1.2rem] overflow-hidden shrink-0 bg-stone-50 border border-stone-100/50 shadow-sm relative">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={product.image.url}
                                      alt={product.name}
                                      className={`w-full h-full object-cover transition-transform duration-700 ${product.isAvailable ? "group-hover:scale-110" : ""}`}
                                    />
                                    {!product.isAvailable && (
                                      <div className="absolute inset-0 bg-white/40 flex items-center justify-center backdrop-blur-sm">
                                        <span className="bg-[#2A2A2A]/80 backdrop-blur-md text-white text-[9px] md:text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
                                          غير متاح
                                        </span>
                                      </div>
                                    )}
                                    {product.isAvailable && product.activePromotion && (
                                      <div className="absolute top-2 right-2 bg-rose-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-lg shadow-md z-10 flex items-center gap-1" style={{ backgroundColor: 'var(--theme-color, #f43f5e)' }}>
                                        <span className="animate-pulse">% عرض</span>
                                      </div>
                                    )}
                                  </div>
                                )}
                                <div className="flex flex-col flex-1 min-w-0 justify-between py-0.5 relative">
                                  {!product.image?.url &&
                                    !product.isAvailable && (
                                      <span className="absolute top-0 left-0 bg-[#2A2A2A]/80 backdrop-blur-md text-white text-[9px] md:text-[10px] font-bold px-2 py-1 rounded-full">
                                        غير متاح
                                      </span>
                                    )}
                                  <div>
                                    <h3
                                      dir="auto"
                                      className="font-black text-lg md:text-xl wrap-break-word leading-tight transition-colors"
                                      style={{ color: product.isAvailable ? '#2A2A2A' : '#5F5F5F', textDecoration: product.isAvailable ? 'none' : 'line-through' }}
                                      onMouseEnter={(e) => product.isAvailable && (e.currentTarget.style.color = company?.primaryColor || '#FF5A5F')}
                                      onMouseLeave={(e) => product.isAvailable && (e.currentTarget.style.color = '#2A2A2A')}
                                    >
                                      {product.name}
                                    </h3>
                                    <p
                                      dir="auto"
                                      className="text-[#5F5F5F] font-medium wrap-break-word leading-relaxed text-[13px] md:text-sm mt-1.5"
                                    >
                                      {product.description}
                                    </p>
                                  </div>

                                  <div className="flex items-end justify-between mt-3">
                                    <div className="flex items-baseline gap-2">
                                      {product.originalPrice && product.originalPrice !== (product.finalPrice ?? product.price) && (
                                        <span className="text-stone-400 line-through decoration-rose-300 text-sm md:text-base font-bold">
                                          {product.originalPrice}
                                        </span>
                                      )}
                                      <div
                                        className={`inline-flex items-baseline gap-1 px-3 py-1 rounded-full ${product.isAvailable ? (product.activePromotion ? "bg-rose-50 shadow-sm" : "shadow-sm") : "bg-stone-100 border border-stone-200"}`}
                                        style={product.isAvailable ? {
                                          backgroundColor: product.activePromotion ? (company?.primaryColor ? `${company.primaryColor}1A` : '#fff1f2') : (company?.primaryColor ? `${company.primaryColor}1A` : '#FF5A5F1A'),
                                          borderColor: product.activePromotion ? (company?.primaryColor ? `${company.primaryColor}33` : '#ffe4e6') : (company?.primaryColor ? `${company.primaryColor}33` : '#FF5A5F33'),
                                          borderWidth: '1px',
                                          borderStyle: 'solid'
                                        } : {}}
                                      >
                                        <span
                                          className="font-black text-base md:text-lg"
                                          style={{ color: product.isAvailable ? (product.activePromotion ? '#e11d48' : (company?.primaryColor || '#FF5A5F')) : '#5F5F5F' }}
                                        >
                                          {product.finalPrice ?? product.price}
                                        </span>
                                        <span
                                          className="text-[11px] md:text-xs font-bold"
                                          style={{ color: product.isAvailable ? (company?.primaryColor ? `${company.primaryColor}CC` : '#FF5A5Fcc') : '#a8a29e' }}
                                        >
                                          ج.م
                                        </span>
                                      </div>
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
                          </motion.div>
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
            className="flex items-center gap-3 text-white px-8 py-4 rounded-full shadow-[0_10px_30px_rgb(255,90,95,0.3)] font-bold text-lg active:scale-95 transition-transform"
            style={{ backgroundColor: 'var(--theme-color, #FF5A5F)' }}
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
            className="w-[95vw] max-w-120 p-0 overflow-hidden bg-white/95 backdrop-blur-3xl rounded-[2.5rem] md:rounded-[3rem] border border-white/80 shadow-[0_40px_80px_rgba(0,0,0,0.15)]"
            dir="rtl"
          >
            <DialogHeader className="p-0 border-b-0 m-0 relative">
              <DialogTitle className="sr-only">
                {selectedProduct?.name}
              </DialogTitle>
              {selectedProduct?.image?.url ? (
                <div className="w-full h-70 sm:h-85 md:h-95 relative bg-stone-100/50 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedProduct.image.url}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />
                </div>
              ) : (
                <div className="w-full h-40 md:h-48 bg-linear-to-br from-[#FFF9F0] to-[#FCFBF8]" />
              )}

              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 md:top-6 md:right-6 z-20 w-10 h-10 md:w-12 md:h-12 bg-white/80 hover:bg-white backdrop-blur-xl text-stone-800 hover:text-[#FF5A5F] rounded-full flex items-center justify-center transition-all duration-300 shadow-lg hover:scale-110"
              >
                <X size={22} strokeWidth={2.5} />
              </button>

              {/* Price Badge overlapping the image */}
              <div
                className={`absolute ${selectedProduct?.image?.url ? "bottom-4 md:bottom-6" : "-bottom-6 md:-bottom-8"} left-4 md:left-8 z-20 bg-white/95 backdrop-blur-md px-5 py-2 md:px-6 md:py-3 rounded-full shadow-[0_15px_30px_rgba(0,0,0,0.15)] border border-white/60 flex items-center gap-2 transform hover:scale-105 transition-transform`}
              >
                {selectedProduct?.originalPrice && selectedProduct.originalPrice !== (selectedProduct.finalPrice ?? selectedProduct.price) && (
                  <span className="font-bold text-lg md:text-xl text-stone-400 line-through decoration-rose-300">
                    {selectedProduct.originalPrice}
                  </span>
                )}
                <div className="flex items-baseline gap-1.5">
                  <span className="font-black text-2xl md:text-3xl tracking-tight" style={{ color: 'var(--theme-color, #FF5A5F)' }}>
                    {selectedProduct?.finalPrice ?? selectedProduct?.price}
                  </span>
                  <span className="text-sm font-bold opacity-80" style={{ color: 'var(--theme-color, #FF5A5F)' }}>ج.م</span>
                </div>
              </div>
            </DialogHeader>

            <div className="p-6 md:p-10 pt-6 md:pt-8">
              <div className="w-12 md:w-16 h-1.5 bg-stone-200 rounded-full mb-6 md:mb-8 mx-auto" />
              <h2
                dir="auto"
                className="text-2xl sm:text-3xl md:text-4xl font-black wrap-break-word leading-tight text-[#2A2A2A] mb-3 md:mb-4 tracking-tight"
              >
                {selectedProduct?.name}
              </h2>

              {selectedProduct?.description && (
                <div className="mt-3 md:mt-4 max-h-[25vh] overflow-y-auto pr-2 custom-scrollbar">
                  <p
                    dir="auto"
                    className="text-[#5F5F5F] font-medium wrap-break-word leading-relaxed text-base sm:text-lg md:text-xl"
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
