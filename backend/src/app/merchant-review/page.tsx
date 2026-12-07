import { PublicGuide } from "@/components/marketing/PublicGuide";

export const metadata = {title:"Prepare for merchant review", robots:{index:true,follow:true}};

export default function Page() {
  return <PublicGuide title="Prepare for merchant review" intro="The review starts with your business model, sales channels and markets. Commercial terms and eligibility are confirmed during underwriting." sections={[
  {
    "title": "Identify the business",
    "text": "Prepare your legal entity or trading name, business email and website. Describe the product or service customers purchase and where your business operates."
  },
  {
    "title": "Describe your customers",
    "text": "Identify the regions your customers buy from and how you handle fulfilment, cancellations and refunds. Include recurring payments or restricted products where relevant."
  },
  {
    "title": "Explain payment requirements",
    "text": "Identify preferred payment methods, currencies and settlement needs. Provider and jurisdiction requirements determine which options are available."
  },
  {
    "title": "Send an inquiry",
    "text": "Choose Talk to us in the contact section of the homepage. A saved inquiry receives a reference. Further verification may be required before an account can accept payments."
  }
]}/>;
}
