import type { BrandConfig } from "@/lib/brand";

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Renders an email-client-safe PayStrax brand lockup (table-based, zero SVG
 * dependency so Gmail/Outlook/Apple Mail render cleanly AND remain unmistakable
 * when external images are blocked). Respects custom uploaded emailLogo assets
 * with styled alt-text fallback and visible brand recognition.
 */
export function renderEmailBrandIdentityHtml(params: {
  brand: BrandConfig;
  logoSrc?: string;
  align?: "left" | "center";
}): string {
  const { brand, logoSrc = "", align = "left" } = params;
  const brandName = escapeHtml(brand.name || "PayStrax");
  const initial = escapeHtml((brand.name || "P").trim().charAt(0).toUpperCase() || "P");

  if (logoSrc) {
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="${align}" style="border-collapse:collapse;">
      <tr>
        <td style="vertical-align:middle;">
          <img src="${escapeHtml(logoSrc)}" alt="${brandName}" height="30" style="display:inline-block;height:30px;width:auto;max-width:180px;border:0;vertical-align:middle;color:${brand.background};font-size:18px;font-weight:700;letter-spacing:-0.02em;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;" />
        </td>
        <td style="vertical-align:middle;padding-left:10px;font-size:17px;font-weight:700;letter-spacing:-0.025em;color:${brand.background};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
          ${brandName}
        </td>
      </tr>
    </table>`;
  }

  // Built-in email-safe geometric emblem: warm badge with bold P + terracotta confirmation corner accent
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="${align}" style="border-collapse:collapse;">
    <tr>
      <td style="vertical-align:middle;padding-right:10px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;width:30px;height:30px;background-color:#1E1D1B;border:1px solid #4A4843;border-radius:7px;">
          <tr>
            <td align="center" valign="middle" style="width:30px;height:24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;font-weight:800;line-height:22px;color:#F5F3EE;padding:2px 0 0 0;">
              ${initial}
            </td>
          </tr>
          <tr>
            <td align="right" style="height:4px;line-height:4px;font-size:1px;padding:0 5px 3px 12px;">
              <div style="height:3px;width:12px;background-color:#EC8760;border-radius:2px;font-size:1px;line-height:3px;">&nbsp;</div>
            </td>
          </tr>
        </table>
      </td>
      <td style="vertical-align:middle;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:19px;font-weight:700;letter-spacing:-0.03em;color:${brand.background};line-height:1.1;">
        ${brandName}
      </td>
    </tr>
  </table>`;
}
