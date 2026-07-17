import type { Metadata } from "next";
import { El_Messiri } from "next/font/google";
import Providers from "./providers";
import "./globals.css";

const elMessiri = El_Messiri({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-el-messiri",
});

export const metadata: Metadata = {
  title: "منيو سَلِس",
  description: "المنيو الرقمي لشركات منيو سَلِس",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body
        className={`${elMessiri.variable} font-sans antialiased text-[#2A2A2A] min-h-screen flex flex-col relative overflow-x-hidden`}
      >
        {/* Premium Background */}
        <div className="fixed inset-0 z-[-2] bg-gradient-to-br from-[#FCFBF8] to-[#FFF9F0]" />

        {/* Organic Light/Shadow Blobs */}
        <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none opacity-70">
          <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#FFF0E0] blur-[120px] mix-blend-multiply" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-[#FFF5E5] blur-[140px] mix-blend-multiply" />
          <div className="absolute top-[30%] left-[70%] w-[40vw] h-[40vw] rounded-full bg-[#FFE5D9] blur-[100px] opacity-60" />
        </div>

        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
