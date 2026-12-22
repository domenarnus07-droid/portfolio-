// Uvod: ime se natipka kot vrstica kode, nato se zaslon razpre na stran.
// Samo HTML in CSS (globals.css, .intro). Skripta v layout.tsx ga izpusti pri
// ponovnem obisku v isti seji in pri vklopljenem "zmanjšaj gibanje".
export function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <span className="intro-half intro-top" />
      <span className="intro-half intro-bottom" />
      <code className="intro-line">
        <span className="tok-key">const</span> <span className="tok-var">razvijalec</span> ={" "}
        <span className="tok-str">&quot;Domen Arnuš&quot;</span>;
      </code>
    </div>
  );
}
