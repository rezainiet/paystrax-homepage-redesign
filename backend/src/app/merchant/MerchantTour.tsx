"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./tour.css";

const steps = [
  {id:"overview", title:"Check your account overview", text:"Your business name and verified sign-in address identify the account you’re using."},
  {id:"readiness", title:"Check payment readiness", text:"This account has no connected processing provider. Ask operations about the next setup step for your business."},
  {id:"support", title:"Contact merchant operations", text:"Use the subject and message fields here. Your request and the team’s reply appear in Support history."},
  {id:"security", title:"Manage your password", text:"Use the password form here to update your credentials. Changing your password signs out other sessions."},
] as const;

export function MerchantTour({merchant, firstVisit}:{merchant:string;firstVisit:boolean}) {
  const [index,setIndex] = useState<number|null>(firstVisit ? 0 : null);
  const [slot,setSlot] = useState<HTMLElement|null>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const replay = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const enterSupport = useRef(false);
  const step = index === null ? null : steps[index];
  useEffect(() => {
    if (!step) { setSlot(null); return; }
    const target = document.getElementById("tour-"+step.id);
    if (!target) return;
    target.closest<HTMLElement>("[data-tour-target]")?.classList.add("tour-highlight");
    setSlot(target);
    return () => target.closest("[data-tour-target]")?.classList.remove("tour-highlight");
  }, [step]);

  useEffect(() => {
    if (!step || slot?.id !== "tour-"+step.id) return;
    const target = slot.closest<HTMLElement>("[data-tour-target]");
    target?.scrollIntoView({block:"start",behavior:"instant"});
    if (enterSupport.current && step.id === "support") {
      enterSupport.current = false;
      target?.querySelector<HTMLInputElement>('input[name="subject"]')?.focus();
    } else heading.current?.focus({preventScroll:true});
  }, [slot,step]);

  async function finish(outcome:"completed"|"skipped") {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/merchant/tour",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({merchant,outcome})});
      if (!response.ok) throw Error();
      setIndex(null);
      replay.current?.focus();
    } catch { setError("Your tour preference could not be saved. Try again or reload if your account changed."); }
    finally { setBusy(false); }
  }

  return <>
    <button ref={replay} className="tour-replay" type="button" onClick={()=>{setError("");setIndex(0);}}>Replay portal tour</button>
    {step && index!==null && slot?.id==="tour-"+step.id && createPortal(
      <aside className="tour-card" aria-labelledby="tour-heading" aria-describedby="tour-description"
        onKeyDown={event=>{if(event.key==="Escape"){event.preventDefault();void finish("skipped");}}}>
        <div className="tour-meta"><span>Portal tour · Step {index+1} of {steps.length}</span>
          <span aria-hidden="true" className="tour-meter">{steps.map((s,i)=><i key={s.id} data-current={i<=index}/>)}</span></div>
        <h3 id="tour-heading" ref={heading} tabIndex={-1}><span className="sr-only">Step {index+1} of {steps.length}. </span>{step.title}</h3>
        <p id="tour-description">{step.text}</p>
        {step.id==="readiness" && <button type="button" className="tour-support" disabled={busy} onClick={()=>{enterSupport.current=true;setIndex(2);}}>Go to support form</button>}
        {error && <p role="alert">{error}</p>}
        <div className="tour-controls">
          <button type="button" disabled={busy} onClick={()=>void finish("skipped")}>Skip tour</button>
          <button type="button" disabled={busy || index===0} onClick={()=>setIndex(index-1)}>Back</button>
          <button className="tour-next" type="button" disabled={busy} onClick={()=>index===steps.length-1?void finish("completed"):setIndex(index+1)}>{index===steps.length-1?"Done":"Next"}</button>
        </div>
      </aside>,slot)}
  </>;
}
