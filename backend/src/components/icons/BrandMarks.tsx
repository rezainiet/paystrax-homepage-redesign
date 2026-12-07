import React from "react";

export { PaystraxBrandMark as PaystraxMark } from "@/components/marketing/BrandSignature";

export function PaymentMethodLogo({ id, className = "h-7 w-11" }: { id: string; className?: string }) {
  switch (id) {
    case "cards":
      return (
        <div className="inline-flex items-center gap-1.5" aria-hidden="true">
          <svg viewBox="0 0 40 26" className="h-6 w-9 rounded border border-[#E4E2DC] bg-white">
            <text x="20" y="16.5" textAnchor="middle" fill="#1A1F71" fontSize="9.5" fontWeight="800" fontFamily="sans-serif" letterSpacing="-0.5">
              VISA
            </text>
          </svg>
          <svg viewBox="0 0 40 26" className="h-6 w-9 rounded border border-[#E4E2DC] bg-white">
            <circle cx="16" cy="13" r="6.5" fill="#EB001B" fillOpacity="0.9" />
            <circle cx="24" cy="13" r="6.5" fill="#F79E1B" fillOpacity="0.88" />
          </svg>
          <svg viewBox="0 0 40 26" className="h-6 w-9 rounded border border-[#E4E2DC] bg-[#2E77BC]">
            <text x="20" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="800" fontFamily="sans-serif">
              AMEX
            </text>
          </svg>
        </div>
      );
    case "apple-pay":
      return (
        <svg viewBox="0 0 54 28" className={className} aria-hidden="true">
          <rect x="0.5" y="0.5" width="53" height="27" rx="5" fill="#111315" stroke="#111315" />
          <text x="27" y="17.5" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="600" fontFamily="sans-serif">
            Pay
          </text>
        </svg>
      );
    case "google-pay":
      return (
        <svg viewBox="0 0 58 28" className={className} aria-hidden="true">
          <rect x="0.5" y="0.5" width="57" height="27" rx="5" fill="#FFFFFF" stroke="#E4E2DC" />
          <text x="15" y="17.5" textAnchor="middle" fill="#0F4C5C" fontSize="11" fontWeight="800" fontFamily="sans-serif">
            G
          </text>
          <text x="36" y="17.5" textAnchor="middle" fill="#474C52" fontSize="10.5" fontWeight="600" fontFamily="sans-serif">
            Pay
          </text>
        </svg>
      );
    default: {
      const palette: Record<string, { bg: string; fg: string; label: string }> = {
        ideal: { bg: "#CC0066", fg: "#FFFFFF", label: "iDEAL" },
        bancontact: { bg: "#005498", fg: "#FFFFFF", label: "BC" },
        blik: { bg: "#111315", fg: "#FFFFFF", label: "BLIK" },
        p24: { bg: "#B91C1C", fg: "#FFFFFF", label: "P24" },
        eps: { bg: "#991B1B", fg: "#FFFFFF", label: "eps" },
        twint: { bg: "#111315", fg: "#FFFFFF", label: "TWINT" },
        sepa: { bg: "#0F4C5C", fg: "#FFFFFF", label: "SEPA" },
        klarna: { bg: "#111315", fg: "#FBCFE8", label: "Klarna" },
        giropay: { bg: "#003399", fg: "#FFFFFF", label: "giro" },
        multibanco: { bg: "#1E3A5F", fg: "#FFFFFF", label: "MB" },
        satispay: { bg: "#D63638", fg: "#FFFFFF", label: "Satis" },
        mbway: { bg: "#B91C1C", fg: "#FFFFFF", label: "MBW" },
        sofort: { bg: "#2B2E34", fg: "#F59E0B", label: "Sofort" },
      };
      const cfg = palette[id] || { bg: "#F2F0EB", fg: "#111315", label: id.slice(0, 4).toUpperCase() };
      return (
        <svg viewBox="0 0 56 28" className={className} aria-hidden="true">
          <rect x="0.5" y="0.5" width="55" height="27" rx="5" fill={cfg.bg} />
          <text x="28" y="17.5" textAnchor="middle" fill={cfg.fg} fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
            {cfg.label}
          </text>
        </svg>
      );
    }
  }
}

export function PartnerLogo({ id, className = "h-9 w-9" }: { id: string; className?: string }) {
  const map: Record<string, { bg: string; fg: string; text: string }> = {
    shopify: { bg: "#1F5E3B", fg: "#FFFFFF", text: "Sh" },
    woocommerce: { bg: "#5B3B8C", fg: "#FFFFFF", text: "Woo" },
    prestashop: { bg: "#A61B4D", fg: "#FFFFFF", text: "PS" },
    magento: { bg: "#C2410C", fg: "#FFFFFF", text: "Mg" },
    wix: { bg: "#111315", fg: "#FFFFFF", text: "Wix" },
    bigcommerce: { bg: "#1E293B", fg: "#FFFFFF", text: "BC" },
    squarespace: { bg: "#27272A", fg: "#FFFFFF", text: "Sq" },
    zapier: { bg: "#C2410C", fg: "#FFFFFF", text: "Zap" },
  };
  const cfg = map[id] || { bg: "#0F4C5C", fg: "#FFFFFF", text: id.slice(0, 2).toUpperCase() };
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="7" fill={cfg.bg} />
      <text x="18" y="21.5" textAnchor="middle" fill={cfg.fg} fontSize="11.5" fontWeight="700" fontFamily="sans-serif">
        {cfg.text}
      </text>
    </svg>
  );
}

export function DeterministicQrSvg({ code }: { code: string }) {
  // Clean crisp 15x15 deterministic matrix SVG for referral QR
  const size = 15;
  const cells: Array<{ x: number; y: number }> = [];
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const isFinder = (x: number, y: number) => {
    const inCorner = (cx: number, cy: number) =>
      x >= cx && x < cx + 5 && y >= cy && y < cy + 5;
    return inCorner(0, 0) || inCorner(size - 5, 0) || inCorner(0, size - 5);
  };
  const isFinderFilled = (x: number, y: number) => {
    const check = (cx: number, cy: number) => {
      const rx = x - cx;
      const ry = y - cy;
      if (rx < 0 || ry < 0 || rx >= 5 || ry >= 5) return false;
      return rx === 0 || ry === 0 || rx === 4 || ry === 4 || (rx === 2 && ry === 2);
    };
    return check(0, 0) || check(size - 5, 0) || check(0, size - 5);
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (isFinder(x, y)) {
        if (isFinderFilled(x, y)) cells.push({ x, y });
      } else {
        const bit = ((hash >>> ((x * 7 + y * 13) % 24)) ^ (x * 3 + y * 5)) & 1;
        if (bit === 1) cells.push({ x, y });
      }
    }
  }

  return (
    <svg viewBox={`0 0 ${size + 2} ${size + 2}`} className="h-32 w-32 rounded-md border border-[#E4E2DC] bg-white p-1.5" role="img" aria-label={`Referral QR code for ${code}`}>
      <rect width={size + 2} height={size + 2} fill="#FFFFFF" />
      {cells.map((c, idx) => (
        <rect key={idx} x={c.x + 1} y={c.y + 1} width="0.92" height="0.92" rx="0.12" fill="#111315" />
      ))}
    </svg>
  );
}
