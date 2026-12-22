// Majhni gradniki za prikaz kode z obarvano sintakso.
import type { ReactNode } from "react";

// ["React", "Vite"]
export function CodeList({ items }: { items: string[] }) {
  return (
    <span className="font-mono">
      <span className="tok-cmt" aria-hidden="true">[</span>
      {items.map((item, i) => (
        <span key={item}>
          <span className="whitespace-nowrap">
            <span className="tok-str"><span aria-hidden="true">&quot;</span>{item}<span aria-hidden="true">&quot;</span></span>
            {i < items.length - 1 && <span className="tok-cmt">,</span>}
          </span>
          {i < items.length - 1 && " "}
        </span>
      ))}
      <span className="tok-cmt" aria-hidden="true">]</span>
    </span>
  );
}

// Okno urejevalnika z imenom datoteke.
export function Panel({ file, className = "", children }: { file: string; className?: string; children: ReactNode }) {
  return (
    <div className={`panel ${className}`}>
      <p className="panel-bar">{file}</p>
      <div className="code">{children}</div>
    </div>
  );
}
