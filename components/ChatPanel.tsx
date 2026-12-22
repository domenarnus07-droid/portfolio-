"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useI18n } from "@/lib/i18n";
import { Close, Send } from "./icons";

type Msg = { role: "user" | "assistant"; content: string };

export function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang } = useI18n();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages, loading]);

  useEffect(() => {
    if (!open) return;
    field.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    let reply = t.chatbot.error;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, lang }),
      });
      const data = await res.json();
      if (res.ok && data.reply) reply = data.reply;
    } catch {}
    setMessages((m) => [...m, { role: "assistant", content: reply }]);
    setLoading(false);
  }

  if (!open) return null;

  return (
    <div className="chat-panel" role="dialog" aria-label={t.chatbot.name}>
      <div className="flex items-center justify-between gap-3 border-b border-border py-3 pl-4 pr-2">
        <div>
          <p className="font-mono font-semibold">{t.chatbot.name}</p>
          <p className="text-sm text-muted">{t.chatbot.sub}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t.chatbot.close} className="icon-btn border-transparent"><Close /></button>
      </div>
      <div ref={list} className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4" role="log" aria-live="polite">
        <p className="chat-msg">{t.chatbot.greeting}</p>
        {messages.map((m, i) => (
          <p key={i} className={`chat-msg ${m.role === "user" ? "is-user" : ""}`}>{m.content}</p>
        ))}
        {loading && <p className="chat-msg text-muted">…</p>}
      </div>
      <form onSubmit={send} className="flex items-center gap-2 border-t border-border p-3">
        <input ref={field} value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} aria-label={t.chatbot.placeholder}
          placeholder={t.chatbot.placeholder} className="field min-w-0 flex-1" />
        <button type="submit" disabled={loading || !input.trim()} aria-label={t.chatbot.send} className="btn btn-primary px-3.5"><Send /></button>
      </form>
    </div>
  );
}
