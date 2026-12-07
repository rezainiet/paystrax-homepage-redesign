"use client";
import { useCallback,useEffect,useState, type FormEvent } from "react";
import { post,request,type AdminUser } from "./catalog";

type Ticket = {id:string;subject:string;at:string;tenant:string;status:string;messages:{at:string;text:string;actor:string}[]};
export function SupportInbox({user}:{user:AdminUser}){
 const [tickets,setTickets]=useState<Ticket[]>([]);const [selected,setSelected]=useState("");const [text,setText]=useState("");
 const [filter,setFilter]=useState("All");const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [loaded,setLoaded]=useState(false);
 const load=useCallback(async()=>{setError("");try{const res=await request<{tickets:Ticket[]}>("/api/admin/support");setTickets(res.tickets);setLoaded(true);}catch(e){setError(e instanceof Error?e.message:"Could not load support requests.");}},[]);
 useEffect(()=>{void load();},[load]);
 const item=tickets.find(t=>t.id===selected);const rows=tickets.filter(t=>filter==="All"||t.status===filter);
 async function send(e:FormEvent){e.preventDefault();if(!item||!text.trim())return;setBusy(true);setError("");try{const res=await post<{tickets:Ticket[]}>("/api/admin/support",{id:item.id,text});setTickets(res.tickets);setText("");}catch(e){setError(e instanceof Error?e.message:"Reply failed.");}finally{setBusy(false);}}
 return <><section className="ops-section"><div className="ops-section-head"><h2>Merchant support queue</h2><button onClick={()=>void load()}>Reload queue</button></div><div className="ops-filters"><label>Queue status<select value={filter} onChange={e=>setFilter(e.target.value)}>{["All","Awaiting reply","Answered"].map(s=><option key={s}>{s}</option>)}</select></label></div>{error&&<p role="alert" className="ops-error">{error}</p>}
 {rows.length?<div className="ops-scroll"><table><thead><tr><th>Subject</th><th>Merchant</th><th>Status</th><th>Opened</th></tr></thead><tbody>{rows.map(t=><tr key={t.id}><td><button className="ops-textlink" onClick={()=>{setSelected(t.id);setText("");}}>{t.subject}</button></td><td>{t.tenant}</td><td>{t.status}</td><td>{new Date(t.at).toLocaleString()}</td></tr>)}</tbody></table></div>:<p className="ops-empty">{loaded?"No support requests in this queue.":"Loading support requests…"}</p>}</section>{item&&<section className="ops-section"><div className="ops-section-head"><h2>{item.subject}</h2><button onClick={()=>setSelected("")}>Close thread</button></div><ol className="ops-thread">{item.messages.map((m,i)=><li key={i}><strong>{m.actor}</strong><time dateTime={m.at}>{new Date(m.at).toLocaleString()}</time><p>{m.text}</p></li>)}</ol>{user.role!=="viewer"&&<form className="ops-form" onSubmit={send}><label>Reply to {item.tenant}<textarea value={text} maxLength={3000} required rows={4} onChange={e=>setText(e.target.value)}/></label><button className="ops-primary" disabled={busy||!text.trim()}>{busy?"Sending…":"Send reply"}</button></form>}</section>}</>;
}
