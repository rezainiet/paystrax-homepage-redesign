"use client";

import { useEffect, useState, useRef } from "react";
import { CreditCard, Smartphone, Wallet, LayoutTemplate } from "lucide-react";

const solutions = [
  { icon: LayoutTemplate, title: "Checkout Studio", description: "Custom branding, flexible layouts, multiple payment methods, and mobile-ready checkout." },
  { icon: Smartphone, title: "Tap to Pay", description: "Your phone. Your terminal. Device and market availability must be confirmed." },
  { icon: Wallet, title: "Crypto Payouts", description: "Manage payouts across supported digital assets." },
  { icon: CreditCard, title: "Crypto-funded cards", description: "Coming soon, subject to availability and program terms." },
];

export function SecuritySection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setIsVisible(true); }, { threshold: 0.1 });
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);
  return (
    <section id="solutions" ref={sectionRef} className="relative py-24 lg:py-32 bg-foreground/[0.02] overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
          <div className={`transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6"><span className="w-8 h-px bg-foreground/30" />Checkout studio</span>
            <h2 className="text-4xl lg:text-6xl font-display tracking-tight mb-8">Your checkout.<br />Your identity.</h2>
            <p className="text-xl text-muted-foreground leading-relaxed mb-12">Create a seamless payment experience that feels like your brand.</p>
            <div className="flex flex-wrap gap-3">{["Custom branding", "Flexible layouts", "Payment methods", "Mobile-ready"].map((label) => <span key={label} className="px-4 py-2 border border-foreground/10 text-sm font-mono">{label}</span>)}</div>
            <div className="mt-10 border border-foreground/10 bg-background p-6 max-w-md">
              <div className="flex items-center justify-between border-b border-foreground/10 pb-4"><span className="font-mono text-xs text-muted-foreground">CHECKOUT PREVIEW</span><span className="font-mono text-xs text-muted-foreground">ILLUSTRATIVE</span></div>
              <div className="flex items-center justify-between py-5"><span className="font-display text-2xl">Your business</span><span className="font-mono text-sm">€125.00</span></div>
              <div className="mb-3 flex gap-2 text-xs"><span className="border border-foreground px-3 py-2">Card</span><span className="border border-foreground/10 px-3 py-2 text-muted-foreground">Wallet</span><span className="ml-auto self-center font-mono text-muted-foreground">METHOD</span></div>
              <div className="border border-foreground/10 p-4 text-sm text-muted-foreground flex flex-wrap items-center justify-between gap-2"><span>Card number</span><span>•••• •••• •••• ••••</span></div>
              <div className="mt-3 bg-foreground text-background text-center py-3 text-sm">Continue to payment</div>
            </div>
          </div>
          <div className="grid gap-6">
            {solutions.map((feature, index) => (
              <div key={feature.title} className={`p-6 border border-foreground/10 hover:border-foreground/20 transition-all duration-500 group ${isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`} style={{ transitionDelay: `${index * 100}ms` }}>
                <div className="flex items-start gap-4"><div className="shrink-0 w-10 h-10 flex items-center justify-center border border-foreground/10 group-hover:bg-foreground group-hover:text-background transition-colors duration-300"><feature.icon className="w-5 h-5" /></div><div><h3 className="text-lg font-medium mb-1 group-hover:translate-x-1 transition-transform duration-300">{feature.title}</h3><p className="text-muted-foreground">{feature.description}</p></div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
