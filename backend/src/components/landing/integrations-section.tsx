"use client";

import { useEffect, useState, useRef } from "react";

const integrations = [
  { name: "Visa", category: "Cards" },
  { name: "Mastercard", category: "Cards" },
  { name: "Apple Pay", category: "Digital wallets" },
  { name: "Google Pay", category: "Digital wallets" },
  { name: "SEPA", category: "Bank transfers" },
  { name: "BLIK", category: "Local payments" },
];

export function IntegrationsSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="integrations" ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Header */}
        <div
          className={`text-center max-w-3xl mx-auto mb-16 lg:mb-24 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
            <span className="w-8 h-px bg-foreground/30" />
            Payment acceptance
            <span className="w-8 h-px bg-foreground/30" />
          </span>
          <h2 className="text-4xl lg:text-6xl font-display tracking-tight mb-6">
            More ways
            <br />
            to pay.
          </h2>
          <p className="text-xl text-muted-foreground">
            Give customers the freedom to pay their way. Payment methods shown are examples; availability is subject to confirmation.
          </p>
        </div>

      </div>
      
      <div aria-label="Illustrative payment connectivity across payment types and markets" className="mx-auto mb-12 flex max-w-3xl items-center gap-3 px-6 font-mono text-xs text-muted-foreground sm:gap-6">
        <div className="flex flex-col gap-2"><span>Cards</span><span>Wallets</span><span>Bank transfers</span></div>
        <span aria-hidden="true" className="h-px flex-1 bg-foreground/20" />
        <div className="border border-foreground/20 px-4 py-4 text-center text-foreground"><span className="block">PAYSTRAX</span><span className="mt-1 block text-[10px] text-muted-foreground">CONNECTION</span></div>
        <span aria-hidden="true" className="h-px flex-1 bg-foreground/20" />
        <div className="flex flex-col gap-2"><span>Online</span><span>In person</span><span>Markets*</span></div>
      </div>
      <p className="mb-8 text-center text-xs text-muted-foreground">*Illustrative only. Payment methods and market availability require confirmation.</p>

      {/* Full-width marquees outside container */}
      <div className="w-full mb-6">
        <div className="flex gap-6 marquee">
          {[...Array(2)].map((_, setIndex) => (
            <div key={setIndex} aria-hidden={setIndex > 0} className="flex gap-6 shrink-0">
              {integrations.map((integration) => (
                <div
                  key={`${integration.name}-${setIndex}`}
                  className="shrink-0 px-8 py-6 border border-foreground/10 hover:border-foreground/30 hover:bg-foreground/[0.02] transition-all duration-300 group"
                >
                  <div className="text-lg font-medium group-hover:translate-x-1 transition-transform">
                    {integration.name}
                  </div>
                  <div className="text-sm text-muted-foreground">{integration.category}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      
      {/* Reverse marquee */}
      <div aria-hidden="true" className="w-full">
        <div className="flex gap-6 marquee-reverse">
          {[...Array(2)].map((_, setIndex) => (
            <div key={setIndex} aria-hidden={setIndex > 0} className="flex gap-6 shrink-0">
              {[...integrations].reverse().map((integration) => (
                <div
                  key={`${integration.name}-reverse-${setIndex}`}
                  className="shrink-0 px-8 py-6 border border-foreground/10 hover:border-foreground/30 hover:bg-foreground/[0.02] transition-all duration-300 group"
                >
                  <div className="text-lg font-medium group-hover:translate-x-1 transition-transform">
                    {integration.name}
                  </div>
                  <div className="text-sm text-muted-foreground">{integration.category}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
