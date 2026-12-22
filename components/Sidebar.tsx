// Stranski stolpec na širokem zaslonu. Na ožjem je isto drevo v meniju glave.
import { BuildInfo } from "./BuildInfo";
import { ChatButton } from "./ChatButton";
import { FileTree } from "./FileTree";

export function Sidebar() {
  return (
    <aside className="side">
      <FileTree />
      <div>
        <ChatButton />
        <div className="border-t border-border px-5 py-3"><BuildInfo /></div>
      </div>
    </aside>
  );
}
