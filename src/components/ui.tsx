import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { clamp } from "@/lib/solvers";
import { Tx } from "./Math";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------- Accessibilité / animation ---------- */
export function useReducedMotion() {
  const [r, setR] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const h = () => setR(mq.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return r;
}

/** Lecteur de temps pausable. Jamais lancé automatiquement ; désactivé si « réduire les animations ». */
export function useTimePlayer(tMax: number, seconds = 10) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();
  const tRef = useRef(0);
  tRef.current = t;
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const next = tRef.current + (tMax / seconds) * dt;
      if (next >= tMax) {
        setT(tMax);
        setPlaying(false);
        return;
      }
      setT(next);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, tMax, seconds]);
  const toggle = useCallback(() => {
    if (reduced) return;
    if (!playing && tRef.current >= tMax) setT(0);
    setPlaying((p) => !p);
  }, [playing, reduced, tMax]);
  return { t, setT: (v: number) => setT(clamp(v, 0, tMax)), playing, toggle, reduced, stop: () => setPlaying(false) };
}

export function PlayButton({ player }: { player: ReturnType<typeof useTimePlayer> }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Btn onClick={player.toggle} disabled={player.reduced} aria-pressed={player.playing}>
        {player.playing ? "⏸ Pause" : "▶ Lecture"}
      </Btn>
      {player.reduced && <span className="text-xs text-slate-600">Animation désactivée (préférence système) : utilisez le curseur de temps.</span>}
    </div>
  );
}

/* ---------- Boutons ---------- */
type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "soft" };
export function Btn({ variant = "soft", className, ...p }: BtnProps) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const v = {
    primary: "bg-indigo-700 text-white hover:bg-indigo-800",
    soft: "bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-300",
    ghost: "text-indigo-800 hover:bg-indigo-50",
  }[variant];
  return <button type="button" className={cx(base, v, className)} {...p} />;
}

/* ---------- Cartes & encadrés ---------- */
export function Card({ children, className, title, id }: { children: ReactNode; className?: string; title?: ReactNode; id?: string }) {
  return (
    <section id={id} className={cx("rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6", className)}>
      {title && <h3 className="mb-3 text-lg font-semibold tracking-tight text-slate-900">{title}</h3>}
      {children}
    </section>
  );
}

const CALLOUT = {
  def: ["Définition", "border-indigo-300 bg-indigo-50", "text-indigo-900"],
  thm: ["Théorème", "border-indigo-400 bg-indigo-50", "text-indigo-900"],
  method: ["Méthode", "border-teal-300 bg-teal-50", "text-teal-900"],
  proof: ["Preuve", "border-slate-300 bg-slate-50", "text-slate-800"],
  example: ["Exemple résolu", "border-emerald-300 bg-emerald-50", "text-emerald-900"],
  mistake: ["Erreur fréquente", "border-rose-300 bg-rose-50", "text-rose-900"],
  note: ["Remarque", "border-slate-300 bg-slate-50", "text-slate-800"],
  ext: ["Application complémentaire — hors programme exigible", "border-amber-300 bg-amber-50", "text-amber-900"],
  model: ["Hypothèses et limites du modèle", "border-amber-300 bg-amber-50", "text-amber-900"],
} as const;
export type CalloutKind = keyof typeof CALLOUT;

export function Callout({ kind, title, children }: { kind: CalloutKind; title?: string; children: ReactNode }) {
  const [label, box, text] = CALLOUT[kind];
  return (
    <aside className={cx("my-3 rounded-xl border-l-4 px-4 py-3 text-[0.95rem] leading-relaxed", box, text)}>
      <p className="mb-1 text-xs font-bold uppercase tracking-wider opacity-80">{title ?? label}</p>
      <div className="space-y-2 text-slate-800">{children}</div>
    </aside>
  );
}

/* ---------- Curseurs ---------- */
export interface SliderProps {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
  hint?: string;
}
let sliderId = 0;
export function Slider({ label, value, min, max, step, unit, onChange, hint }: SliderProps) {
  const [id] = useState(() => `sl${++sliderId}`);
  const [draft, setDraft] = useState<string | null>(null);
  const decimals = (String(step).split(".")[1] ?? "").length;
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-800">
          {label}
        </label>
        <span className="flex items-center gap-1 text-sm text-slate-700">
          <input
            aria-label={`Valeur numérique — ${typeof label === "string" ? label : id}`}
            type="text"
            inputMode="decimal"
            className="w-20 rounded-md border border-slate-300 px-1.5 py-0.5 text-right font-mono text-sm"
            value={draft ?? value.toFixed(decimals).replace(".", ",")}
            onFocus={() => setDraft(value.toFixed(decimals).replace(".", ","))}
            onChange={(e) => {
              setDraft(e.target.value);
              const n = parseFloat(e.target.value.replace(",", "."));
              if (Number.isFinite(n)) onChange(clamp(n, min, max));
            }}
            onBlur={() => setDraft(null)}
          />
          {unit && <span className="text-xs text-slate-600">{unit}</span>}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(clamp(parseFloat(e.target.value), min, max))}
        className="mt-1 w-full accent-indigo-700"
      />
      <div className="flex justify-between text-[11px] text-slate-500">
        <span>{min}</span>
        {hint && <span className="text-center">{hint}</span>}
        <span>{max}</span>
      </div>
    </div>
  );
}

export function Controls({ children, onReset, title = "Paramètres" }: { children: ReactNode; onReset?: () => void; title?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-700">{title}</h4>
        {onReset && (
          <Btn onClick={onReset} className="!px-2.5 !py-1 text-xs">
            ↺ Réinitialiser
          </Btn>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </div>
  );
}

export function Readout({ items }: { items: { label: ReactNode; value: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
      {items.map((it, i) => (
        <div key={i} className="rounded-lg border border-slate-200 bg-white px-3 py-2">
          <dt className="text-xs text-slate-600">{it.label}</dt>
          <dd className="font-mono text-sm font-semibold text-slate-900">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Solution cachée & indices progressifs ---------- */
export function Reveal({ label = "Afficher la solution", children }: { label?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      <Btn variant="ghost" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="!px-2">
        {open ? "▾ Masquer la solution" : `▸ ${label}`}
      </Btn>
      {open && <div className="mt-1 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-slate-800">{children}</div>}
    </div>
  );
}

export function Hints({ hints }: { hints: string[] }) {
  const [n, setN] = useState(0);
  return (
    <div className="mt-2">
      {hints.slice(0, n).map((h, i) => (
        <p key={i} className="mb-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm text-slate-800">
          <strong>Indice {i + 1} :</strong> <Tx t={h} />
        </p>
      ))}
      {n < hints.length && (
        <Btn variant="ghost" className="!px-2" onClick={() => setN(n + 1)}>
          💡 {n === 0 ? "Un indice" : "Indice suivant"} ({n}/{hints.length})
        </Btn>
      )}
    </div>
  );
}

/* ---------- Question à choix (rapide / prédiction) ---------- */
export interface QuizDef {
  q: string;
  options: string[];
  correct: number;
  explain: string;
}
export function Quiz({ quiz, label = "Question rapide", onAnswer }: { quiz: QuizDef; label?: string; onAnswer?: (ok: boolean) => void }) {
  const [sel, setSel] = useState<number | null>(null);
  const done = sel !== null;
  return (
    <div className="rounded-xl border border-slate-300 bg-white p-4">
      <p className="mb-1 text-xs font-bold uppercase tracking-wider text-indigo-800">{label}</p>
      <p className="mb-3 font-medium text-slate-900">
        <Tx t={quiz.q} />
      </p>
      <div role="radiogroup" aria-label={quiz.q} className="grid gap-2 sm:grid-cols-2">
        {quiz.options.map((o, i) => {
          const state = !done ? "" : i === quiz.correct ? "border-emerald-600 bg-emerald-50" : i === sel ? "border-rose-500 bg-rose-50" : "opacity-60";
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={sel === i}
              disabled={done}
              onClick={() => {
                setSel(i);
                onAnswer?.(i === quiz.correct);
              }}
              className={cx("rounded-lg border-2 border-slate-300 px-3 py-2 text-left text-sm transition-colors hover:border-indigo-500 disabled:cursor-default", state)}
            >
              <Tx t={o} />
            </button>
          );
        })}
      </div>
      {done && (
        <div className="mt-3 text-sm" role="status">
          <p className={sel === quiz.correct ? "font-semibold text-emerald-800" : "font-semibold text-rose-800"}>{sel === quiz.correct ? "✔ Correct." : "✘ Pas tout à fait."}</p>
          <p className="text-slate-800">
            <Tx t={quiz.explain} />
          </p>
          <Btn variant="ghost" className="mt-1 !px-2" onClick={() => setSel(null)}>
            ↺ Recommencer
          </Btn>
        </div>
      )}
    </div>
  );
}

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "indigo" | "amber" | "emerald" }) {
  const t = {
    slate: "bg-slate-100 text-slate-700",
    indigo: "bg-indigo-100 text-indigo-900",
    amber: "bg-amber-100 text-amber-900",
    emerald: "bg-emerald-100 text-emerald-900",
  }[tone];
  return <span className={cx("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", t)}>{children}</span>;
}
