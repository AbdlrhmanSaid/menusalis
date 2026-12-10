import type { Metadata } from "next";
import { Cairo, IBM_Plex_Sans_Arabic } from "next/font/google";
import Providers from "./providers";
import "./globals.css";

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "منيو سَلِس | قوائم الطعام الرقمية",
  description: "تصفح قوائم الطعام والأسعار والعروض لكل مطعم وفرع بسهولة",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body
        className={`${plexArabic.variable} ${cairo.variable} font-sans antialiased bg-paper text-ink min-h-screen flex flex-col overflow-x-hidden selection:bg-accent/15 selection:text-ink`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
