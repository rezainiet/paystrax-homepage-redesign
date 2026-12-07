export const modules = [
  {id:"overview", label:"Overview", group:"Operations"},
  {id:"merchants", label:"Merchant applications", group:"Operations"},
  {id:"contacts", label:"Contacts & campaigns", group:"Operations"},
  {id:"transactions", label:"Transactions", group:"Operations"},
  {id:"settlements", label:"Settlements", group:"Operations"},
  {id:"risk", label:"Risk & compliance", group:"Operations"},
  {id:"brand", label:"Brand & appearance", group:"Publishing"},
  {id:"advisor", label:"Payment Advisor", group:"Publishing"},
  {id:"email-templates", label:"Email Templates", group:"Publishing"},
  {id:"integrations", label:"Integrations", group:"Administration"},
  {id:"audit", label:"Audit log", group:"Administration"},
  {id:"support", label:"Support inbox", group:"Administration"},
  {id:"access", label:"Access & sessions", group:"Administration"},
  {id:"settings", label:"Settings", group:"Administration"}
];
export const moduleUrl = (id:string) => id === "overview" ? "/admin" : "/admin/" + id;
export type AdminUser = {email:string;role:"viewer"|"editor"|"publisher"};
export async function request<T>(url:string, init?:RequestInit):Promise<T>{
  const response = await fetch(url,{cache:"no-store",...init});
  if(response.status===401 && !url.endsWith("/login")) { window.location.assign("/admin/login"); throw Error("Your session has expired."); }
  const body = await response.json().catch(()=>({}));
  if(!response.ok) throw Error(typeof body.error==="string" ? body.error : "Request failed ("+response.status+").");
  return body as T;
}
export function post<T>(url:string, data:unknown){
  return request<T>(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
}
