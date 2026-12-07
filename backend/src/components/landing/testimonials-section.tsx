"use client";

import { useEffect, useState } from "react";

const industries = [
  { name: "CBD & Vape", detail: "Payment solutions for evolving markets." },
  { name: "Nutra & Supplements", detail: "Payment experiences for health and wellness businesses." },
  { name: "Adult", detail: "Payment infrastructure for complex processing needs." },
  { name: "Gambling & Betting", detail: "Payment solutions shaped around your business." },
  { name: "Forex & Prop Firms", detail: "Connected payments for financial businesses." },
  { name: "Crypto & Digital Products", detail: "Payment infrastructure for digital commerce." },
];

export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [userSelected, setUserSelected] = useState(false);
  useEffect(() => {
    if (userSelected) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let interval: ReturnType<typeof setInterval> | undefined;
    const updateRotation = () => {
      clearInterval(interval);
      if (!motion.matches) interval = setInterval(() => setActiveIndex((prev) => (prev + 1) % industries.length), 5000);
    };
    updateRotation();
    motion.addEventListener("change", updateRotation);
    return () => { clearInterval(interval); motion.removeEventListener("change", updateRotation); };
  }, [userSelected]);
  const industry = industries[activeIndex];
  return (
    <section id="industries" className="relative py-32 lg:py-40 border-t border-foreground/10 lg:pb-14">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex items-center gap-4 mb-16"><span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">Built for business</span><div className="flex-1 h-px bg-foreground/10" /><span className="font-mono text-xs text-muted-foreground">{String(activeIndex + 1).padStart(2, "0")} / {String(industries.length).padStart(2, "0")}</span></div>
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-20">
          <div className="lg:col-span-8"><h2 className="font-display text-4xl md:text-5xl lg:text-6xl leading-[1.1] tracking-tight text-foreground">Different industries.<br />Tailored payments.</h2><p className="mt-8 text-lg text-muted-foreground">Payment solutions for businesses with complex processing needs.</p><p className="mt-8 text-sm text-muted-foreground">Merchant eligibility is subject to applicable regulations, underwriting, and business assessment.</p></div>
          <div className="lg:col-span-4 flex flex-col justify-center"><div className="p-8 border border-foreground/10"><span className="font-mono text-xs tracking-widest text-muted-foreground uppercase block mb-4">Industry</span><p className="font-display text-3xl md:text-4xl text-foreground">{industry.name}</p><p className="text-muted-foreground mt-4">{industry.detail}</p></div><div className="flex gap-2 mt-8">{industries.map((item, idx) => <button key={item.name} type="button" aria-label={`Show ${item.name}`} aria-pressed={idx === activeIndex} onClick={() => { setActiveIndex(idx); setUserSelected(true); }} className={`h-2 transition-all duration-300 ${idx === activeIndex ? "w-8 bg-foreground" : "w-2 bg-foreground/20 hover:bg-foreground/40"}`} />)}</div></div>
        </div>
        <div className="mt-24 pt-12 border-t border-foreground/10"><p className="font-mono text-xs tracking-widest text-muted-foreground uppercase mb-8 text-center">Payments for complex industries</p></div>
      </div>
      <div className="w-full"><div className="flex gap-16 items-center marquee">{[...Array(2)].map((_, setIdx) => <div key={setIdx} aria-hidden={setIdx > 0} className="flex gap-16 items-center shrink-0">{industries.map((item) => <span key={`${setIdx}-${item.name}`} className="font-display text-xl md:text-2xl text-foreground/30 whitespace-nowrap hover:text-foreground transition-colors duration-300">{item.name}</span>)}</div>)}</div></div>
    </section>
  );
}
