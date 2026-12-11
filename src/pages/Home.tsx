import { OdePanel } from "@/components/Widgets";
import { Badge, Card } from "@/components/ui";
import { activities } from "@/content/activityData";
import { chapters, lessons } from "@/content/lessons";
import { useProgress } from "@/lib/store";
import { exercises } from "@/content/exercises";
import { ActivityCard } from "./Lab";

export default function Home() {
  const { p } = useProgress();
  const doneLessons = lessons.filter((l) => p.lessons[l.id]).length;
  const doneEx = exercises.filter((e) => p.exercises[e.id] === "ok").length;
  const doneAct = activities.filter((a) => p.activities[a.id]).length;
  const path = [
    { t: "Dérivées", d: "Rappel : tableau des dérivées et dérivée d'une composée.", h: "#/learn", n: "pré-requis" },
    { t: "Primitives", d: "Lire le tableau à l'envers, constante C, théorème des deux primitives.", h: "#/learn/A1", n: "chapitre A" },
    { t: "Équations différentielles", d: "y′ = f(x), y′ = ay, y′ = ay + b, méthode d'Euler.", h: "#/learn/B1", n: "chapitre B" },
    { t: "Applications", d: "Sept activités : parachutiste, effet Joule, Python, météorites, planètes, lumière.", h: "#/lab", n: "laboratoire" },
  ];
  return (
    <div className="space-y-10">
      <section className="grid items-center gap-6 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-indigo-800">2ᵉ Bac Sciences Mathématiques · Maroc</p>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">Primitives &amp; équations différentielles — Laboratoire interactif SM</h1>
          <p className="mt-4 text-lg text-slate-700">
            Voyez ce que signifie « trouver une primitive » ou « résoudre y′ = ay + b » : faites varier les paramètres, regardez les courbes bouger, puis appliquez ces outils à un parachutiste, un fil chauffant, une météorite ou la lumière d'une étoile.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="#/learn/A1" className="rounded-lg bg-indigo-700 px-5 py-2.5 font-medium text-white hover:bg-indigo-800">Commencer le cours</a>
            <a href="#/lab" className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-900 hover:bg-slate-50">Ouvrir les 7 activités</a>
          </div>
          <p className="mt-3 text-sm text-slate-600">Sans compte, sans serveur : votre progression reste dans ce navigateur.</p>
        </div>
        <Card className="!p-3">
          <p className="mb-1 px-1 text-sm font-semibold text-slate-800">Aperçu : champ de pentes et solutions de y′ = 0,5·y − 4</p>
          <OdePanel mode="ayb" a={0.5} b={-4} y0={12} height={300} />
        </Card>
      </section>

      <section aria-labelledby="path">
        <h2 id="path" className="mb-3 text-2xl font-semibold tracking-tight text-slate-900">Parcours recommandé</h2>
        <ol className="grid gap-3 md:grid-cols-4">
          {path.map((s, i) => (
            <li key={s.t} className="relative">
              <a href={s.h} className="block h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-400">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">{i + 1} · {s.n}</span>
                <span className="mt-1 block text-lg font-semibold text-slate-900">{s.t}</span>
                <span className="mt-1 block text-sm text-slate-700">{s.d}</span>
              </a>
              {i < path.length - 1 && <span aria-hidden="true" className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-xl text-slate-400 md:block">→</span>}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="chap" className="grid gap-4 md:grid-cols-2">
        <h2 id="chap" className="sr-only">Les deux chapitres</h2>
        {(["A", "B"] as const).map((c) => {
          const ls = lessons.filter((l) => l.chapter === c);
          return (
            <a key={c} href={`#/learn/${ls[0].id}`} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-indigo-400">
              <Badge tone="indigo">Chapitre {c}</Badge>
              <h3 className="mt-2 text-2xl font-semibold text-slate-900">{chapters[c].title}</h3>
              <p className="mt-1 text-slate-700">{chapters[c].blurb}</p>
              <p className="mt-3 text-sm text-slate-600">{ls.length} leçons · {ls.reduce((t, l) => t + l.minutes, 0)} min · {ls.filter((l) => p.lessons[l.id]).length} terminée(s)</p>
            </a>
          );
        })}
      </section>

      <section aria-labelledby="acts">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 id="acts" className="text-2xl font-semibold tracking-tight text-slate-900">Sept activités guidées</h2>
          <a href="#/lab" className="text-sm text-indigo-800 underline">Voir toutes les activités →</a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {activities.map((a) => <ActivityCard key={a.id} a={a} />)}
        </div>
      </section>

      <section aria-labelledby="prog" className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 id="prog" className="mb-3 text-lg font-semibold text-slate-900">Votre progression (locale)</h2>
        <div className="grid gap-3 text-center sm:grid-cols-3">
          {[["Leçons", doneLessons, lessons.length, "#/learn"], ["Exercices réussis", doneEx, exercises.length, "#/practice"], ["Activités terminées", doneAct, activities.length, "#/lab"]].map(([l, a, b, h]) => (
            <a key={l as string} href={h as string} className="rounded-xl bg-slate-50 p-3 hover:bg-indigo-50">
              <span className="block text-3xl font-bold text-indigo-800">{a as number}<span className="text-lg text-slate-500"> / {b as number}</span></span>
              <span className="text-sm text-slate-700">{l as string}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
