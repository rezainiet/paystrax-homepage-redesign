import { BRAND } from "@/config/brand";

export function FooterCompanyDetails() {
  const { company } = BRAND;

  return (
    <div className="footer-company-details">
      <p><strong>{company.name}</strong> · Company number {company.number}</p>
      <p>Registered office: {company.address}</p>
      <p>Share capital declared on {company.capitalDate}: <strong>{company.shareCapital}</strong></p>
      <a href={company.registerUrl}>View Companies House record ↗</a>
    </div>
  );
}
