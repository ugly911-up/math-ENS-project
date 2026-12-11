import { MB, Tx } from "@/components/Math";
import { activityById, activities } from "@/content/activityData";
import { answerText, categories, exercises } from "@/content/exercises";
import { fmt } from "@/lib/solvers";
import { usePrintJob } from "@/lib/store";

export function Worksheet({ id, withKey, breakAfter }: { id: string; withKey: boolean; breakAfter?: boolean }) {
  const a = activityById(id);
  if (!a) return null;
  return (
    <article className="p-2 text-[11pt] leading-snug text-black" style={{ breakAfter: breakAfter ? "page" : "auto" }}>
      <header className="mb-3 border-b-2 border-black pb-2">
        <p className="text-xs uppercase tracking-widest">2ᵉ Bac Sciences Mathématiques — {withKey ? "Corrigé enseignant" : "Fiche élève"}</p>
        <h1 className="text-xl font-bold">Activité {a.num} — {a.title}</h1>
        {!withKey && <p className="mt-2 text-sm">Nom : ______________________ Classe : ________ Date : ____________</p>}
        {a.complement && <p className="text-xs italic">Application complémentaire (hors programme exigible).</p>}
      </header>
      <h2 className="font-bold">Question</h2>
      <p><Tx t={a.question} /></p>
      <h2 className="mt-3 font-bold">Modèle</h2>
      {a.model.map((m, i) => <MB key={i} t={m} />)}
      <p className="text-sm"><strong>Valeurs de départ :</strong> {a.paper.params}</p>
      <h2 className="mt-3 font-bold">Tableau de valeurs {withKey ? "(corrigé)" : "(à compléter à la calculatrice)"}</h2>
      <table className="my-1 w-full border-collapse text-sm">
        <thead><tr><th className="border border-black p-1 text-left">{a.paper.xLabel}</th>{a.paper.xs.map((x) => <th key={x} className="border border-black p-1">{fmt(x)}</th>)}</tr></thead>
        <tbody><tr><td className="border border-black p-1">{a.paper.yLabel}</td>{a.paper.xs.map((x) => <td key={x} className="h-8 border border-black p-1 text-center">{withKey ? fmt(a.paper.f(x), 4) : ""}</td>)}</tr></tbody>
      </table>
      <p className="text-sm">Placez ces points sur le repère ci-dessous et tracez la courbe à la main.</p>
      <svg viewBox="0 0 400 200" className="my-1 h-44 w-full max-w-lg border border-black" aria-hidden="true">
        {Array.from({ length: 21 }, (_, i) => <line key={`v${i}`} x1={i * 20} x2={i * 20} y1="0" y2="200" stroke="#999" strokeWidth={i % 5 === 0 ? 1 : 0.4} />)}
        {Array.from({ length: 11 }, (_, i) => <line key={`h${i}`} y1={i * 20} y2={i * 20} x1="0" x2="400" stroke="#999" strokeWidth={i % 5 === 0 ? 1 : 0.4} />)}
      </svg>
      <h2 className="mt-3 font-bold">Questions</h2>
      <ol className="list-decimal space-y-3 pl-5">
        {a.questions.map((q, i) => (
          <li key={i}>
            <Tx t={q.q} />
            {withKey ? <p className="mt-1 border-l-4 border-black pl-2 text-sm"><strong>Solution :</strong> <Tx t={q.solution} /></p> : <div className="mt-1 space-y-4 pt-3"><div className="border-b border-gray-500" /><div className="border-b border-gray-500" /></div>}
          </li>
        ))}
      </ol>
      <h2 className="mt-3 font-bold">Hypothèses et limites du modèle</h2>
      <ul className="list-disc pl-5 text-sm">{a.assumptions.map((s, i) => <li key={i}><Tx t={s} /></li>)}</ul>
    </article>
  );
}

export function ExercisesSheet() {
  return (
    <article className="p-2 text-[11pt] text-black">
      <header className="mb-3 border-b-2 border-black pb-2">
        <p className="text-xs uppercase tracking-widest">2ᵉ Bac Sciences Mathématiques — Corrigé enseignant</p>
        <h1 className="text-xl font-bold">Exercices : énoncés et réponses</h1>
      </header>
      {categories.map((c) => (
        <section key={c.id} className="mb-3">
          <h2 className="font-bold">{c.label}</h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm">
            {exercises.filter((e) => e.cat === c.id).map((e) => (
              <li key={e.id}>
                <Tx t={e.prompt} />{e.kind === "mcq" && <span className="block text-xs">Choix : {e.options!.map((o, i) => <span key={i} className="mr-3">({String.fromCharCode(65 + i)}) <Tx t={o} /></span>)}</span>}
                <p className="border-l-4 border-black pl-2"><strong>Réponse :</strong> <Tx t={e.kind === "mcq" ? answerText(e) : `$${answerText(e)}$`} /> — <Tx t={e.explain} /></p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </article>
  );
}

/** Zone d'impression, invisible à l'écran. */
export function PrintHost() {
  const job = usePrintJob();
  if (!job) return null;
  return (
    <div className="hidden print:block">
      {job.kind === "activity" && <Worksheet id={job.id} withKey={job.key} />}
      {job.kind === "exercises" && <ExercisesSheet />}
      {job.kind === "all" && activities.map((a, i) => <Worksheet key={a.id} id={a.id} withKey={job.key} breakAfter={i < activities.length - 1} />)}
    </div>
  );
}
