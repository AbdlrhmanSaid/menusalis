"use client";

import { useBranches, useCompany, useActivePromotions } from "@/hooks/usePublicData";
import { motion } from "framer-motion";
import Link from "next/link";
import { MapPin, ArrowRight, ArrowLeft, Tag } from "lucide-react";
import { use } from "react";

export default function BranchesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data: company, isLoading: companyLoading } = useCompany(slug);
  const { data: branches, isLoading: branchesLoading } = useBranches(slug);

  const { data: promotions, isLoading: promosLoading } = useActivePromotions(slug);

  if (companyLoading || branchesLoading || promosLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafaf9]">
        <div className="w-16 h-16 border-4 border-rose-200 border-t-rose-500 rounded-full animate-spin" />
      </div>
    );
  }

  const companyPromotions = promotions || [];

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafaf9]">
        <div className="text-center p-10 bg-white rounded-4xl shadow-xl">
          <h2 className="text-2xl font-bold text-stone-800 mb-4">الشركة غير موجودة</h2>
          <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-rose-50 text-rose-600 font-bold rounded-full hover:bg-rose-100 transition-colors">
            <ArrowRight size={20} /> العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

  const primaryColor = company?.primaryColor || '#FF5A5F';

  return (
    <main 
      className="min-h-screen bg-[#fafaf9] relative overflow-hidden font-sans"
      style={{
        '--brand-primary': primaryColor,
        '--brand-primary-light': `${primaryColor}1a`, // 10% opacity
        '--brand-primary-lighter': `${primaryColor}0d`, // 5% opacity
        '--brand-secondary': company?.secondaryColor || `${primaryColor}33`,
      } as React.CSSProperties}
    >
      {/* Decorative Background or Cover */}
      {company.cover ? (
        <div className="absolute top-0 left-0 w-full h-72 sm:h-96 z-0">
          <div className="absolute inset-0 bg-linear-to-b from-black/60 to-[#fafaf9] z-10" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={typeof company.cover === 'string' ? company.cover : (company.cover?.url || '')} alt="Cover" className="w-full h-full object-cover" />
        </div>
      ) : (
        <div 
          className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full blur-[120px] pointer-events-none animate-pulse" 
          style={{ backgroundColor: 'var(--brand-secondary)' }}
        />
      )}
      
      <div className={`container mx-auto px-4 py-12 relative z-10 max-w-4xl ${company.cover ? 'mt-20 sm:mt-32' : ''}`}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <Link href="/" className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors mb-8 font-semibold bg-white/80 backdrop-blur-md px-5 py-2.5 rounded-full border border-stone-200/50 shadow-sm hover:shadow-md">
            <ArrowRight size={18} />
            العودة للشركات
          </Link>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 bg-white/80 backdrop-blur-2xl p-8 sm:p-10 rounded-[2.5rem] border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden text-center sm:text-right">
            <div 
              className="absolute top-0 left-0 w-48 h-48 opacity-60 rounded-br-[100px] blur-xl" 
              style={{ background: `linear-gradient(to bottom right, var(--brand-primary-light), transparent)` }}
            />
            
            {company.logo && (
              <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-[2.5rem] overflow-hidden shadow-[0_8px_25px_rgb(0,0,0,0.05)] bg-white border-4 border-white shrink-0 relative z-10 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={typeof company.logo === 'string' ? company.logo : (company.logo?.url || '')} alt={company.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="relative z-10 flex-1 flex flex-col justify-center h-full sm:pt-4">
              <h1 dir="auto" className="text-4xl sm:text-5xl font-black text-[#2A2A2A] mb-4 tracking-tight">{company.name}</h1>
              <p dir="auto" className="text-[#5F5F5F] text-lg leading-relaxed max-w-2xl font-medium">{company.description}</p>
            </div>
          </div>
        </motion.div>
        {/* Promotions Section */}
        {companyPromotions.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-12"
          >
            <div className="flex items-center gap-3 mb-6 pr-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--brand-primary-light)', color: 'var(--brand-primary)' }}>
                <Tag size={24} />
              </div>
              <h2 className="text-2xl font-bold text-[#2A2A2A]">عروض {company.name}</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {companyPromotions.map((promo) => (
                <div key={promo._id} className="bg-white/80 backdrop-blur-xl rounded-[2rem] overflow-hidden border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300 group flex flex-col h-full">
                  {promo.banner?.url ? (
                    <div className="w-full h-48 relative overflow-hidden bg-stone-100">
                      <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={promo.banner.url} 
                        alt={promo.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute top-4 right-4 z-20" style={{ backgroundColor: 'var(--brand-primary)' }}>
                        <div className="text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md backdrop-blur-md">
                          {promo.discountType === 'Percentage' && `خصم ${promo.discountValue}%`}
                          {promo.discountType === 'Fixed Amount' && `توفير ${promo.discountValue} ج.م`}
                          {promo.discountType === 'Fixed Price' && `بـ ${promo.discountValue} ج.م`}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-40 flex items-center justify-center relative overflow-hidden" style={{ backgroundColor: 'var(--brand-primary-light)' }}>
                      <Tag size={48} style={{ color: 'var(--brand-primary)' }} className="opacity-20 transform -rotate-12 group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute top-4 right-4 z-20" style={{ backgroundColor: 'var(--brand-primary)' }}>
                        <div className="text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md backdrop-blur-md">
                          {promo.discountType === 'Percentage' && `خصم ${promo.discountValue}%`}
                          {promo.discountType === 'Fixed Amount' && `توفير ${promo.discountValue} ج.م`}
                          {promo.discountType === 'Fixed Price' && `بـ ${promo.discountValue} ج.م`}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="text-xl font-bold text-[#2A2A2A] mb-2">{promo.title}</h3>
                    <p className="text-[#5F5F5F] text-sm font-medium leading-relaxed mb-4">{promo.description || 'استفد من هذا العرض الرائع الآن عند طلبك.'}</p>
                    
                    <div className="mt-auto pt-4 border-t border-stone-100 flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--brand-primary)' }}>
                      <Tag size={16} />
                      <span>يطبق العرض تلقائياً عند الدفع</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <div className="mb-8 pr-4">
          <h2 className="text-2xl font-bold text-[#2A2A2A]">اختر الفرع</h2>
          <p className="text-[#5F5F5F] mt-1 font-medium">حدد الفرع لتصفح قائمة الطعام الخاصة به.</p>
        </div>

        {branches?.length === 0 ? (
          <div className="text-center py-20 bg-white/60 rounded-[2.5rem] border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl">
            <div className="w-24 h-24 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <MapPin size={40} className="text-stone-300" />
            </div>
            <h3 className="text-xl font-bold text-stone-600 mb-2">لا توجد فروع متاحة حالياً</h3>
            <p className="text-stone-400">يرجى المحاولة في وقت لاحق.</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-6"
          >
            {branches?.map((branch, idx) => {
              const isInactive = !branch.isActive;
              const CardContent = (
                <div 
                  className={`group h-full p-6 md:p-8 bg-white/80 backdrop-blur-2xl rounded-[2.5rem] transition-all duration-500 flex items-center justify-between relative overflow-hidden ${isInactive ? 'opacity-70 grayscale-20 border border-white/50' : 'border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-md'}`}
                  style={!isInactive ? { '--hover-border': primaryColor } as React.CSSProperties : {}}
                >
                  <style jsx>{`
                    .group:hover { border-color: ${primaryColor}4D; box-shadow: 0 20px 40px ${primaryColor}14; }
                    .group:hover .icon-wrapper { background-color: ${primaryColor}; color: white; box-shadow: 0 0 20px ${primaryColor}66; }
                    .group:hover .title-text { color: ${primaryColor}; }
                    .group:hover .arrow-wrapper { background-color: ${primaryColor}; color: white; }
                  `}</style>
                  
                  {/* Hover Overlay */}
                  {!isInactive && <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" 
                    style={{ background: `linear-gradient(to left, var(--brand-primary-lighter), transparent)` }}
                  />}

                  {isInactive && (
                    <div className="absolute top-4 left-4 bg-stone-100/80 backdrop-blur-md text-stone-500 px-3 py-1 text-xs font-bold rounded-full border border-stone-200 shadow-sm z-20">
                      مغلق / لا يعمل
                    </div>
                  )}
                  <div className="flex items-center gap-5 relative z-10">
                    <div className={`icon-wrapper w-14 h-14 rounded-[1.2rem] flex items-center justify-center transition-all duration-500 shadow-sm ${isInactive ? 'bg-stone-100 text-stone-400 shadow-none' : 'bg-white text-stone-400'}`}>
                      <MapPin size={26} strokeWidth={isInactive ? 2 : 2.5} />
                    </div>
                    <div>
                      <h3 dir="auto" className={`title-text text-xl font-bold transition-colors wrap-break-word ${isInactive ? 'text-stone-500' : 'text-[#2A2A2A]'}`}>{branch.name}</h3>
                      {branch.address && (
                        <p dir="auto" className="text-[15px] font-medium text-[#5F5F5F] mt-1.5 wrap-break-word">{branch.address}</p>
                      )}
                    </div>
                  </div>
                  <div className={`arrow-wrapper w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 relative z-10 ${isInactive ? 'text-stone-300' : 'bg-white shadow-[0_4px_15px_rgb(0,0,0,0.04)] text-stone-300 transform group-hover:-translate-x-1'}`}>
                    <ArrowLeft size={22} strokeWidth={2} />
                  </div>
                </div>
              );

              return (
                <motion.div
                  key={branch._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1, duration: 0.4 }}
                  whileHover={isInactive ? {} : { y: -5, scale: 1.02 }}
                  whileTap={isInactive ? {} : { scale: 0.98 }}
                  className={isInactive ? "cursor-not-allowed" : ""}
                >
                  {isInactive ? (
                    <div className="block h-full">{CardContent}</div>
                  ) : (
                    <Link href={`/companies/${slug}/${branch._id}`} className="block h-full">
                      {CardContent}
                    </Link>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </main>
  );
}
