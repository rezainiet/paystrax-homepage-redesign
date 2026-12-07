"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { PaystraxBrandLockup } from "@/components/marketing/BrandSignature";
import { post } from "@/components/admin/catalog";

export default function AdminLogin(){
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);setError("");
    try {await post("/api/admin/login",{email:form.get("email"),password:form.get("password")});window.location.replace("/admin");}
    catch(e){setError(e instanceof Error?e.message:"Sign-in failed.");setBusy(false);}
  }
  return <div className="cp-ops"><main className="ops-signin"><section className="ops-login-panel"><Link className="ops-wordmark" href="/"><PaystraxBrandLockup surface="light" size="md"/></Link><div className="ops-login-heading"><p className="ops-overline">Operations console</p><h1>Administrator sign-in</h1><p>Use your provisioned operations account to continue.</p></div><form onSubmit={submit}><label>Email address<input autoComplete="username" type="email" name="email" required /></label><label>Password<input autoComplete="current-password" type="password" name="password" required /></label>{error && <p role="alert" className="ops-error">{error}</p>}<button type="submit" className="ops-primary" disabled={busy}>{busy?"Signing in…":"Sign in"} <ArrowRight size={16} aria-hidden="true"/></button></form><p className="ops-lock"><ShieldCheck size={15} aria-hidden="true"/> Access is logged and restricted by role.</p><Link href="/" className="ops-textlink">Return to public website</Link></section></main></div>;
}
