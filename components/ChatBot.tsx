"use client";

// Klepet brez lebdečega gumba: odpre se iz stranskega stolpca, menija ali
// iskalnika. Okno se naloži šele ob prvi rabi.
import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { chat } from "@/lib/signals";

const ChatPanel = dynamic(() => import("./ChatPanel").then((m) => m.ChatPanel), { ssr: false });

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => chat.on(() => {
    setLoaded(true);
    setOpen(true);
  }), []);

  return loaded ? <ChatPanel open={open} onClose={close} /> : null;
}
