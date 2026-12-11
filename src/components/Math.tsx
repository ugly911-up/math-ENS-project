import { Fragment, useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

function render(t: string, block: boolean) {
  // virgule décimale française : 0,5 → 0{,}5 (évite l'espace typographique après la virgule)
  const src = t.replace(/(\d),(\d)/g, "$1{,}$2");
  return katex.renderToString(src, { throwOnError: false, displayMode: block, output: "htmlAndMathml", strict: "ignore" });
}

/** Formule en ligne. */
export function M({ t }: { t: string }) {
  const html = useMemo(() => render(t, false), [t]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Formule centrée (défile horizontalement sur mobile si trop large). */
export function MB({ t }: { t: string }) {
  const html = useMemo(() => render(t, true), [t]);
  return <div className="math-block my-2 overflow-x-auto overflow-y-hidden" tabIndex={0} role="group" aria-label="Formule" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Texte français avec formules inline entre $…$. Ex : <Tx t="Soit $F'(x)=f(x)$." /> */
export function Tx({ t }: { t: string }) {
  const parts = t.split("$");
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>{i % 2 === 1 ? <M t={p} /> : p}</Fragment>
      ))}
    </>
  );
}
