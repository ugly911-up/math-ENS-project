import type { ReactNode } from "react";
import { MB, Tx } from "@/components/Math";
import { Badge, Btn, Callout, Card, Hints, Quiz, Reveal } from "@/components/ui";
import { activities, activityById, type ActivityDef } from "@/content/activityData";
import { lessonById } from "@/content/lessons";
import { DecaySim, DustSim, JouleSim, ParachuteSim, PlanetSim } from "@/activities/Sims";
import { EulerWorkbench, PrimitiveVisualizer } from "@/activities/PythonSims";
import { fmt } from "@/lib/solvers";
import { requestPrint, useProgress, useSettings } from "@/lib/store";

const SIMS: Record<string, ReactNode> = {
  "1": <ParachuteSim />,
  "2": <JouleSim />,
  "3": <EulerWorkbench />,
  "4": <PrimitiveVisualizer />,
  "5": <DecaySim />,
  "6": <PlanetSim />,
  "7": <DustSim />,
};

export function ActivityCard({ a }: { a: ActivityDef }) {
  const { p } = useProgress();
  return (
    <a href={`#/lab/${a.id}`} className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-400 hover:shadow-md">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-3xl" aria-hidden="true">{a.icon}</span>
        <span className="font-mono text-xs text-slate-500">Activité {a.num}</span>
      </div>
      <h3 className="font-semibold leading-snug text-slate-900 group-hover:text-indigo-800">{a.title}</h3>
      <p className="mt-1 flex-1 text-sm text-slate-700">{a.short}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge tone="indigo">{a.domain}</Badge>
        {a.complement && <Badge tone="amber">application complémentaire</Badge>}
        {p.activities[a.id] && <Badge tone="emerald">terminée</Badge>}
      </div>
    </a>
  );
}

export function LabHub() {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Laboratoire : sept activités guidées</h1>
        <p className="mt-1 max-w-3xl text-slate-700">Chaque activité suit la même démarche : question réelle → phénomène → modèle mathématique → prédiction → simulation → questions guidées avec indices → bilan → limites du modèle → fiche imprimable.</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {activities.map((a) => <ActivityCard key={a.id} a={a} />)}
      </div>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <Card>
      <h2 className="mb-3 flex items-center gap-3 text-lg font-semibold text-slate-900">
        <span className="grid size-7 place-items-center rounded-full bg-indigo-700 text-sm text-white" aria-hidden="true">{n}</span>
        {title}
      </h2>
      {children}
    </Card>
  );
}

export function ActivityPage({ id }: { id: string }) {
  const a = activityById(id);
  const { p, mark, unmark } = useProgress();
  const { s } = useSettings();
  if (!a) return <Callout kind="mistake" title="Introuvable">Cette activité n'existe pas. <a className="underline" href="#/lab">Retour au laboratoire</a></Callout>;
  const idx = activities.indexOf(a);
  const prev = activities[idx - 1];
  const next = activities[idx + 1];
  const done = !!p.activities[a.id];
  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm"><a href="#/lab" className="text-indigo-800 underline">← Laboratoire</a></p>
        <h1 className="mt-1 flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900"><span aria-hidden="true">{a.icon}</span> Activité {a.num} — {a.title}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge tone="indigo">{a.domain}</Badge>
          {a.complement ? <Badge tone="amber">Application complémentaire — hors programme exigible</Badge> : <Badge tone="slate">Activité du projet</Badge>}
          {done && <Badge tone="emerald">terminée</Badge>}
        </div>
      </header>

      <Step n={1} title="La question du monde réel">
        <p className="text-lg text-slate-900"><Tx t={a.question} /></p>
      </Step>
      <Step n={2} title="Le phénomène">
        {a.phenomenon.map((t, i) => <p key={i} className="mb-2 text-slate-800"><Tx t={t} /></p>)}
      </Step>
      <Step n={3} title="Le modèle mathématique">
        {a.model.map((m, i) => <MB key={i} t={m} />)}
        <p className="mt-2 text-sm text-slate-700">Leçons liées : {a.lessons.map((l) => { const L = lessonById(l); return L ? <a key={l} href={`#/learn/${l}`} className="mr-3 text-indigo-800 underline">{L.id} · {L.title}</a> : null; })}</p>
      </Step>
      <Step n={4} title="Prédisez avant d'expérimenter">
        <Quiz quiz={a.prediction} label="Prédiction" />
      </Step>
      <Step n={5} title="Laboratoire : modifiez les paramètres">
        {SIMS[a.id]}
      </Step>
      <Step n={6} title="Questions guidées">
        <ol className="space-y-5">
          {a.questions.map((q, i) => (
            <li key={i} className="rounded-xl border border-slate-200 p-4">
              <p className="font-medium text-slate-900"><span className="mr-2 font-mono text-indigo-800">Q{i + 1}.</span><Tx t={q.q} /></p>
              <Hints hints={q.hints} />
              <Reveal label="Révéler la solution"><Tx t={q.solution} /></Reveal>
            </li>
          ))}
        </ol>
      </Step>
      <Step n={7} title="Ce que les mathématiques expliquent">
        <ul className="list-disc space-y-1 pl-5 text-slate-800">{a.summary.map((t, i) => <li key={i}><Tx t={t} /></li>)}</ul>
      </Step>
      <Step n={8} title="Hypothèses et limites du modèle">
        <Callout kind="model"><ul className="list-disc space-y-1 pl-5">{a.assumptions.map((t, i) => <li key={i}><Tx t={t} /></li>)}</ul></Callout>
      </Step>
      <Step n={9} title="Fiche imprimable">
        <p className="mb-3 text-sm text-slate-700">La fiche contient la question, le modèle, un tableau de valeurs à compléter, un repère quadrillé et les questions guidées. Elle s'utilise sans ordinateur.</p>
        <div className="flex flex-wrap gap-2">
          <Btn variant="primary" onClick={() => requestPrint({ kind: "activity", id: a.id, key: false })}>🖨 Imprimer la fiche élève</Btn>
          <Btn onClick={() => requestPrint({ kind: "activity", id: a.id, key: true })}>🖨 Imprimer le corrigé</Btn>
        </div>
        <details className="mt-4 rounded-lg border border-slate-200 p-3" open={s.lowEquip}>
          <summary className="cursor-pointer font-semibold text-slate-900">Version papier : tableau de valeurs à tracer à la main</summary>
          <p className="my-2 text-sm text-slate-700">{a.paper.params}</p>
          <div className="overflow-x-auto">
            <table className="text-sm">
              <tbody>
                <tr><th className="border border-slate-300 bg-slate-100 px-3 py-1 text-left">{a.paper.xLabel}</th>{a.paper.xs.map((x) => <td key={x} className="border border-slate-300 px-3 py-1 text-center font-mono">{fmt(x)}</td>)}</tr>
                <tr><th className="border border-slate-300 bg-slate-100 px-3 py-1 text-left">{a.paper.yLabel}</th>{a.paper.xs.map((x) => <td key={x} className="border border-slate-300 px-3 py-1 text-center font-mono">{fmt(a.paper.f(x), 4)}</td>)}</tr>
              </tbody>
            </table>
          </div>
        </details>
        <div className="mt-4">
          <Btn onClick={() => (done ? unmark("activities", a.id) : mark("activities", a.id))} aria-pressed={done}>{done ? "✔ Activité terminée (annuler)" : "Marquer l'activité comme terminée"}</Btn>
        </div>
      </Step>
      <nav className="flex justify-between gap-3" aria-label="Navigation entre activités">
        {prev ? <a className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50" href={`#/lab/${prev.id}`}>← {prev.title}</a> : <span />}
        {next ? <a className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50" href={`#/lab/${next.id}`}>{next.title} →</a> : <span />}
      </nav>
    </div>
  );
}
