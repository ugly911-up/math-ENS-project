import { useEffect } from "react";
import { cx } from "@/components/ui";
import { navigate, useRoute, useSettings } from "@/lib/store";
import Home from "@/pages/Home";
import { LearnHub, LessonPage } from "@/pages/Learn";
import { ActivityPage, LabHub } from "@/pages/Lab";
import Practice from "@/pages/Practice";
import Teacher from "@/pages/Teacher";
import { PrintHost } from "@/pages/Worksheet";

const NAV = [
  { k: "", l: "Accueil", h: "#/" },
  { k: "learn", l: "Cours", h: "#/learn" },
  { k: "lab", l: "Laboratoire", h: "#/lab" },
  { k: "practice", l: "Exercices", h: "#/practice" },
  { k: "teacher", l: "Enseignant", h: "#/teacher" },
];

export default function App() {
  const route = useRoute();
  const { s } = useSettings();
  const section = route[0] ?? "";
  useEffect(() => {
    document.documentElement.classList.toggle("projector", s.projector);
  }, [s.projector]);
  useEffect(() => {
    const names: Record<string, string> = { "": "Accueil", learn: "Cours", lab: "Laboratoire", practice: "Exercices", teacher: "Enseignant" };
    document.title = `${names[section] ?? "Page"} — Primitives & équations différentielles · Laboratoire SM`;
  }, [section]);

  let page;
  if (section === "learn") page = route[1] ? <LessonPage id={route[1]} /> : <LearnHub />;
  else if (section === "lab") page = route[1] ? <ActivityPage id={route[1]} /> : <LabHub />;
  else if (section === "practice") page = <Practice />;
  else if (section === "teacher") page = <Teacher />;
  else if (section === "") page = <Home />;
  else {
    page = (
      <p className="py-10 text-center">
        Page introuvable. <button className="underline" onClick={() => navigate("/")}>Retour à l'accueil</button>
      </p>
    );
  }

  return (
    <>
      <div className="min-h-screen print:hidden">
        <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">Aller au contenu</a>
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2">
            <a href="#/" className="flex items-center gap-2 font-bold tracking-tight text-slate-900">
              <span className="grid size-8 place-items-center rounded-lg bg-indigo-700 font-serif text-lg italic text-white" aria-hidden="true">∫</span>
              <span className="leading-tight">Labo SM<span className="block text-[11px] font-normal text-slate-600">Primitives &amp; éq. différentielles</span></span>
            </a>
            <nav aria-label="Navigation principale" className="flex flex-wrap gap-1">
              {NAV.map((n) => (
                <a key={n.k} href={n.h} aria-current={section === n.k ? "page" : undefined} className={cx("rounded-lg px-3 py-1.5 text-sm font-medium", section === n.k ? "bg-indigo-100 text-indigo-900" : "text-slate-700 hover:bg-slate-100")}>
                  {n.l}
                </a>
              ))}
            </nav>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 outline-none sm:py-8">
          {page}
        </main>
        <footer className="mt-10 border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-600">
          <p>Laboratoire interactif — programme de 2ᵉ Bac Sciences Mathématiques (Maroc). Aucun compte, aucune donnée envoyée : tout s'exécute dans votre navigateur.</p>
        </footer>
      </div>
      <PrintHost />
    </>
  );
}
