"use client";

import { useEffect, useState, useRef } from "react";

const locations = [
  { city: "Customer", region: "Payment initiated", latency: "01" },
  { city: "Checkout", region: "Payment experience", latency: "02" },
  { city: "PayStrax", region: "Payment infrastructure", latency: "03" },
  { city: "Payment provider", region: "Provider connection", latency: "04" },
  { city: "Merchant", region: "Business operations", latency: "05" },
];

export function InfrastructureSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [activeLocation, setActiveLocation] = useState(0);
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

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let interval: ReturnType<typeof setInterval> | undefined;
    const updateRotation = () => {
      clearInterval(interval);
      if (!motion.matches) interval = setInterval(() => setActiveLocation((prev) => (prev + 1) % locations.length), 2000);
    };
    updateRotation();
    motion.addEventListener("change", updateRotation);
    return () => { clearInterval(interval); motion.removeEventListener("change", updateRotation); };
  }, []);

  return (
    <section id="infrastructure" ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Left: Content */}
          <div
            className={`transition-all duration-700 ${
              isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"
            }`}
          >
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
              <span className="w-8 h-px bg-foreground/30" />
              Infrastructure
            </span>
            <h2 className="text-4xl lg:text-6xl font-display tracking-tight mb-8">
              Built around
              <br />
              your business.
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed mb-12">
              Connect providers, markets, and payment methods through dedicated infrastructure.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-8">
              <div><div className="text-2xl lg:text-3xl font-display mb-2">Dedicated</div><div className="text-sm text-muted-foreground">Processing</div></div>
              <div><div className="text-2xl lg:text-3xl font-display mb-2">Private</div><div className="text-sm text-muted-foreground">Network</div></div>
              <div><div className="text-sm text-muted-foreground">My Clusters — Coming soon</div></div>
              <div><div className="text-sm text-muted-foreground">Invoicing — Coming soon</div></div>
            </div>
          </div>

          {/* Right: Location list */}
          <div
            className={`transition-all duration-700 delay-200 ${
              isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"
            }`}
          >
            <div className="border border-foreground/10">
              {/* Header */}
              <div className="px-6 py-4 border-b border-foreground/10 flex items-center justify-between">
                <span className="text-sm font-mono text-muted-foreground">Payment network</span>
                <span className="text-xs font-mono text-muted-foreground">Illustrative</span>
              </div>

              {/* Locations */}
              <div>
                {locations.map((location, index) => (
                  <div
                    key={location.city}
                    className={`px-6 py-5 border-b border-foreground/5 last:border-b-0 flex items-center justify-between transition-all duration-300 ${
                      activeLocation === index ? "bg-foreground/[0.02]" : ""
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center border border-foreground/15 font-mono text-xs">
                        <span className={activeLocation === index ? "text-foreground" : "text-muted-foreground"}>{location.latency}</span>
                        {index < locations.length - 1 && <span className="absolute top-full left-1/2 h-10 w-px bg-foreground/15" />}
                      </span>
                      <div>
                        <div className="font-medium">{location.city}</div>
                        <div className="text-sm text-muted-foreground">{location.region}</div>
                      </div>
                    </div>
                    <span className="font-mono text-sm text-muted-foreground">{location.latency}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
