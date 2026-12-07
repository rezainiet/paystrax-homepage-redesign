"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { merchantRequest } from "./merchant-request";

export function AccountForm({ action, onComplete }: { action: "support" | "change-password"; onComplete?: () => void }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<{ text: string; error?: boolean }>();
  const support = action === "support";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setStatus(undefined);
    try {
      const data = await merchantRequest(action, Object.fromEntries(new FormData(form)));
      if (support && !data.id) throw new Error("Couldn’t send this request. Please try again.");
      if (!onComplete && data.message) setStatus({ text: data.message });
      form.reset();
      router.refresh();
      onComplete?.();
    } catch (error) {
      setStatus({ error: true, text: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setPending(false);
    }
  }

  return <form onSubmit={submit} className="flex min-w-0 flex-col gap-5">
    {support ? <>
      <div className="grid gap-2"><Label htmlFor="support-subject">Subject</Label><Input id="support-subject" name="subject" maxLength={120} required className="h-11 rounded-none text-base" /></div>
      <div className="grid gap-2"><Label htmlFor="support-message">Message</Label><textarea id="support-message" name="message" minLength={1} maxLength={3000} required rows={4} className="w-full border border-border bg-background px-3 py-2 text-base" /></div>
    </> : <>
      <div className="grid gap-2"><Label htmlFor="current-password">Current password</Label><Input id="current-password" name="currentPassword" type="password" autoComplete="current-password" maxLength={256} required className="h-11 rounded-none text-base" /></div>
      <div className="grid gap-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" name="newPassword" type="password" autoComplete="new-password" minLength={14} maxLength={256} required className="h-11 rounded-none text-base" /></div>
    </>}
    {status && <p role={status.error ? "alert" : "status"} className={status.error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>{status.text}</p>}
    <Button type="submit" disabled={pending} className="w-fit rounded-full">{support ? "Send request" : "Change password"}</Button>
  </form>;
}
