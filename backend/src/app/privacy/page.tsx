import { PublicGuide } from "@/components/marketing/PublicGuide";

export const metadata = {title:"How this workspace uses your information", robots:{index:true,follow:true}};

export default function Page() {
  return <PublicGuide title="How this workspace uses your information" intro="Use this guide before submitting a merchant inquiry or opening the Payment Advisor." sections={[
  {
    "title": "Merchant inquiries",
    "text": "The application form records your company, business email, website, industry, customer regions and any notes you submit. The operations team can use this record to review the inquiry. Keep the reference returned when the form is saved."
  },
  {
    "title": "Payment Advisor",
    "text": "Your recent messages are sent to the advisor endpoint when you ask a question. In knowledge-base mode the server answers from published guidance. In live mode it sends recent conversation context to the configured AI provider. Avoid entering personal records, passwords, API keys and card details."
  },
  {
    "title": "Account sessions",
    "text": "Sign-in uses a session cookie. The portal uses that cookie to associate requests with the signed-in account. Signing out ends the session."
  },
  {
    "title": "Optional homepage measurement",
    "text": "When enabled, the homepage uses Meta Pixel to register a page visit only if you allow marketing cookies. It is not installed on sign-in, verification, checkout or dashboard pages. You can change your choice in Cookie settings on the homepage."
  },
  {
    "title": "Questions about your record",
    "text": "Use the contact link below to ask about your application or data handling. Include your inquiry reference and keep supporting documents out of the first message."
  }
]}/>;
}
