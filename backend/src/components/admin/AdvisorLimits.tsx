"use client";
import { useEffect,useState } from "react";
import type { AdminActor } from "@/lib/brand";

type Limits={perMinute:number;dailyProvider:number;maxPerMinute:number;maxDailyProvider:number;revision:number};
const route="/api/admin/advisor-limits";
export function AdvisorLimits({user}:{user:AdminActor}) {
  const [limits,setLimits]=useState<Limits|null>(null);
  const [minute,setMinute]=useState(""),[daily,setDaily]=useState("");
  const [confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
  function display(record:Limits){
    setLimits(record);setMinute(String(record.perMinute));setDaily(String(record.dailyProvider));setConfirmed(false);
  }
  useEffect(()=>{
    const abort=new AbortController();
    fetch(route,{signal:abort.signal}).then(async result=>{
      if(!result.ok)throw Error("Unable to load advisor limits.");
      display(await result.json());
    }).catch(error=>{if(!abort.signal.aborted)setMessage(error.message)});
    return ()=>abort.abort();
  },[]);
  async function save(event:React.FormEvent) {
    event.preventDefault();
    if(!limits || !confirmed)return;
    setBusy(true);setMessage("");
    try {
      const result=await fetch(route,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({perMinute:Number(minute),dailyProvider:Number(daily),revision:limits.revision,confirmed})});
      const data=await result.json();
      if(!result.ok)throw Error(data.error || "Unable to update advisor limits.");
      display(data);setMessage("Advisor limits updated.");
    } catch(error){setMessage(error instanceof Error?error.message:"Unable to update advisor limits.")}
    finally{setBusy(false)}
  }
  return <section className="ops-section">
    <div className="ops-section-head"><h2>Request limits</h2></div>
    {limits?<form className="ops-form" onSubmit={save}><fieldset disabled={user.role!=="publisher" || busy}><div className="ops-fields">
      <label>Requests per client per minute<input type="number" min="0" max={limits.maxPerMinute} value={minute} onChange={event=>{setMinute(event.target.value);setConfirmed(false)}} required/><small>Deployment ceiling {limits.maxPerMinute}</small></label>
      <label>Provider calls per UTC day<input type="number" min="0" max={limits.maxDailyProvider} value={daily} onChange={event=>{setDaily(event.target.value);setConfirmed(false)}} required/><small>Deployment ceiling {limits.maxDailyProvider}</small></label>
    </div>{user.role==="publisher"&&<><label className="ops-check"><input type="checkbox" checked={confirmed} onChange={event=>setConfirmed(event.target.checked)}/>Apply these limits immediately</label>
    <button disabled={!confirmed || busy || (Number(minute)===limits.perMinute && Number(daily)===limits.dailyProvider)}>{busy?"Saving…":"Save request limits"}</button></>}</fieldset></form>:!message&&<p className="ops-empty">Loading request limits…</p>}
    {message&&<p role="status">{message}</p>}
  </section>;
}
