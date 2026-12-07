"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SandboxCredential } from "@/lib/merchant/developer-store.mjs";
import { merchantRequest } from "./merchant-request";

export function DeveloperCredentials({ kind, credentials, apiKeyCreationEnabled = false }: { kind: SandboxCredential["kind"]; credentials: SandboxCredential[]; apiKeyCreationEnabled?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [issued, setIssued] = useState("");
  const webhook = kind === "webhook";
  const creationBlocked = !webhook && !apiKeyCreationEnabled;

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    setBusy(true); setError(""); setIssued("");
    try {
      const result = await merchantRequest(webhook ? "generate-webhook" : "generate-api-key", Object.fromEntries(new FormData(form)));
      if (!result.secret) throw Error("The credential was not returned.");
      setIssued(result.secret); form.reset(); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not generate."); }
    finally { setBusy(false); }
  }

  async function revoke(id: string) {
    if (busy || !window.confirm("Revoke this sandbox credential?")) return;
    setBusy(true); setError(""); setIssued("");
    try { await merchantRequest("revoke-credential", { id }); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not revoke."); }
    finally { setBusy(false); }
  }

  return <section className="merchant-credentials rounded-xl border border-border bg-card p-5 sm:p-6">
    <h2 className="font-medium">{webhook ? "Sandbox webhooks (whsec_test_)" : "Sandbox API keys (cp_test_)"}</h2>
    <p className="mt-2 text-sm text-muted-foreground">{webhook ? "Register a test endpoint and generate a sandbox signing secret (whsec_test_ prefix). Live event delivery is not enabled yet." : "Generate a sandbox test key (cp_test_ prefix). Live production API keys and payment processing are not enabled yet."}</p>
    {creationBlocked && (
      <div role="status" className="mt-4 border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
        Business verification and admin approval are required before you can generate an API key.
      </div>
    )}
    <form onSubmit={generate} className="merchant-key-form mt-5 grid max-w-xl gap-3">
      <Label htmlFor="credential-label">Label</Label>
      <Input id="credential-label" name="label" required maxLength={80} autoComplete="off" disabled={creationBlocked || busy} />
      {webhook && <><Label htmlFor="credential-endpoint">HTTPS endpoint</Label><Input id="credential-endpoint" name="endpoint" type="url" required maxLength={1000} placeholder="https://example.com/webhook" /></>}
      <Button type="submit" className="w-fit rounded-full" disabled={creationBlocked || busy}>{webhook ? "Generate webhook" : "Generate API key"}</Button>
    </form>
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    {issued && <div role="status" className="mt-4 border border-border p-3 text-sm"><p>Copy this secret now. It is shown only once.</p><code className="mt-2 block break-all">{issued}</code><Button type="button" variant="outline" className="mt-2" onClick={() => setIssued("")}>Hide secret</Button></div>}
    <ul className="mt-6 divide-y divide-border">{credentials.filter(item => item.kind === kind).map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><div className="min-w-0"><p className="break-words font-medium">{item.label} (ending {item.suffix})</p>{item.endpoint && <p className="break-all text-muted-foreground">{item.endpoint}</p>}</div><Button type="button" variant="outline" disabled={busy} onClick={() => revoke(item.id)}>Revoke</Button></li>)}</ul>
  </section>;
}
