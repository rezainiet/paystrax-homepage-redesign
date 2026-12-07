import { ImageResponse } from "next/og";
import { getPublishedBrand } from "@/lib/admin/store";
import {
  PAYSTRAX_CHECK_PATH,
  PAYSTRAX_MARK_VIEWBOX,
  PAYSTRAX_P_PATH,
} from "@/components/marketing/BrandSignature";

export const dynamic = "force-dynamic";

export function GET() {
  const b = getPublishedBrand();
  const lines = (b.heroTitle || "High-risk business.\nLess payment friction.")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const firstLine = lines[0] || b.name;
  const secondLine = lines.slice(1).join(" ");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: b.background,
          color: b.text,
          padding: "64px 72px",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          position: "relative",
        }}
      >
        {/* Top subtle accent hairline */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            display: "flex",
            background: b.primary,
          }}
        >
          <div style={{ width: 220, height: 8, background: b.accent }} />
          <div style={{ width: 160, height: 8, background: b.secondary }} />
        </div>

        {/* Header row: Master PayStrax mark + wordmark + pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="48" height="48" viewBox={PAYSTRAX_MARK_VIEWBOX} fill="none">
              <rect x="1" y="1" width="30" height="30" rx="7.5" fill={b.primary} />
              <path
                d={PAYSTRAX_P_PATH}
                fill="none"
                stroke="#F5F3EE"
                strokeWidth="3.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={PAYSTRAX_CHECK_PATH}
                fill="none"
                stroke="#EC8760"
                strokeWidth="2.95"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div
              style={{
                display: "flex",
                fontSize: 34,
                fontWeight: 700,
                letterSpacing: -1.1,
                color: b.text,
              }}
            >
              {b.name}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 16px",
              borderRadius: 999,
              border: `1.5px solid ${b.border}`,
              background: b.surface,
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: 1.2,
              textTransform: "uppercase",
              color: "#4B4943",
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                background: b.accent,
              }}
            />
            <span>{b.tagline}</span>
          </div>
        </div>

        {/* Main Safe-Area Composition */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 44,
            width: "100%",
          }}
        >
          {/* Left editorial headline */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              maxWidth: 640,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: 64,
                fontWeight: 800,
                lineHeight: 1.03,
                letterSpacing: -2.4,
                color: b.text,
              }}
            >
              <span>{firstLine}</span>
              {secondLine ? (
                <span style={{ color: b.secondary }}>{secondLine}</span>
              ) : null}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 22,
                fontSize: 22,
                lineHeight: 1.45,
                color: "#4A4842",
                maxWidth: 590,
              }}
            >
              Underwriting-led merchant review, structured routing, and verified portal onboarding.
            </div>
          </div>

          {/* Right architectural payment flow plate */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 372,
              background: b.surface,
              border: `1.5px solid ${b.border}`,
              borderRadius: 16,
              padding: "24px 26px",
              gap: 14,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: 1.5,
                textTransform: "uppercase",
                color: "#5D5A54",
              }}
            >
              Payment flow overview
            </div>

            {[
              { num: "01", label: "Checkout", dot: b.primary },
              { num: "02", label: "Routing", dot: b.accent },
              { num: "03", label: "Payment confirmed", dot: b.secondary },
            ].map((step) => (
              <div
                key={step.num}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  borderRadius: 10,
                  background: b.background,
                  border: `1px solid ${b.border}`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#6A6760",
                    }}
                  >
                    {step.num}
                  </span>
                  <span
                    style={{
                      fontSize: 20,
                      fontWeight: 700,
                      color: b.text,
                    }}
                  >
                    {step.label}
                  </span>
                </div>
                <div
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 999,
                    background: step.dot,
                  }}
                />
              </div>
            ))}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                borderTop: `1.5px dashed ${b.border}`,
                paddingTop: 12,
                marginTop: 2,
                fontSize: 14,
                lineHeight: 1.4,
                color: "#4B4943",
              }}
            >
              <span style={{ fontWeight: 700, color: b.secondary }}>
                Settlement is separate
              </span>
              <span>Follows under the merchant’s agreed terms.</span>
            </div>
          </div>
        </div>

        {/* Footer strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: `1.5px solid ${b.border}`,
            paddingTop: 18,
            fontSize: 18,
            color: "#56534C",
            width: "100%",
          }}
        >
          <span>Cards · Digital wallets · Bank transfers · Local methods</span>
          <span style={{ fontWeight: 700, color: b.text }}>
            Eligibility subject to underwriting
          </span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
