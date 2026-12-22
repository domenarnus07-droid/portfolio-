"use client";

// Edini lebdeči gumb na strani. Okno klepeta se naloži šele ob prvem kliku.
import { useState } from "react";
import dynamic from "next/dynamic";
import { useI18n } from "@/lib/i18n";
import { useFloatingVisible } from "@/lib/useFloatingVisible";
import { Chat } from "./icons";

const ChatPanel = dynamic(() => import("./ChatPanel").then((m) => m.ChatPanel), { ssr: false });

export function ChatBot() {
  const { t } = useI18n();
  const visible = useFloatingVisible();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      {!open && (
        <button type="button" className={`chat-fab ${visible ? "is-on" : ""}`} aria-label={t.chatbot.open}
          tabIndex={visible ? 0 : -1} aria-hidden={!visible}
          onClick={() => { setLoaded(true); setOpen(true); }}>
          <Chat />
        </button>
      )}
      {loaded && <ChatPanel open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
