import type { CSSProperties } from "react";
import type { Promotion } from "@/types/promotion";

export type MediaValue = { url?: string } | string | null | undefined;

/** Extract a safe URL string from a company/product/promotion media field. */
export function getMediaUrl(media: MediaValue): string {
  if (!media) return "";
  if (typeof media === "string") return media;
  return media.url ?? "";
}

/** Format a promotion discount label concisely in Arabic. */
export function formatDiscountLabel(promo: Pick<Promotion, "discountType" | "discountValue">): string {
  if (promo.discountType === "Percentage") return `خصم ${promo.discountValue}%`;
  if (promo.discountType === "Fixed Amount") return `توفير ${promo.discountValue} ج.م`;
  return `بسعر ${promo.discountValue} ج.م`;
}

/** Compute high-contrast foreground text color (#ffffff or #1f2421) for a hex background. */
export function getContrastForeground(hexColor?: string): string {
  if (!hexColor) return "#ffffff";
  const cleaned = hexColor.replace("#", "").trim();
  const normalized =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : cleaned;

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return "#ffffff";

  const r = parseInt(normalized.slice(0, 2), 16) / 255;
  const g = parseInt(normalized.slice(2, 4), 16) / 255;
  const b = parseInt(normalized.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.45 ? "#1f2421" : "#ffffff";
}

/** Build CSS custom properties for a restaurant's brand color. */
export function getBrandStyle(primaryColor?: string): CSSProperties | undefined {
  if (!primaryColor) return undefined;
  return {
    "--brand-primary": primaryColor,
    "--brand-primary-soft": `${primaryColor}18`,
    "--brand-on-primary": getContrastForeground(primaryColor),
    "--theme-color": primaryColor,
  } as CSSProperties;
}

/** Format Arabic count cleanly (singular, dual, plural). */
export function formatArabicCount(count: number, singular: string, dual: string, plural: string): string {
  if (count === 1) return `${singular} واحد`;
  if (count === 2) return dual;
  if (count >= 3 && count <= 10) return `${count} ${plural}`;
  return `${count} ${singular}`;
}
