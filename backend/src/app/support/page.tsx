"use client";

import React, { useState } from "react";
import { Send, Clock } from "lucide-react";
import { PageHeader, Button, StatusBadge } from "@/components/ui/Primitives";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

interface Message {
  id: string;
  sender: "team" | "merchant";
  author: string;
  text: string;
  time: string;
}

const QUICK_TOPICS = [
  "Request live SEPA IBAN activation",
  "Activate iDEAL / Bancontact APM",
  "Shopify managed app connection",
  "Increase API rate limit",
];

export default function SupportPage() {
  const { showToast } = useWorkspace();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m1",
      sender: "team",
      author: "PayStrax Merchant Operations",
      text: "Use this sample ticket to try a conversation. Sign in to your merchant account to send an actual support request.",
      time: "Today · 09:00 CET",
    },
  ]);
  const [draft, setDraft] = useState("");

  const sendMessage = (textToSend?: string) => {
    const content = (textToSend ?? draft).trim();
    if (!content) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `m_${Date.now()}`,
        sender: "merchant",
        author: "Atelier Nordique SAS",
        text: content,
        time: "Just now",
      },
    ]);
    if (!textToSend) setDraft("");
    showToast("Message added to the sample conversation", "success");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support"
        description="Preview a support conversation using sample information."
        bordered
      />

      {/* Split Support Workspace: Left Ticket Meta & Quick Topics | Right Unobstructed Thread */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <aside className="lg:col-span-4 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[12px] font-semibold text-[#0C1116]">
                Ticket #CP-4082
              </span>
              <StatusBadge label="Open" tone="brand" subtle={false} />
            </div>

            <div className="flex items-start gap-2.5 rounded-md border border-[#E6E8EC] bg-[#F7F8F9] p-3 text-[12.5px]">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#525B66]" />
              <div>
                <p className="font-medium text-[#0C1116]">Sample conversation</p>
                <p className="mt-0.5 text-[#7F8895]">Messages here last for this visit.</p>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#E6E8EC] pt-5">
            <p className="text-[12px] font-semibold text-[#0C1116]">Quick topics</p>
            <div className="flex flex-col gap-1.5">
              {QUICK_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => sendMessage(topic)}
                  className="rounded-md border border-[#E6E8EC] px-3 py-2 text-left text-[12.5px] font-medium text-[#4E5764] hover:border-[#CFD4DC] hover:bg-[#F7F8F9] hover:text-[#0C1116] cursor-pointer"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="lg:col-span-8 lg:border-l lg:border-[#E6E8EC] lg:pl-8 flex flex-col">
          <div className="min-h-[340px] max-h-[460px] overflow-y-auto space-y-4 pb-6">
            {messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.sender === "merchant"
                    ? "ml-auto max-w-xl rounded-lg border border-[#C1DCE3] bg-[#EEF6F8]/70 px-4 py-3"
                    : "mr-auto max-w-xl rounded-lg border border-[#E6E8EC] bg-[#FAFBFB] px-4 py-3"
                }
              >
                <div className="flex items-center justify-between gap-3 text-[11.5px]">
                  <span className="font-semibold text-[#0C1116]">{m.author}</span>
                  <span className="text-[#7F8895]">{m.time}</span>
                </div>
                <p className="mt-1.5 text-[13.5px] leading-5.5 text-[#0C1116]">{m.text}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E6E8EC] pt-4">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
              <textarea
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Write a message... (Enter to send, Shift+Enter for new line)"
                className="w-full resize-none rounded-md border border-[#D5D9DF] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0C1116] placeholder:text-[#7F8895] focus:border-[#0A586B] focus:outline-none"
              />
              <Button
                variant="primary"
                size="lg"
                onClick={() => sendMessage()}
                disabled={!draft.trim()}
                className="sm:shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
