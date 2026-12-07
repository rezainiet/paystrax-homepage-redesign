import { ArrowRight, Wifi } from "lucide-react";

export function PaymentExperiences({ showContact }: { showContact: boolean }) {
  return (
    <section className="relative py-24 lg:py-32 border-t border-foreground/10 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <div>
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6"><span className="w-8 h-px bg-foreground/30" />In-person payments</span>
            <h2 className="text-4xl lg:text-6xl font-display tracking-tight mb-8">Your phone.<br />Your terminal.</h2>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8">Explore contactless payments wherever business takes you.</p>
            {showContact && <a href="#contact" className="inline-flex items-center gap-2 text-sm hover:underline underline-offset-4">Explore Tap to Pay <ArrowRight className="w-4 h-4" /></a>}
            <p className="text-sm text-muted-foreground mt-8">Device and market availability must be confirmed.</p>
          </div>
          <div className="flex justify-center items-center min-h-80 border border-foreground/10 bg-foreground/[0.02] p-8">
            <div className="w-48 rounded-[2rem] border-2 border-foreground p-3 bg-background shadow-xl"><div className="rounded-[1.4rem] border border-foreground/10 min-h-72 p-5 flex flex-col justify-between"><div className="flex justify-between text-xs font-mono text-muted-foreground"><span>PayStrax</span><Wifi className="w-4 h-4 rotate-90" /></div><div className="text-center"><p className="font-mono text-xs text-muted-foreground">ILLUSTRATIVE</p><p className="font-display text-4xl mt-3">€125.00</p><p className="text-sm text-muted-foreground mt-3">Present card to pay</p><div className="mt-5 flex items-center justify-center gap-2 border border-foreground/10 py-2 text-xs"><Wifi className="h-4 w-4 rotate-90" /> Ready to accept</div></div><div><div className="mb-3 border-t border-foreground/10 pt-3 text-center font-mono text-[9px] text-muted-foreground">PAYMENT ACCEPTANCE / EXAMPLE</div><div className="h-1 w-16 rounded-full bg-foreground/20 mx-auto" /></div></div></div>
          </div>
        </div>
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center mt-24 lg:mt-32">
          <div className="order-2 lg:order-1 flex justify-center items-center min-h-80 border border-foreground/10 bg-foreground/[0.02] p-8">
            <div aria-label="Illustrative crypto card and wallet concept" className="relative w-full max-w-sm py-8">
              <div className="ml-auto w-4/5 border border-foreground/20 bg-background p-5 shadow-lg">
                <div className="flex items-center justify-between border-b border-foreground/10 pb-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"><span>Digital wallet</span><span>Concept</span></div>
                <div className="pt-4 text-sm"><span className="text-muted-foreground">Available assets</span><div className="mt-1 font-display text-xl">Digital balance</div></div>
                <div className="mt-4 flex items-center justify-between border-t border-foreground/10 pt-3 text-xs"><span>Card connection</span><span className="text-muted-foreground">Illustrative</span></div>
              </div>
              <div className="relative mt-3 w-4/5 -rotate-3 border border-foreground bg-foreground p-6 text-background shadow-xl sm:p-8">
                <div className="flex justify-between items-start"><span className="font-display text-2xl">PayStrax</span><Wifi className="w-6 h-6 rotate-90" /></div>
                <div className="mt-8 flex h-7 w-9 items-center justify-center rounded-sm border border-background/40"><span className="h-full w-px bg-background/30" /></div>
                <div className="mt-7 flex items-end justify-between gap-2"><div><p className="font-mono text-[10px] text-background/70">CARD / CONCEPT</p><p className="font-display text-xl mt-1">Assets in motion.</p></div><span className="font-mono text-xs text-background/70">••  2048</span></div>
              </div>
            </div>
          </div>
          <div className="order-1 lg:order-2"><span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6"><span className="w-8 h-px bg-foreground/30" />Coming soon</span><h2 className="text-4xl lg:text-6xl font-display tracking-tight mb-8">Your crypto.<br />More possibilities.</h2><p className="text-xl text-muted-foreground leading-relaxed mb-8">Connect your digital assets with everyday spending.</p>{showContact && <a href="#contact" className="inline-flex items-center gap-2 text-sm hover:underline underline-offset-4">Request early access <ArrowRight className="w-4 h-4" /></a>}<p className="text-sm text-muted-foreground mt-8">Coming soon, subject to confirmation, availability and programme terms.</p></div>
        </div>
      </div>
    </section>
  );
}
