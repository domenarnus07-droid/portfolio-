"use client";

import { useI18n } from "@/lib/i18n";
import { chat } from "@/lib/signals";
import { Chat } from "./icons";

export function ChatButton({ onPick }: { onPick?: () => void }) {
  const { t } = useI18n();
  return (
    <button type="button" className="side-chat" onClick={() => { onPick?.(); chat.send(); }}>
      <Chat /> {t.chatbot.open}
    </button>
  );
}
