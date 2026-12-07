"use client";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Download, Search } from "lucide-react";
import { post, request, type AdminUser } from "./catalog";
import { TRANSACTIONS } from "@/data/mockData";
import { downloadCsv, formatCurrency } from "@/lib/format";

const applicationStatuses = ["Received", "In review", "Approved", "Closed"] as const;
const receiptStatusLabels = { queued: "Queued", sending: "Sending", sent: "Sent to mail provider", failed: "Send failed" };
type Application = {reference:string;company:string;website:string;email:string;whatsapp?:string;telegram?:string;industry:string;regions:string[];notes:string;status:(typeof applicationStatuses)[number];at:string;receiptStatus?:keyof typeof receiptStatusLabels|null};
export type ApplicationSnapshot={applications:Application[];usage:{today:number;providerRequests:number;dailyProviderCap:number}};
type AdminMerchant = { id: string; email: string; company: string; emailVerifiedAt: string | null; businessVerifiedAt?: string | null; apiKeyCreationEnabled: boolean; applicationStatus?: string | null };

function MerchantApiKeyPermissions({ user }: { user: AdminUser }) {
  const [merchants, setMerchants] = useState<AdminMerchant[]>([]);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const loadMerchants = useCallback(async () => {
    try {
      const res = await request<{ merchants: AdminMerchant[] }>("/api/admin/merchants");
      setMerchants(res.merchants);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load merchant accounts.");
    }
  }, []);

  useEffect(() => {
    void loadMerchants();
  }, [loadMerchants]);

  async function togglePermission(merchant: AdminMerchant, enabled: boolean) {
    setBusyId(merchant.id);
    setError("");
    try {
      await post("/api/admin/merchants", { merchantId: merchant.id, enabled });
      await loadMerchants();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update API key permission.");
    } finally {
      setBusyId("");
    }
  }

  async function toggleBusinessVerification(merchant: AdminMerchant, businessVerified: boolean) {
    setBusyId(merchant.id);
    setError("");
    try {
      await post("/api/admin/merchants", { merchantId: merchant.id, businessVerified });
      await loadMerchants();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update business verification.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="ops-section">
      <div className="ops-section-head">
        <h2>Merchant API key permissions</h2>
        <span>{merchants.length} accounts</span>
      </div>
      {error && <p role="alert" className="ops-error">{error}</p>}
      {merchants.length ? (
        <div className="ops-scroll">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Email</th>
                <th>Email verified</th>
                <th>Business verification</th>
                <th>API key creation</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {merchants.map((m) => (
                <tr key={m.id}>
                  <td>{m.company}</td>
                  <td>{m.email}</td>
                  <td>{m.emailVerifiedAt ? "Verified" : "Pending"}</td>
                  <td>{m.businessVerifiedAt ? "Verified" : "Incomplete"}</td>
                  <td>{m.apiKeyCreationEnabled ? "Granted" : "Denied (default)"}</td>
                  <td>
                    {user.role !== "viewer" && (
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <button
                          type="button"
                          disabled={busyId === m.id}
                          onClick={() => void togglePermission(m, !m.apiKeyCreationEnabled)}
                        >
                          {m.apiKeyCreationEnabled ? "Revoke API key access" : "Grant API key access"}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === m.id}
                          onClick={() => void toggleBusinessVerification(m, !m.businessVerifiedAt)}
                        >
                          {m.businessVerifiedAt ? "Reset business verification" : "Mark business verified"}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="ops-empty">
          <strong>No merchant accounts yet</strong>
          <p>Provisioned or registered merchant accounts will appear here.</p>
        </div>
      )}
    </section>
  );
}

export function ApplicationDesk({data,user,refresh}:{data:ApplicationSnapshot;user:AdminUser;refresh:()=>Promise<void>}){
 const [filter,setFilter]=useState("All"); const [query,setQuery]=useState("");
 const [selected,setSelected]=useState(""); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
 const shown=data.applications.filter(a=>(filter==="All"||a.status===filter)&&[a.reference,a.company,a.email].join(" ").toLowerCase().includes(query.toLowerCase()));
 const item=data.applications.find(a=>a.reference===selected);
 const reviewActions = applicationStatuses.filter(status => status !== item?.status &&
   (user.role === "publisher" || (user.role === "editor" && status !== "Approved" && item?.status !== "Approved")));
 async function update(status:Application["status"]){
   if(!item)return;setBusy(true);setError("");
   try{await post("/api/admin/applications",{reference:item.reference,status,previousStatus:item.status});await refresh();}
   catch(e){setError(e instanceof Error?e.message:"Could not update application.");}finally{setBusy(false);}
 }
 return <><section className="ops-section"><div className="ops-section-head"><h2>Intake queue</h2><span>{shown.length} records</span></div><div className="ops-filters"><label>Search<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Company, email or reference"/></label><label>Review status<select value={filter} onChange={e=>setFilter(e.target.value)}>{["All", ...applicationStatuses].map(s=><option key={s}>{s}</option>)}</select></label></div>
 {shown.length?<div className="ops-scroll"><table><thead><tr><th>Company</th><th>Reference</th><th>Received</th><th>Status</th></tr></thead><tbody>{shown.map(a=><tr key={a.reference}><td><button className="ops-textlink" onClick={()=>setSelected(a.reference)}>{a.company}</button></td><td>{a.reference}</td><td>{new Date(a.at).toLocaleDateString()}</td><td>{a.status}</td></tr>)}</tbody></table></div>:<div className="ops-empty"><strong>{data.applications.length?"No matching applications":"No merchant applications yet"}</strong><p>{data.applications.length?"Change the search or review status.":"Completed public intake submissions will appear here."}</p></div>}</section>
 {item&&<section className="ops-section"><div className="ops-section-head"><h2>{item.company}</h2><button onClick={()=>setSelected("")}>Close details</button></div><dl className="ops-dl">{Object.entries({Reference:item.reference,Email:item.email,WhatsApp:item.whatsapp || "Not provided",Telegram:item.telegram || "Not provided",Website:item.website,Industry:item.industry,Regions:item.regions.join(", "),Notes:item.notes||"None",Status:item.status,"Confirmation email":item.receiptStatus ? receiptStatusLabels[item.receiptStatus] : "Not recorded"}).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>{reviewActions.length > 0 && <div className="ops-actions">{reviewActions.map(s => <button key={s} disabled={busy} onClick={() => void update(s)}>{s === "Approved" ? "Approve merchant signup" : `Mark ${s.toLowerCase()}`}</button>)}</div>}{error&&<p role="alert" className="ops-error">{error}</p>}</section>}<MerchantApiKeyPermissions user={user}/></>;
}
export function TransactionDesk({user}:{user:AdminUser}){
 const [sample,setSample]=useState(false);const [query,setQuery]=useState("");const [status,setStatus]=useState("All");const [method,setMethod]=useState("All");
 const [start,setStart]=useState("");const [end,setEnd]=useState("");const [page,setPage]=useState(1);const [selected,setSelected]=useState("");
 const rows=TRANSACTIONS.filter(t=>(status==="All"||t.status===status)&&(method==="All"||t.method===method)&&(!start||t.date>=start)&&(!end||t.date<=end)&&[t.id,t.orderRef,t.customerName].join(" ").toLowerCase().includes(query.toLowerCase()));
 const size=6;const pages=Math.max(1,Math.ceil(rows.length/size));const tx=TRANSACTIONS.find(t=>t.id===selected);
 return <section className="ops-section"><div className="ops-section-head"><h2>Transaction explorer</h2><span className="ops-tag">{sample?"Sandbox fixtures":"Provider offline"}</span></div>
 {!sample?<div className="ops-empty"><strong>Live transaction feed unavailable</strong><p>Connect a payment processor to inspect live records. The sandbox contains a separate illustrative ledger.</p><button onClick={()=>setSample(true)}>Open sandbox ledger <ArrowRight size={14}/></button></div>:<>
 <div className="ops-actions"><button onClick={()=>{setSample(false);setSelected("");}}>Exit sandbox</button>{user.role!=="viewer"&&<button onClick={()=>downloadCsv("paystrax-sandbox-transactions.csv",["Reference","Order","Gross EUR","Fee EUR","Net EUR","Status","Date"],rows.map(t=>[t.id,t.orderRef,t.amount,t.fee,t.net,t.status,t.date]))}><Download size={14}/>Export filtered fixtures</button>}</div>
 <div className="ops-filters"><label><span><Search size={13}/> Search</span><input placeholder="Reference, order or name" value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}}/></label>{[["Status",status,setStatus,TRANSACTIONS.map(t=>t.status)],["Method",method,setMethod,TRANSACTIONS.map(t=>t.method)]].map(([label,value,setter,options])=><label key={String(label)}><span>{String(label)}</span><select aria-label={String(label)} value={String(value)} onChange={e=>{(setter as (s:string)=>void)(e.target.value);setPage(1);}}>{["All",...new Set(options as string[])].map(v=><option key={v}>{v}</option>)}</select></label>)}<label>From<input type="date" value={start} max={end||undefined} onChange={e=>{setStart(e.target.value);setPage(1);}}/></label><label>Through<input type="date" value={end} min={start||undefined} onChange={e=>{setEnd(e.target.value);setPage(1);}}/></label></div>
 <div className="ops-scroll"><table><thead><tr><th>Payment reference</th><th>Method</th><th>Gross</th><th>Net</th><th>Status</th><th>Date</th></tr></thead><tbody>{rows.slice((page-1)*size,page*size).map(t=><tr key={t.id}><td><button className="ops-textlink" onClick={()=>setSelected(t.id)}>{t.id}</button><small>{t.orderRef}</small></td><td>{t.method}</td><td>{formatCurrency(t.amount)}</td><td>{formatCurrency(t.net)}</td><td>{t.status}</td><td>{t.date}</td></tr>)}</tbody></table></div>{!rows.length&&<p className="ops-empty">No fixtures match these filters.</p>}<div className="ops-pagination"><span>{rows.length} records · Page {page} of {pages}</span><button disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button><button disabled={page>=pages} onClick={()=>setPage(page+1)}>Next</button></div>
 {tx&&<div className="ops-detail"><div className="ops-section-head"><h2>Payment detail</h2><button onClick={()=>setSelected("")}>Close details</button></div><dl className="ops-dl">{Object.entries({Reference:tx.id,Order:tx.orderRef,Method:tx.methodDetail,Status:tx.status,Observed:tx.date+" "+tx.time,"Gross / fee / net":[tx.amount,tx.fee,tx.net].map(v=>formatCurrency(v)).join(" / "),Channel:tx.channel,Reconciliation:"No processor statement attached"}).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>}</>}</section>;
}
