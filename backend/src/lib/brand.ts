export const DEFAULT_BRAND = {
  name: "PayStrax", legalName: "", tagline: "Specialized payment infrastructure",
  heroTitle: "High-risk business.\nLess payment friction.",
  heroDescription: "Bring your business model, markets and payment requirements to an underwriting review. Explore the acceptance and settlement options that fit your account.",
  primaryCta: "Request a merchant review", secondaryCta: "Speak with a specialist",
  supportPhone: "", contactUrl: "", contactEmail: "", supportEmail: "", footer: "Merchant eligibility and services are subject to underwriting and agreed terms.",
  seoTitle: "PayStrax | Payment infrastructure for eligible high-risk merchants",
  seoDescription: "Explore payment acceptance, merchant review and settlement options for businesses with complex payment requirements.",
  emailFooter: "", primary: "#111110", secondary: "#174C3B", accent: "#B13C20",
  background: "#F5F3EE", surface: "#FFFFFF", text: "#111110", border: "#D3CFC5",
  font: "Editorial", radius: "Soft", buttons: "Solid",
  assets: {primaryLogo:"", secondaryLogo:"", lightLogo:"", darkLogo:"", compactMark:"", favicon:"", ogImage:"", emailLogo:""},
  paymentMethods: ["Cards","Digital wallets","Bank transfers","Local methods"],
  sections: [
    {id:"solutions",title:"Payment requirements by industry",description:"Review the business model, customer markets and documents that shape your application.",visible:true},
    {id:"onboarding",title:"From first conversation to account review",description:"Each step helps establish eligibility and the terms for your business.",visible:true},
    {id:"acceptance",title:"Plan acceptance across markets",description:"Your entity, customer geography and underwriting outcome determine available methods.",visible:true},
    {id:"platform",title:"Merchant workspace",description:"Create an account to open your dashboard. Verify your work email to message operations and manage account security.",visible:true},
    {id:"developers",title:"Integration overview",description:"Review conceptual request and webhook patterns before underwriting approval and provider onboarding.",visible:true},
    {id:"trust",title:"What underwriting reviews",description:"Commercial terms and eligibility depend on your business and the markets you serve.",visible:true},
    {id:"faq",title:"Merchant questions",description:"Answers to common questions before you sign up or apply.",visible:true}
  ],
  faqs: [
    {q:"Does an application guarantee approval?",a:"Every application is reviewed. Eligibility and commercial terms must be confirmed before live processing."},
    {q:"How are fees and settlement schedules determined?",a:"Fees, reserves and settlement timing depend on your business profile and the terms agreed during underwriting."},
    {q:"What can I do in the merchant portal after signing up?",a:"Signup opens your merchant dashboard immediately. Verify your work email with the six-digit code to contact merchant operations, review support history, or change your password. Live payments, settlements, and payouts require underwriting approval and a connected provider."}
  ],
  socialLinks: [] as {label:string;url:string}[], advisorEnabled:true,
  suggestions:["How does merchant review work?","How are fees and settlement schedules determined?","What can I do in the merchant portal after signing up?"]
};
export type BrandConfig = typeof DEFAULT_BRAND;
export type AdminRole = "viewer" | "editor" | "publisher";
export type AdminActor = {email:string; role:AdminRole};

