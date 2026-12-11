import type { ReactNode } from "react";
import { M } from "@/components/Math";
import { Badge, Btn, Callout, Card, Quiz } from "@/components/ui";
import { activityById } from "@/content/activityData";
import { chapters, lessonById, lessons, type Lesson } from "@/content/lessons";
import { useProgress } from "@/lib/store";

export function LessonList({ chapter }: { chapter: "A" | "B" }) {
  const { p } = useProgress();
  const list = lessons.filter((l) => l.chapter === chapter);
  const done = list.filter((l) => p.lessons[l.id]).length;
  return (
    <div>
      <div className="mb-2 flex items-center gap-3 text-sm text-slate-700">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin={0} aria-valuemax={list.length} aria-valuenow={done} aria-label={`Progression chapitre ${chapter}`}>
          <div className="h-full bg-indigo-700" style={{ width: `${(100 * done) / list.length}%` }} />
        </div>
        <span>{done}/{list.length}</span>
      </div>
      <ol className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {list.map((l) => (
          <li key={l.id}>
            <a href={`#/learn/${l.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-indigo-50">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 font-mono text-xs font-bold text-slate-800">{l.id}</span>
              <span className="flex-1">
                <span className="block font-medium text-slate-900">{l.title}</span>
                <span className="block text-sm text-slate-600">{l.summary}</span>
              </span>
              <span className="text-xs text-slate-500">{l.minutes} min</span>
              {p.lessons[l.id] && <Badge tone="emerald">✔</Badge>}
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function LearnHub() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Cours : deux chapitres, douze leçons</h1>
        <p className="mt-1 max-w-3xl text-slate-700">Chaque leçon suit le même fil : intuition → énoncé → preuve ou méthode → exemple → visualisation interactive → erreur fréquente → question rapide.</p>
      </header>
      <Card title="Pré-requis : le tableau des dérivées (à lire à l'envers !)">
        <div className="grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
          <div><M t="(x^n)'=n\,x^{n-1}" /></div>
          <div><M t="(\ln x)'=\dfrac1x\ (x>0)" /></div>
          <div><M t="(e^x)'=e^x" /></div>
          <div><M t="(\cos x)'=-\sin x" /></div>
          <div><M t="(\sin x)'=\cos x" /></div>
          <div><M t="(v\circ u)'=(v'\circ u)\times u'" /></div>
        </div>
      </Card>
      {(["A", "B"] as const).map((c) => (
        <section key={c} aria-labelledby={`ch${c}`}>
          <h2 id={`ch${c}`} className="mb-1 text-xl font-semibold text-slate-900">Chapitre {c} — {chapters[c].title}</h2>
          <p className="mb-3 text-sm text-slate-700">{chapters[c].blurb}</p>
          <LessonList chapter={c} />
        </section>
      ))}
    </div>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-indigo-800">
        <span className="grid size-6 place-items-center rounded-full bg-indigo-700 text-xs text-white" aria-hidden="true">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function LessonPage({ id }: { id: string }) {
  const { p, mark, unmark } = useProgress();
  const lesson = lessonById(id) as Lesson | undefined;
  if (!lesson) return <Callout kind="mistake" title="Introuvable">Cette leçon n'existe pas. <a href="#/learn" className="underline">Retour au cours</a></Callout>;
  const i = lessons.indexOf(lesson);
  const prev = lessons[i - 1];
  const next = lessons[i + 1];
  const done = !!p.lessons[lesson.id];
  return (
    <div className="space-y-4">
      <header>
        <p className="text-sm"><a href="#/learn" className="text-indigo-800 underline">← Cours</a> · Chapitre {lesson.chapter} — {chapters[lesson.chapter].title} · leçon {lesson.id} · {lesson.minutes} min</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{lesson.title}</h1>
      </header>
      <Section n={1} title="Intuition">{lesson.intuition}</Section>
      <Section n={2} title="Formulation mathématique">{lesson.statement}</Section>
      <Section n={3} title={lesson.proofTitle}>{lesson.proof}</Section>
      <Section n={4} title="Exemple résolu">{lesson.example}</Section>
      <Section n={5} title={`Visualisation — ${lesson.visualTitle}`}>{lesson.visual}</Section>
      <Section n={6} title="Erreur fréquente">{lesson.mistake}</Section>
      <Section n={7} title="Vérifiez votre compréhension">
        <Quiz quiz={lesson.quiz} onAnswer={(ok) => mark("quizzes", lesson.id, ok)} />
        {p.quizzes[lesson.id] !== undefined && <p className="mt-2 text-xs text-slate-600">Dernière réponse enregistrée : {p.quizzes[lesson.id] ? "correcte" : "à revoir"}.</p>}
      </Section>
      <Section n={8} title="Pour aller plus loin">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <a href="#/practice" className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 hover:bg-slate-100">Exercices d'entraînement</a>
          {lesson.activities.map((a) => { const act = activityById(a); return act ? <a key={a} href={`#/lab/${a}`} className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 hover:bg-slate-100">{act.icon} Activité {a} : {act.title}</a> : null; })}
        </div>
      </Section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Btn variant={done ? "soft" : "primary"} onClick={() => (done ? unmark("lessons", lesson.id) : mark("lessons", lesson.id))} aria-pressed={done}>{done ? "✔ Leçon terminée (annuler)" : "Marquer la leçon comme terminée"}</Btn>
        <nav className="flex gap-2" aria-label="Navigation entre leçons">
          {prev ? <a href={`#/learn/${prev.id}`} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50">← {prev.id}</a> : <span />}
          {next ? <a href={`#/learn/${next.id}`} className="rounded-lg border border-indigo-700 bg-indigo-700 px-4 py-2 text-sm text-white hover:bg-indigo-800">{next.id} · {next.title} →</a> : <a href="#/lab" className="rounded-lg border border-indigo-700 bg-indigo-700 px-4 py-2 text-sm text-white">Aller au laboratoire →</a>}
        </nav>
      </div>
    </div>
  );
}
