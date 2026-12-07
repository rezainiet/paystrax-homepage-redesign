"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Activity, ArrowRight, Bell, BookOpen, Building2, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock, CreditCard, FileText, Landmark, LayoutDashboard, Mail, Menu, PanelLeftClose, PanelLeftOpen, Palette, Plug, RefreshCw, Search, ShieldCheck, UsersRound, Settings, WifiOff, X } from "lucide-react";
import { PaystraxBrandMark } from "@/components/marketing/BrandSignature";
import { moduleUrl, modules, post, request, type AdminUser } from "./catalog";
import { BrandDesk, type BrandState } from "./BrandDesk";
import { ApplicationDesk, type ApplicationSnapshot, TransactionDesk } from "./Records";
import { ContactsCampaignsDesk } from "./ContactsCampaignsDesk";
import { EmailTemplatesDesk } from "./EmailTemplatesDesk";

import { AdvisorLimits } from "./AdvisorLimits";
import { AdvisorProviderSettings } from "./AdvisorProviderSettings";
import { SupportSettings } from "./SupportSettings";
import { SupportInbox } from "./SupportInbox";
const icons = [LayoutDashboard, Building2, Mail, CreditCard, Landmark, ShieldCheck, Palette, BookOpen, FileText, Plug, Activity, CircleHelp, UsersRound, Settings];
const descriptions:Record<string,string> = {
 overview:"Monitor incoming merchant work, publishing activity and provider availability.",
 merchants:"Triage submitted applications and maintain their internal review status.",
 contacts:"Manage first-party contacts, explicit marketing consent, suppression, campaign drafts and dry-run jobs.",
 transactions:"Inspect payment references, amounts and processing outcomes.",
 settlements:"Check the source and availability of settlement and reconciliation records.",
 risk:"Review the availability of verification and monitoring feeds.",
 brand:"Prepare public identity, appearance and content changes for review.",
 advisor:"Manage published answers and monitor advisor request usage.",
 "email-templates":"Compose branded transactional and marketing email templates with sanitized blocks, allowlisted placeholders, revisions and event bindings.",
 integrations:"Inspect service configuration and upstream data availability.",
 audit:"Review administrator activity recorded by the operations store.",
 support:"Read merchant conversations and respond from the operations desk.",
 settings:"Manage the public contact options for merchant support.",
 access:"Inspect the permissions and session controls for your account."
};
function Section({title,action,children}:{title:string;action?:ReactNode;children:ReactNode}){
 return <section className="ops-section"><div className="ops-section-head"><h2>{title}</h2>{action}</div>{children}</section>;
}
function statusTone(status: string): "ok" | "warn" | "off" | "info" {
 const s = status.toLowerCase();
 if (["offline", "unavailable", "disabled", "unconfigured", "dry-run only"].includes(s)) return "off";
 if (["paused", "intake only", "awaiting review", "pending"].includes(s)) return "warn";
 if (["knowledge base", "viewer", "editor", "publisher", "operator managed"].includes(s)) return "info";
 return "ok";
}
function SourceRow({name,detail,status}:{name:string;detail:string;status:string}){
 const tone = statusTone(status);
 const Icon = tone === "off" ? WifiOff : tone === "warn" ? Clock : CheckCircle2;
 return <div className="ops-source"><div><strong>{name}</strong><p>{detail}</p></div><span className={`ops-tag is-${tone}`}>{tone !== "info" && <Icon size={12} aria-hidden="true" />}<span>{status}</span></span></div>;
}
export function Operations({section,user,advisorMode,advisorModel,mailTransport,rate}:{section:string;user:AdminUser;advisorMode:string;advisorModel:string;mailTransport:string;rate:number}){
 const [brand,setBrand]=useState<BrandState|null>(null);
 const [app,setApp]=useState<ApplicationSnapshot|null>(null);
 const [error,setError]=useState(""); const [busy,setBusy]=useState(true);
 const [collapsed,setCollapsed]=useState(false); const [drawer,setDrawer]=useState(false);
 const [query,setQuery]=useState(""); const [notice,setNotice]=useState(false);
 const mobileMenuBtnRef = useRef<HTMLButtonElement>(null);
 const closeDrawer = useCallback(() => {
   setDrawer(false);
   window.requestAnimationFrame(() => mobileMenuBtnRef.current?.focus());
 }, []);
 const current = modules.find(m=>m.id===section)!;
 const refresh=useCallback(async()=>{
   setBusy(true);setError("");
   try{const [state,applications]=await Promise.all([request<BrandState>("/api/admin/brand"),request<ApplicationSnapshot>("/api/admin/applications")]);setBrand(state);setApp(applications);}
   catch(e){setError(e instanceof Error?e.message:"Could not load operations data.");}
   finally{setBusy(false);}
 },[]);
 useEffect(()=>{void refresh();},[refresh]);
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==="Escape"){if(drawer)closeDrawer();setNotice(false);setQuery("");}};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[drawer,closeDrawer]);
 const openApps=app?.applications.filter(a=>a.status!=="Closed").length;
 const changed=brand&&JSON.stringify(brand.draft)!==JSON.stringify(brand.published);
 const advisorLabel = advisorMode==="gemini"?"Gemini direct":advisorMode==="openrouter"?"OpenRouter (free tier)":advisorMode==="paused"?"Paused":"Knowledge base";
 const activity=(limit:number)=>brand?.audit.length?<ol className="ops-activity">{brand.audit.slice(0,limit).map((a,i)=><li key={i}><span className="ops-bullet"/><div><strong>{a.action}</strong><small>{a.actor}</small></div><time dateTime={a.at}>{new Date(a.at).toLocaleString()}</time></li>)}</ol>:<p className="ops-empty">No administrator activity recorded.</p>;
 const navResults=modules.filter(m=>m.label.toLowerCase().includes(query.trim().toLowerCase()));
 const logo=brand?.published.assets.compactMark;
 return <div className="cp-ops"><div className={"ops-layout"+(collapsed?" ops-collapsed":"")}>
 <a className="ops-skip" href="#operations-main">Skip to main content</a>
 {drawer&&<button className="ops-scrim" aria-label="Close navigation" onClick={closeDrawer}/>}
 <aside className={"ops-side"+(drawer?" is-open":"")} aria-label="Operations navigation">
 <Link href="/admin" className="ops-wordmark">{logo?<img src={logo} alt="" width="32" height="32"/>:<PaystraxBrandMark inverted/>}<span>{brand?.published.name||"PayStrax"}</span></Link>
 <button className="ops-mobile-close" onClick={closeDrawer} aria-label="Close navigation"><X size={18} aria-hidden="true"/></button>
 <div className="ops-side-caption">Operations console</div>
 <nav>{["Operations","Publishing","Administration"].map(group=><details key={group} open><summary><span>{group}</span><ChevronDown size={12} aria-hidden="true"/></summary>{modules.filter(m=>m.group===group).map(m=>{const Icon=icons[modules.indexOf(m)];return <Link key={m.id} href={moduleUrl(m.id)} title={m.label} aria-label={m.label} aria-current={section===m.id?"page":undefined} onClick={()=>setDrawer(false)}><Icon size={17} aria-hidden="true"/><span>{m.label}</span></Link>;})}</details>)}</nav>
 <button className="ops-collapse" onClick={()=>setCollapsed(!collapsed)} aria-label={collapsed?"Expand sidebar":"Collapse sidebar"}>{collapsed?<PanelLeftOpen size={18} aria-hidden="true"/>:<PanelLeftClose size={18} aria-hidden="true"/>}<span>Collapse sidebar</span></button>
 </aside><div className="ops-body"><header className="ops-top"><button ref={mobileMenuBtnRef} className="ops-mobile-menu" onClick={()=>setDrawer(true)} aria-label="Open navigation"><Menu size={19} aria-hidden="true"/></button><nav aria-label="Breadcrumb"><Link href="/admin">Console</Link><ChevronRight size={13} aria-hidden="true"/><span>{current.label}</span></nav>
 <div className="ops-search"><Search size={15}/><input aria-label="Find an operations page" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a page"/>{query&&<div className="ops-pop">{navResults.map(item=><Link key={item.id} href={moduleUrl(item.id)} onClick={()=>setQuery("")}>{item.label}</Link>)}{!navResults.length&&<p>No matching pages.</p>}</div>}</div>
 <div className="ops-notices"><button className="ops-icon" aria-expanded={notice} aria-label="Open notifications" onClick={()=>setNotice(!notice)}><Bell size={17}/></button>{notice&&<div className="ops-pop"><strong>Notifications</strong>{changed?<Link href="/admin/brand">Brand draft awaiting review</Link>:<p>No pending brand changes.</p>}<Link href="/admin/merchants">{openApps??"—"} open applications</Link></div>}</div>
 <Link className="ops-avatar" href="/admin/access" aria-label="Account and session settings">{user.email.slice(0,1).toUpperCase()}</Link></header>
 <main id="operations-main" className="ops-main"><div className="ops-page-head"><div><p className="ops-overline">{current.group}</p><h1>{section==="overview"?"Operations overview":current.label}</h1><p>{descriptions[section]}</p></div><button className="ops-reload" aria-label="Refresh operations data" disabled={busy} onClick={()=>void refresh()}><RefreshCw size={15}/>Refresh</button></div>
 {error&&<p role="alert" className="ops-error">{error}</p>}
 {busy&&!brand&&<p role="status">Loading operations data…</p>}
 {brand&&app&& <>
 {section==="overview"&&<><div className="ops-metrics">{[["Open applications",openApps,"Merchant intake"],["Published revisions",brand.versions.length,"Brand history"],["Advisor requests",app.usage.today,"Today"],["Payment feed","Offline","Provider connection required"]].map(([label,value,sub])=><div key={String(label)}><p>{label}</p><b>{value}</b><small>{sub}</small></div>)}</div><div className="ops-split"><Section title="Work queues"><Link className="ops-work" href="/admin/merchants"><Building2/><div><strong>Merchant intake</strong><small>{openApps} applications open for review</small></div><ArrowRight/></Link><Link className="ops-work" href="/admin/contacts"><Mail/><div><strong>Contacts &amp; campaigns</strong><small>First-party directory, consent and dry-run drafts</small></div><ArrowRight/></Link><Link className="ops-work" href="/admin/email-templates"><FileText/><div><strong>Email Templates</strong><small>Drag-and-drop builder, placeholders and event bindings</small></div><ArrowRight/></Link><Link className="ops-work" href="/admin/brand"><Palette/><div><strong>Publishing review</strong><small>{changed?"Draft differs from the published brand":"Published brand matches the draft"}</small></div><ArrowRight/></Link><Link className="ops-work" href="/admin/integrations"><Plug/><div><strong>Provider connections</strong><small>Inspect availability and dependencies</small></div><ArrowRight/></Link></Section><Section title="Service availability"><SourceRow name="Payment processor" detail="Transaction and settlement feeds" status="Offline"/><SourceRow name="Payment Advisor" detail="Configured response source" status={advisorLabel}/><SourceRow name="Merchant intake" detail="Persisted application records" status="Available"/><SourceRow name="Marketing delivery" detail="Isolated from OTP auth mail; dry-run only by default" status="Disabled"/></Section></div><Section title="Recent activity" action={<Link href="/admin/audit">View audit log →</Link>}>{activity(5)}</Section></>}
 {section==="merchants"&&<ApplicationDesk data={app} user={user} refresh={refresh}/>}
 {section==="contacts"&&<ContactsCampaignsDesk user={user}/>}
 {section==="transactions"&&<TransactionDesk user={user}/>}
 {section==="settlements"&&<Section title="Settlement reconciliation"><SourceRow name="Payout schedule" detail="No settlement calendar has been supplied by a processor." status="Unavailable"/><SourceRow name="Settlement batches" detail="Pending and completed batches require a settlement-detail feed." status="Unavailable"/><SourceRow name="Fees and reconciliation" detail="Contracted fees, currency totals and bank statements are unavailable." status="Unavailable"/></Section>}
 {section==="risk"&&<Section title="Review queues"><SourceRow name="Merchant verification" detail="The intake queue stores submitted business details. KYB decisions require an identity provider and an authorized reviewer." status="Intake only"/><SourceRow name="Chargebacks and disputes" detail="A dispute event feed and case management integration are required." status="Unavailable"/><SourceRow name="Transaction monitoring" detail="No live risk events or alert rules are connected." status="Unavailable"/><Link className="ops-inline" href="/admin/merchants">Open merchant intake <ArrowRight size={14}/></Link></Section>}
 {(section==="brand"||section==="advisor")&&<>{section==="advisor"&&<div className="ops-metrics">{[["Response source",advisorLabel],["Requests today",app.usage.today],["Provider requests today",app.usage.providerRequests],["Daily provider cap",app.usage.dailyProviderCap]].map(([l,v])=><div key={l}><p>{l}</p><b>{v}</b></div>)}</div>}<BrandDesk key={section} state={brand} onChange={setBrand} user={user} advisorOnly={section==="advisor"}/></>}
 {section==="settings"&&<SupportSettings state={brand} user={user} onChange={setBrand}/>}
 {section==="advisor"&&<><AdvisorProviderSettings user={user}/><AdvisorLimits user={user}/></>}
 {section==="email-templates"&&<EmailTemplatesDesk user={user}/>}
 {section==="integrations"&&<Section title="Integration register"><SourceRow name="Payment processor" detail="Transaction ingestion, authorizations and captures require a contracted provider." status="Offline"/><SourceRow name="Settlement reporting" detail="Bank and processor statements are required for reconciliation." status="Offline"/><SourceRow name="Payment Advisor" detail={"Active runtime: "+advisorModel+". Server-side request limit: "+rate+" per configured window. Free allowlist only."} status={advisorLabel}/><SourceRow name="Transactional email" detail="Email OTP verification, password reset, and password-change confirmation." status={mailTransport==="capture"?"Local capture":mailTransport==="unconfigured"?"Unconfigured":mailTransport}/><SourceRow name="Marketing campaign transport" detail="Strictly separate from transactional auth mail; requires dedicated provider and per-campaign publisher activation." status="Dry-run only"/><SourceRow name="Payment webhooks" detail="No signed payment event receiver is configured." status="Unavailable"/></Section>}
 {section==="audit"&&<Section title="Administrator activity">{activity(100)}</Section>}
 {section==="support"&&<SupportInbox user={user}/>}
 {section==="access"&&<Section title="Current administrator"><SourceRow name={user.email} detail="Provisioned operations identity" status={user.role}/><SourceRow name="Brand permissions" detail={user.role==="viewer"?"Inspect brand, audit and intake records.":user.role==="editor"?"Create drafts, upload assets and review merchant intake.":"Edit content and publish drafts prepared by another administrator."} status="Role enforced"/><SourceRow name="Account provisioning" detail="The server operator provisions and revokes access using the administrator CLI." status="Operator managed"/><button className="ops-inline" onClick={async()=>{try{await post("/api/admin/logout",{});window.location.replace("/admin/login");}catch(e){setError(e instanceof Error?e.message:"Sign-out failed.");}}}>Sign out of this session <ArrowRight size={14}/></button></Section>}
 </>}</main><footer className="ops-footer"><span>Operations console</span><Link href="/"><CircleHelp size={13}/> Public website</Link></footer></div></div></div>;
}
