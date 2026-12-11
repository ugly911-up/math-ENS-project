import { useState } from "react";
import { Plot, COLORS } from "@/components/Plot";
import { Tx } from "@/components/Math";
import { Badge, Btn, Card, cx } from "@/components/ui";
import { answerText, categories, exercises, type CatId, type Exercise } from "@/content/exercises";
import { sample } from "@/lib/solvers";
import { useProgress } from "@/lib/store";

function ExerciseCard({ ex, index }: { ex: Exercise; index: number }) {
  const { p, mark, unmark } = useProgress();
  const [sel, setSel] = useState<number | null>(null);
  const [val, setVal] = useState("");
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState(false);
  const parsed = parseFloat(val.replace(",", ".").replace(/\s/g, ""));
  const ok = done && (ex.kind === "mcq" ? sel === ex.correct : Number.isFinite(parsed) && Math.abs(parsed - ex.answer!) <= (ex.tol ?? 1e-6));
  const check = () => {
    if (ex.kind === "mcq" ? sel === null : !Number.isFinite(parsed)) return;
    setDone(true);
    mark("exercises", ex.id, (ex.kind === "mcq" ? sel === ex.correct : Math.abs(parsed - ex.answer!) <= (ex.tol ?? 1e-6)) ? "ok" : "ko");
  };
  const retry = () => { setDone(false); setSel(null); setVal(""); unmark("exercises", ex.id); };
  const status = p.exercises[ex.id];
  return (
    <Card>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-slate-500">Ex. {index + 1}</span>
        <h3 className="text-base font-semibold text-slate-900">{ex.title}</h3>
        {status === "ok" && <Badge tone="emerald">réussi</Badge>}
        {status === "ko" && <Badge tone="amber">à revoir</Badge>}
      </div>
      <p className="text-slate-800"><Tx t={ex.prompt} /></p>
      {ex.plot && (
        <div className="my-3 max-w-xl">
          <Plot series={[{ id: "p", label: ex.plot.label, color: COLORS.blue, pts: sample(ex.plot.f, ...ex.plot.xd) }]} xDomain={ex.plot.xd} yDomain={ex.plot.yd} xLabel="x" yLabel="y" title={ex.plot.label} height={230} />
        </div>
      )}
      {ex.kind === "mcq" ? (
        <div role="radiogroup" aria-label="Réponses" className="mt-3 grid gap-2 sm:grid-cols-2">
          {ex.options!.map((o, i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={sel === i}
              disabled={done}
              onClick={() => setSel(i)}
              className={cx("rounded-lg border-2 px-3 py-2 text-left text-sm", sel === i ? "border-indigo-600 bg-indigo-50" : "border-slate-300", done && i === ex.correct && "!border-emerald-600 !bg-emerald-50", done && sel === i && i !== ex.correct && "!border-rose-500 !bg-rose-50")}
            >
              <Tx t={o} />
            </button>
          ))}
        </div>
      ) : (
        <label className="mt-3 block text-sm font-medium text-slate-800">
          Votre réponse (nombre)
          <input inputMode="decimal" value={val} disabled={done} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === "Enter" && check()} placeholder="ex. 2,5" className="mt-1 block w-48 rounded-lg border border-slate-300 px-3 py-2 font-mono" />
        </label>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {!done && <Btn variant="primary" onClick={check} disabled={ex.kind === "mcq" ? sel === null : !Number.isFinite(parsed)}>Vérifier</Btn>}
        {!done && <Btn onClick={() => setHint((h) => !h)} aria-expanded={hint}>💡 Indice</Btn>}
        {done && <Btn onClick={retry}>↺ Recommencer</Btn>}
      </div>
      {hint && !done && <p className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm"><Tx t={ex.hint} /></p>}
      {done && (
        <div role="status" className={cx("mt-3 rounded-lg border px-3 py-2 text-sm", ok ? "border-emerald-400 bg-emerald-50" : "border-rose-400 bg-rose-50")}>
          <p className="font-semibold">{ok ? "✔ Bonne réponse." : <>✘ Ce n'est pas la bonne réponse. Réponse attendue : <Tx t={ex.kind === "mcq" ? answerText(ex) : `$${answerText(ex)}$`} /></>}</p>
          <p className="mt-1 text-slate-800"><Tx t={ex.explain} /></p>
        </div>
      )}
    </Card>
  );
}

export default function Practice() {
  const [cat, setCat] = useState<CatId | "all">("all");
  const { p, reset } = useProgress();
  const list = exercises.filter((e) => cat === "all" || e.cat === cat);
  const ok = exercises.filter((e) => p.exercises[e.id] === "ok").length;
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Exercices et évaluation</h1>
        <p className="mt-1 text-slate-700">Réponse immédiate, indice sur demande, explication détaillée. Votre progression est enregistrée uniquement dans ce navigateur.</p>
      </header>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <div className="text-sm font-semibold" aria-live="polite">Score : {ok} / {exercises.length} réussis</div>
        <div className="h-2 min-w-32 flex-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-emerald-600" style={{ width: `${(100 * ok) / exercises.length}%` }} /></div>
        <Btn variant="ghost" onClick={() => { if (confirm("Effacer toute la progression des exercices ?")) reset(); }}>Effacer la progression</Btn>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par type">
        <Btn variant={cat === "all" ? "primary" : "soft"} onClick={() => setCat("all")}>Tous ({exercises.length})</Btn>
        {categories.map((c) => (
          <Btn key={c.id} variant={cat === c.id ? "primary" : "soft"} onClick={() => setCat(c.id)}>{c.label}</Btn>
        ))}
      </div>
      <div className="space-y-4">
        {list.map((e) => <ExerciseCard key={e.id} ex={e} index={exercises.indexOf(e)} />)}
      </div>
    </div>
  );
}
