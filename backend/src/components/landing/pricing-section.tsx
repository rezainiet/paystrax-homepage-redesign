const topics = [
  { category: "Checkout", title: "Creating better checkout experiences.", description: "A closer look at the customer payment journey." },
  { category: "Engineering", title: "Keeping payments connected.", description: "Explore the infrastructure behind payment connections." },
  { category: "Guides", title: "From onboarding to launch.", description: "A practical perspective on getting started with payments." },
];

export function PricingSection() {
  return (
    <section id="resources" className="relative py-32 lg:py-40 border-t border-foreground/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="max-w-3xl mb-20"><span className="font-mono text-xs tracking-widest text-muted-foreground uppercase block mb-6">Inside payments</span><h2 className="font-display text-5xl md:text-6xl lg:text-7xl tracking-tight text-foreground mb-6">A clearer perspective<br /><span className="text-stroke">on payments.</span></h2><p className="text-lg text-muted-foreground max-w-xl">Insights into payment technology, integration, and digital commerce.</p></div>
        <div className="grid md:grid-cols-3 gap-px bg-foreground/10">{topics.map((topic, idx) => <article key={topic.category} className="relative p-8 lg:p-12 bg-background"><span className="font-mono text-xs text-muted-foreground">{String(idx + 1).padStart(2, "0")} / {topic.category}</span><div aria-hidden="true" className="mt-8 flex h-24 items-center justify-center border border-foreground/10 bg-foreground/[0.02] font-mono text-[10px] text-muted-foreground"><div className="flex items-center gap-2"><span className="border border-foreground/20 bg-background p-3">{idx === 0 ? "CUSTOMER" : idx === 1 ? "REQUEST" : "BUSINESS"}</span><span>→</span><span className="border border-foreground/20 bg-background p-3">{idx === 0 ? "CHECKOUT" : idx === 1 ? "PAYMENT" : "REVIEW"}</span></div></div><h3 className="font-display text-3xl text-foreground mt-8">{topic.title}</h3><p className="text-sm text-muted-foreground mt-6">{topic.description}</p></article>)}</div>
        <p className="mt-12 text-center text-sm text-muted-foreground">Articles coming soon.</p>
      </div>
    </section>
  );
}
