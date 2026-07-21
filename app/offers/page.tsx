"use client";

import { useActivePromotions } from "@/hooks/usePromotions";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Tag, Clock } from "lucide-react";
import Image from "next/image";

export default function OffersPage() {
  const { data: promotions, isLoading } = useActivePromotions();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafaf9]">
        <div className="w-16 h-16 border-4 border-rose-200 border-t-rose-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafaf9] relative overflow-hidden font-sans">
      <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-rose-100/50 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      
      <div className="container mx-auto px-4 py-12 relative z-10 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <Link href="/" className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors mb-8 font-semibold bg-white/80 backdrop-blur-md px-5 py-2.5 rounded-full border border-stone-200/50 shadow-sm hover:shadow-md">
            <ArrowRight size={18} /> العودة للرئيسية
          </Link>
          <div className="text-center sm:text-right">
            <h1 className="text-4xl md:text-5xl font-black text-[#2A2A2A] mb-4">العروض الحالية</h1>
            <p className="text-[#5F5F5F] text-lg max-w-2xl font-medium">اكتشف أحدث العروض والخصومات المتاحة واستمتع بوجباتك المفضلة بأسعار مميزة.</p>
          </div>
        </motion.div>

        {!promotions || promotions.length === 0 ? (
          <div className="text-center py-20 bg-white/60 rounded-[2.5rem] border border-white/80 shadow-sm backdrop-blur-2xl">
            <div className="w-24 h-24 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Tag size={40} className="text-stone-300" />
            </div>
            <h3 className="text-xl font-bold text-stone-600 mb-2">لا توجد عروض حالياً</h3>
            <p className="text-stone-400">ترقب عروضنا القادمة قريباً!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {promotions.map((promo, idx) => (
              <motion.div
                key={promo._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-stone-100 flex flex-col"
              >
                <div className="relative h-48 sm:h-56 w-full bg-stone-100 overflow-hidden">
                  {promo.banner?.url ? (
                    <Image
                      src={promo.banner.url}
                      alt={promo.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-linear-to-br from-rose-50 to-orange-50 flex items-center justify-center">
                      <Tag size={48} className="text-rose-200" />
                    </div>
                  )}
                  <div className="absolute top-4 left-4 bg-rose-500 text-white text-sm font-bold px-3 py-1.5 rounded-full shadow-md z-10">
                    {promo.discountType === 'Percentage' && `خصم ${promo.discountValue}%`}
                    {promo.discountType === 'Fixed Amount' && `توفير ${promo.discountValue} ج.م`}
                    {promo.discountType === 'Fixed Price' && `بسعر ${promo.discountValue} ج.م فقط`}
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-xl font-black text-stone-800 mb-2">{promo.title}</h3>
                  <p className="text-stone-500 text-sm font-medium mb-4 flex-1">{promo.description}</p>
                  
                  <div className="flex items-center gap-2 text-stone-400 text-xs font-semibold mb-5 bg-stone-50 w-fit px-3 py-1.5 rounded-lg border border-stone-100">
                    <Clock size={14} />
                    ينتهي في: {new Date(promo.endDate).toLocaleDateString('ar-EG')}
                  </div>
                  
                  <Link 
                    href={promo.targetType === 'Company' ? `/companies/${promo.target.slug || promo.target._id}` : '/'}
                    className="w-full bg-rose-50 text-rose-600 font-bold text-center py-3 rounded-xl hover:bg-rose-500 hover:text-white transition-colors block"
                  >
                    عرض التفاصيل
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
