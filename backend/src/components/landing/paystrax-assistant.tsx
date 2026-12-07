"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ArrowUp, MessageSquare, RotateCcw, X } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import type { ResolvedAdvisorAction } from "@/lib/ai/actions";
import { MERCHANT_TELEGRAM } from "@/lib/merchant/support-channel";
import { cn } from "@/lib/utils";

type Message = { role: "user" | "assistant"; text: string; actions?: ResolvedAdvisorAction[] };

const suggestions = ["What does PayStrax do?", "How do I apply for a merchant account?", "Which industries do you support?", "How do I create a sandbox API key?"];

export function PaystraxAssistant({ dashboard = false }: { dashboard?: boolean }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const request = useRef<AbortController>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (open && messages.length) endRef.current?.scrollIntoView({ block: "nearest" }); }, [messages, open]);
  useEffect(() => () => request.current?.abort(), []);

  async function send(value: string) {
    const text = value.trim();
    if (!text || request.current && !request.current.signal.aborted) return;
    setInput("");
    const sensitive = /\b(?:\d[ -]*?){13,19}\b|\b(?:password|private key|cvv|verification code)\s*(?:is|:|=)\s*\S+/i.test(text);
    if (sensitive) {
      setMessages(current => [...current, { role: "user", text: "[Sensitive information hidden]" }, { role: "assistant", text: "Keep passwords, payment details, private keys and identity documents out of chat." }]);
      return;
    }
    const outgoing: Message = { role: "user", text };
    const history = [...messages, outgoing];
    setMessages(history);
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    try {
      const response = await fetch("/api/ai-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: history.slice(-15).map(message => ({ role: message.role, content: message.text.slice(0, 1200) })),
          context: { page: dashboard ? "merchant-review" : "home" },
        }),
      });
      const data = await response.json();
      if (typeof data.answer !== "string" || !data.answer.trim()) throw new Error("Missing reply");
      setMessages(current => [...current, { role: "assistant", text: data.answer, actions: Array.isArray(data.actions) ? data.actions : [] }]);
    } catch {
      if (!controller.signal.aborted) setMessages(current => [...current, { role: "assistant", text: "The assistant is unavailable. Please try again shortly." }]);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending(false);
      }
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); send(input); }
  return <><Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger asChild><button type="button" aria-label="Open PayStrax Assistant" className={cn(
      "paystrax-chat-trigger z-40 flex shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground",
      dashboard ? "size-9 lg:fixed lg:size-14 lg:shadow-xl" : "fixed size-14 shadow-xl",
    )}><MessageSquare className={dashboard ? "size-4 lg:size-5" : "size-5"} strokeWidth={1.5} /></button></Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/20 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
      <Dialog.Content className="paystrax fixed inset-x-0 bottom-0 z-50 flex h-[min(620px,90dvh)] flex-col overflow-hidden rounded-t-2xl border border-foreground/15 bg-background text-foreground shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-4 sm:inset-x-auto sm:bottom-8 sm:right-8 sm:w-[400px] sm:rounded-xl">
        <header className="flex items-center gap-3 border-b border-foreground/10 px-5 py-4"><div className="flex size-10 items-center justify-center border border-foreground/15"><MessageSquare className="size-4" /></div><div className="min-w-0 flex-1"><Dialog.Title className="text-sm font-medium">PayStrax Assistant</Dialog.Title><Dialog.Description className="text-xs text-muted-foreground">Payment guidance</Dialog.Description></div><button type="button" aria-label="Restart conversation" title="Restart conversation" onClick={() => { request.current?.abort(); setMessages([]); setInput(""); setPending(false); }} className="flex size-10 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"><RotateCcw className="size-4" /></button><Dialog.Close aria-label="Close assistant" className="flex size-10 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"><X className="size-4" /></Dialog.Close></header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6" aria-label="Conversation"><div className="flex flex-col gap-4"><div><h2 className="font-display text-3xl">How can we help?</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Explore payments, products, and solutions for your business.</p><a className="mt-3 inline-block text-sm font-medium underline underline-offset-4" href={MERCHANT_TELEGRAM} target="_blank" rel="noopener noreferrer">Contact support on Telegram</a></div>{messages.length === 0 && <div className="mt-3 flex flex-col items-start gap-2">{suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => send(suggestion)} className="min-h-10 border border-foreground/15 px-3 py-2 text-left text-sm transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground">{suggestion}</button>)}</div>}
          <div role="log" aria-live="polite" aria-relevant="additions" className="flex flex-col gap-4">{messages.map((message, index) => <div key={index} className={`max-w-[90%] break-words whitespace-pre-line text-sm leading-relaxed ${message.role === "user" ? "self-end bg-foreground px-4 py-3 text-background" : "self-start border border-foreground/10 bg-foreground/[0.02] px-4 py-3"}`}><p>{message.text}</p>{message.actions?.map(action => {
            if (action.kind === "drawer") return <a key={action.id} href="/app/apply/" className="mt-3 flex items-center gap-2 text-left font-medium underline underline-offset-4">{action.label}<ArrowRight className="size-3 shrink-0" /></a>;
            const href = action.id === "contact_support" ? MERCHANT_TELEGRAM : action.href;
            return href && <a key={action.id} href={href} onClick={() => setOpen(false)} className="mt-3 flex items-center gap-2 font-medium underline underline-offset-4">{action.id === "contact_support" ? "Contact support on Telegram" : action.label}<ArrowRight className="size-3 shrink-0" /></a>;
          })}</div>)}</div>{pending && <p role="status" className="text-xs text-muted-foreground">Preparing a reply…</p>}<div ref={endRef}/></div></div>
        <div className="border-t border-foreground/10 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]"><form onSubmit={submit} className="flex items-center gap-2 border border-foreground/20 pl-3"><label htmlFor="assistant-message" className="sr-only">Message PayStrax Assistant</label><input id="assistant-message" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault(); }} placeholder="Ask about PayStrax" autoComplete="off" maxLength={500} className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none placeholder:text-muted-foreground sm:text-sm"/><button type="submit" disabled={pending || !input.trim()} aria-label="Send message" className="m-1 flex size-10 items-center justify-center bg-foreground text-background disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"><ArrowUp className="size-4" /></button></form></div>
      </Dialog.Content></Dialog.Portal>
  </Dialog.Root>
  </>;
}
