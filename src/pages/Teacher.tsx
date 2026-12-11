import { useState } from "react";
import { Badge, Btn, Callout, Card, Slider } from "@/components/ui";
import { activities } from "@/content/activityData";
import { lessons } from "@/content/lessons";
import { requestPrint, useProgress, useSettings } from "@/lib/store";

export default function Teacher() {
  const { s, set } = useSettings();
  const { reset } = useProgress();
  const [session, setSession] = useState(55);
  const [chosen, setChosen] = useState<Record<string, boolean>>({ "1": true, "2": true, "3": false, "4": true, "5": false, "6": false, "7": false });

  const items = [
    ...lessons.filter((l) => l.chapter === "A").map((l) => ({ label: `Leçon ${l.id} — ${l.title}`, min: l.minutes })),
    ...activities.filter((a) => chosen[a.id] && ["4"].includes(a.id)).map((a) => ({ label: `Activité ${a.num} — ${a.title}`, min: 30 })),
    ...lessons.filter((l) => l.chapter === "B").map((l) => ({ label: `Leçon ${l.id} — ${l.title}`, min: l.minutes })),
    ...activities.filter((a) => chosen[a.id] && a.id !== "4").map((a) => ({ label: `Activité ${a.num} — ${a.title}`, min: a.id === "3" ? 40 : 30 })),
  ];
  const sessions: { items: typeof items; total: number }[] = [];
  for (const it of items) {
    const cur = sessions[sessions.length - 1];
    if (cur && cur.total + it.min <= session) { cur.items.push(it); cur.total += it.min; } else sessions.push({ items: [it], total: it.min });
  }
  const total = items.reduce((t, i) => t + i.min, 0);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Espace enseignant</h1>
        <p className="mt-1 max-w-3xl text-slate-700">Séquence d'enseignement, planification adaptable, fiches imprimables avec corrigés, et mode « classe peu équipée ».</p>
      </header>

      <Card title="1. Aperçu de la séquence">
        <ol className="grid gap-3 md:grid-cols-4">
          {[["Dérivées", "Rappel du tableau des dérivées, règle de la composée (pré-requis).", "#/learn"], ["Primitives", "Chapitre A : A1 à A6. Intuition → théorème → méthode → exercices.", "#/learn/A1"], ["Équations différentielles", "Chapitre B : y′ = f(x), y′ = ay, y′ = ay + b, Euler.", "#/learn/B1"], ["Applications", "Sept activités guidées : physique, Python, univers.", "#/lab"]].map(([t, d, h], i) => (
            <li key={t} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-bold text-indigo-800">Étape {i + 1}</p>
              <a href={h} className="font-semibold text-slate-900 underline-offset-2 hover:underline">{t}</a>
              <p className="mt-1 text-sm text-slate-700">{d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-slate-700">Chaque leçon respecte l'ordre : intuition → formulation → preuve/méthode → exercices → applications. Les activités 5, 6 et 7 sont des applications complémentaires, non exigibles.</p>
      </Card>

      <Card title="2. Planificateur de séances (durées adaptables)">
        <div className="grid gap-4 md:grid-cols-2">
          <Slider label="Durée d'une séance" unit="min" value={session} min={30} max={120} step={5} onChange={setSession} />
          <fieldset>
            <legend className="mb-1 text-sm font-medium">Activités à inclure (≈ 30 à 40 min chacune)</legend>
            <div className="flex flex-wrap gap-3 text-sm">
              {activities.map((a) => (
                <label key={a.id} className="flex items-center gap-1.5"><input type="checkbox" className="size-4 accent-indigo-700" checked={!!chosen[a.id]} onChange={(e) => setChosen({ ...chosen, [a.id]: e.target.checked })} /> {a.num}</label>
              ))}
            </div>
          </fieldset>
        </div>
        <p className="mt-3 text-sm font-semibold" aria-live="polite">{sessions.length} séances de {session} min au plus — durée totale ≈ {total} min.</p>
        <ol className="mt-2 grid gap-3 md:grid-cols-2">
          {sessions.map((se, i) => (
            <li key={i} className="rounded-xl border border-slate-200 p-3">
              <p className="mb-1 flex justify-between text-sm font-bold"><span>Séance {i + 1}</span><span className="text-slate-600">{se.total} min</span></p>
              <ul className="list-disc space-y-0.5 pl-5 text-sm text-slate-800">{se.items.map((it, j) => <li key={j}>{it.label} <span className="text-slate-500">({it.min} min)</span></li>)}</ul>
            </li>
          ))}
        </ol>
      </Card>

      <Card title="3. Fiches imprimables et corrigés">
        <p className="mb-3 text-sm text-slate-700">Le bouton ouvre la boîte de dialogue d'impression du navigateur (choisissez « Enregistrer en PDF » si besoin). Les fiches sont en noir et blanc et prévues pour A4.</p>
        <div className="mb-4 flex flex-wrap gap-2">
          <Btn variant="primary" onClick={() => requestPrint({ kind: "all", key: false })}>🖨 Toutes les fiches élèves (7)</Btn>
          <Btn onClick={() => requestPrint({ kind: "all", key: true })}>🖨 Tous les corrigés (7)</Btn>
          <Btn onClick={() => requestPrint({ kind: "exercises" })}>🖨 Exercices + réponses</Btn>
        </div>
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
          {activities.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
              <span className="text-xl" aria-hidden="true">{a.icon}</span>
              <span className="flex-1 font-medium">Activité {a.num} — {a.title}</span>
              {a.complement && <Badge tone="amber">complément</Badge>}
              <Btn className="!py-1 text-xs" onClick={() => requestPrint({ kind: "activity", id: a.id, key: false })}>Fiche</Btn>
              <Btn className="!py-1 text-xs" onClick={() => requestPrint({ kind: "activity", id: a.id, key: true })}>Corrigé</Btn>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="4. Mode classe peu équipée">
        <p className="mb-3 text-sm text-slate-700">Pour les classes sans ordinateurs individuels : un seul poste connecté à un vidéoprojecteur suffit, et le papier prend le relais.</p>
        <div className="mb-4 flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="size-4 accent-indigo-700" checked={s.lowEquip} onChange={(e) => set({ lowEquip: e.target.checked })} /> Mode peu équipé (affiche d'emblée les tableaux « version papier » dans les activités)</label>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="size-4 accent-indigo-700" checked={s.projector} onChange={(e) => set({ projector: e.target.checked })} /> Mode projecteur (texte agrandi)</label>
        </div>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-800">
          <li><strong>Prédiction collective :</strong> projetez la question de prédiction ; les élèves lèvent une carte A/B/C/D avant que vous manipuliez les curseurs.</li>
          <li><strong>Un poste, une classe :</strong> un élève pilote les curseurs, la classe note les valeurs lues dans le tableau de relevés.</li>
          <li><strong>Sans écran :</strong> chaque fiche contient un tableau de valeurs à calculer à la calculatrice et un repère quadrillé pour tracer à la main ; le corrigé donne les valeurs.</li>
          <li><strong>Python :</strong> si la connexion est lente, utilisez la simulation JavaScript (étiquetée) ; le code Python reste affiché et commenté pour une lecture papier.</li>
          <li><strong>Hors-ligne :</strong> après une première visite, le site est mis en cache (voir README) ; Python/Pyodide, lui, nécessite une connexion au premier chargement.</li>
        </ul>
      </Card>

      <Callout kind="note" title="Remarque pédagogique">
        Les activités 5 (radioactivité), 6 (réponse thermique planétaire) et 7 (poussière interstellaire) sont des applications complémentaires : elles illustrent y′ = ay et y′ = ay + b mais n'ajoutent aucune exigence au programme.
      </Callout>

      <Card title="Données locales">
        <p className="mb-2 text-sm text-slate-700">La progression est stockée uniquement dans ce navigateur (localStorage). Aucun compte, aucun serveur.</p>
        <Btn onClick={() => { if (confirm("Effacer toute la progression de ce navigateur ?")) reset(); }}>Effacer la progression</Btn>
      </Card>
    </div>
  );
}
