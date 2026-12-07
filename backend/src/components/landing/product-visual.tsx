import Image from "next/image";
import { ArrowDownLeft, ArrowRight, Check, CheckCircle2, CreditCard, FileText, Globe2, LockKeyhole, Wallet } from "lucide-react";

type Feature = { visual: string; illustration?: string };

const Line = ({ label, value }: { label: string; value: string }) => <div className="flex items-center justify-between gap-2 border-t border-foreground/10 py-2"><span className="text-muted-foreground">{label}</span><span>{value}</span></div>;

export function ProductVisual({ feature }: { feature: Feature }) {
  if (feature.illustration) return <Image src={feature.illustration} width={256} height={192} unoptimized alt="" className="h-48 w-64 object-contain" />;
  const { visual } = feature;
  return <div aria-hidden="true" className="relative flex h-56 w-full max-w-xs items-center justify-center overflow-hidden text-foreground">
    <div className="absolute inset-x-4 inset-y-4 border border-foreground/10" />
    <div className="absolute inset-x-9 inset-y-0 border-x border-foreground/10" />
    <div className="relative w-56 border border-foreground/20 bg-background p-4 shadow-xl transition-transform duration-500 group-hover:-translate-y-1">
      <div className="mb-3 flex items-center justify-between border-b border-foreground/10 pb-2 font-mono text-[9px] uppercase tracking-wider text-muted-foreground"><span>{({ merchant: "Merchant account", gateway: "Payment lifecycle", checkout: "Checkout preview", crypto: "Digital asset payout", kyc: "Business verification", company: "Company setup" } as Record<string,string>)[visual]}</span><span>Example</span></div>
      {visual === "merchant" && <><div className="flex justify-between"><div><span className="text-[10px] text-muted-foreground">Recent activity</span><div className="font-display text-2xl">€2,450.00</div></div><Wallet className="h-5 w-5 text-muted-foreground" /></div><div className="mt-3 text-[10px]"><Line label="Payment received" value="+ €125.00" /><Line label="Account settings" value="Configured" /></div></>}
      {visual === "gateway" && <><div className="flex items-center gap-1 py-3 text-[9px] font-mono"><span className="border border-foreground/20 p-2">INITIATED</span><ArrowRight className="h-3 w-3 shrink-0"/><span className="border border-foreground/20 p-2">PROCESS</span><ArrowRight className="h-3 w-3 shrink-0"/><CheckCircle2 className="h-4 w-4 shrink-0"/></div><Line label="Payment" value="€125.00"/><Line label="Status" value="Confirmed"/></>}
      {visual === "checkout" && <><div className="flex items-center justify-between"><span className="font-display text-lg">Your business</span><LockKeyhole className="h-3 w-3" /></div><div className="my-3 flex justify-between text-[10px]"><span>Order total</span><span>€125.00</span></div><div className="flex items-center gap-2 border border-foreground/20 p-2 text-[10px]"><CreditCard className="h-3 w-3"/> Card <span className="ml-auto">Selected</span></div><div className="mt-2 bg-foreground py-2 text-center text-[10px] text-background">Continue to payment</div></>}
      {visual === "crypto" && <><div className="flex justify-between"><div><span className="text-[10px] text-muted-foreground">Payout amount</span><div className="font-display text-2xl">0.025 BTC</div></div><ArrowDownLeft className="h-5 w-5 text-muted-foreground"/></div><div className="mt-2 text-[10px]"><Line label="Asset / network" value="BTC / Bitcoin"/><Line label="Status" value="Pending"/></div></>}
      {visual === "kyc" && <><div className="flex items-center gap-3 py-2"><FileText className="h-8 w-8" strokeWidth={1}/><div><div className="text-xs">Business documents</div><div className="text-[10px] text-muted-foreground">Review in progress</div></div></div><div className="mt-2 text-[10px]"><Line label="Company details" value="Received"/><Line label="Document review" value="In progress"/></div></>}
      {visual === "company" && <><div className="flex items-center gap-2 py-2"><Globe2 className="h-5 w-5" strokeWidth={1}/><span className="font-display text-lg">Business profile</span></div><div className="text-[10px]"><Line label="Company information" value="Added"/><Line label="Documentation" value="In review"/></div><div className="mt-2 flex items-center gap-2 text-[10px] text-muted-foreground"><Check className="h-3 w-3"/> Onboarding checklist</div></>}
    </div>
  </div>;
}
