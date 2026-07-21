"use client";

import { useCompanies } from "@/hooks/usePublicData";
import { motion } from "framer-motion";
import Link from "next/link";
import { UtensilsCrossed, Globe, Tag, ArrowRight } from "lucide-react";
import Image from "next/image";
export default function Home() {
  const { data: companies, isLoading: companiesLoading } = useCompanies();
  
  const isLoading = companiesLoading;

  return (
    <main className="min-h-screen bg-[#fafaf9] relative overflow-hidden font-sans">
      {/* Premium Decorative Background Elements */}
      <div className="absolute top-[-15%] right-[-5%] w-[50%] h-[50%] bg-linear-to-br from-rose-100/60 to-orange-100/60 rounded-full blur-[120px] pointer-events-none animate-blob" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-linear-to-tr from-amber-100/60 to-rose-50/60 rounded-full blur-[100px] pointer-events-none animate-blob animation-delay-2000" />

      <div className="container mx-auto px-4 py-20 relative z-10 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-20 space-y-6 flex flex-col items-center"
        >
          <div className="w-20 h-20 bg-white shadow-xl shadow-rose-100/50 rounded-2xl flex items-center justify-center text-rose-500 mb-2 transform rotate-3">
            <UtensilsCrossed
              size={40}
              strokeWidth={1.5}
              className="-rotate-3"
            />
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-stone-900 tracking-tight leading-tight">
            تذوق الفخامة مع <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-rose-500 to-orange-500">
              منيو سَلِس
            </span>
          </h1>
          <p className="text-lg md:text-xl text-stone-500 max-w-2xl mx-auto font-medium leading-relaxed">
            الوجهة الأولى لاكتشاف قوائم الطعام من أرقى المطاعم والشركات. تصفح
            المنيو الخاص بكل فرع بسلاسة وأناقة لا مثيل لها.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-40 bg-white/60 rounded-4xl animate-pulse shadow-sm"
              />
            ))}
          </div>
        ) : (
          <>

            <div className="flex items-center justify-between mb-8 px-2">
              <h2 className="text-2xl md:text-3xl font-black text-stone-800 flex items-center gap-2">
                <UtensilsCrossed className="text-orange-500" size={28} />
                تصفح المطاعم
              </h2>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ staggerChildren: 0.15, delayChildren: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-8"
            >
            {companies?.map((company, idx) => (
              <motion.div
                key={company._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  href={`/companies/${company.slug}`}
                  className="block h-full"
                >
                  <div className="group bg-white/60 backdrop-blur-2xl rounded-[2.5rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(255,90,95,0.08)] border border-white/80 transition-all duration-500 relative overflow-hidden flex items-center gap-5">
                    {/* Hover Gradient Overlay */}
                    <div className="absolute inset-0 bg-linear-to-l from-[#FF5A5F]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    {/* Logo Area */}
                    <div className="w-24 h-24 rounded-[1.8rem] bg-white border border-stone-100/50 shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 transition-transform duration-500 relative z-10">
                      {company.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={typeof company.logo === 'string' ? company.logo : (company.logo?.url || '')}
                          alt={company.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <UtensilsCrossed
                          size={32}
                          className="text-[#FF5A5F]/40"
                        />
                      )}
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center relative z-10">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h2
                            dir="auto"
                            className="text-2xl font-bold text-[#2A2A2A] mb-1.5 wrap-break-word group-hover:text-[#FF5A5F] transition-colors duration-300"
                          >
                            {company.name}
                          </h2>
                          <p
                            dir="auto"
                            className="text-[#5F5F5F] text-[15px] wrap-break-word leading-relaxed font-medium"
                          >
                            {company.description ||
                              "استكشف قائمة الطعام المميزة والشهية لدينا الآن."}
                          </p>
                        </div>

                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-[0_4px_15px_rgb(0,0,0,0.04)] text-stone-300 group-hover:bg-[#FF5A5F] group-hover:text-white transition-all duration-500 shrink-0 group-hover:-translate-x-1">
                          <Globe size={22} strokeWidth={2} />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
          </>
        )}
      </div>
    </main>
  );
}
