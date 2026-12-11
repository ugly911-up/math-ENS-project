import { composedExample, constantFromPoint, euler, solveLinear } from "@/lib/solvers";

const r = String.raw;

export const categories = [
  { id: "check", label: "Vérifier une primitive" },
  { id: "constant", label: "Trouver C" },
  { id: "match", label: "Dérivée / primitive / graphe" },
  { id: "solve", label: "Résoudre y′ = ay, y′ = ay + b" },
  { id: "equilibrium", label: "Interpréter l'équilibre" },
  { id: "euler", label: "Pas d'Euler à la main" },
] as const;
export type CatId = (typeof categories)[number]["id"];

export interface Exercise {
  id: string;
  cat: CatId;
  title: string;
  prompt: string;
  plot?: { label: string; f: (x: number) => number; xd: [number, number]; yd?: [number, number] };
  kind: "mcq" | "num";
  options?: string[];
  correct?: number;
  answer?: number;
  tol?: number;
  hint: string;
  explain: string;
}

export const exercises: Exercise[] = [
  { id: "c1", cat: "check", title: "Quelle est une primitive ?", kind: "mcq", prompt: r`Soit $f(x)=3x^2+1$ sur $\mathbb{R}$. Laquelle de ces fonctions est une primitive de $f$ ?`, options: [r`$x^3+x-4$`, r`$x^3+1$`, r`$6x$`, r`$\dfrac{x^3}{3}+x$`], correct: 0, hint: "Dérivez chaque proposition.", explain: r`$(x^3+x-4)'=3x^2+1=f(x)$ ✓. $(x^3+1)'=3x^2$ ; $(6x)'=6$ ; $\left(\dfrac{x^3}{3}+x\right)'=x^2+1$.` },
  { id: "c2", cat: "check", title: "L'intrus", kind: "mcq", prompt: r`Laquelle de ces fonctions n'est **pas** une primitive de $\cos$ sur $\mathbb{R}$ ?`.replace(/\*\*/g, ""), options: [r`$\sin x+3$`, r`$\sin x-1$`, r`$-\sin x$`, r`$\sin x+\pi$`], correct: 2, hint: "Deux primitives diffèrent d'une constante.", explain: r`Les trois autres sont de la forme $\sin x+C$. $(-\sin x)'=-\cos x\neq\cos x$.` },
  { id: "c3", cat: "check", title: "Primitive de 1/x", kind: "mcq", prompt: r`Soit $f(x)=\dfrac1x$ sur $]0,+\infty[$. Une primitive de $f$ est :`, options: [r`$\ln(x)+2$`, r`$-\dfrac1{x^2}$`, r`$x\ln x$`, r`$\ln(-x)$`], correct: 0, hint: "Quelle fonction a pour dérivée 1/x ? Attention au domaine.", explain: r`$(\ln x+2)'=\dfrac1x$ ✓. $\ln(-x)$ n'est pas défini pour $x>0$.` },
  { id: "k1", cat: "constant", title: "C avec x²", kind: "num", prompt: r`$F$ est la primitive de $f(x)=2x$ qui vérifie $F(1)=5$. On écrit $F(x)=x^2+C$. Calculer $C$.`, answer: constantFromPoint((x) => x * x, 1, 5), tol: 1e-6, hint: "Remplacez x par 1.", explain: r`$F(1)=1+C=5\Rightarrow C=4$.` },
  { id: "k2", cat: "constant", title: "C avec eˣ", kind: "num", prompt: r`$F(x)=e^x+C$ est la primitive de $e^x$ telle que $F(0)=3$. Calculer $C$.`, answer: constantFromPoint(Math.exp, 0, 3), tol: 1e-6, hint: r`$e^0=1$.`, explain: r`$F(0)=1+C=3\Rightarrow C=2$.` },
  { id: "k3", cat: "constant", title: "C avec cos", kind: "num", prompt: r`$F(x)=\sin x+C$ est la primitive de $\cos$ telle que $F\!\left(\dfrac\pi2\right)=4$. Calculer $C$.`, answer: constantFromPoint(Math.sin, Math.PI / 2, 4), tol: 1e-6, hint: r`$\sin\dfrac\pi2=1$.`, explain: r`$1+C=4\Rightarrow C=3$.` },
  { id: "k4", cat: "constant", title: "C avec une composée", kind: "num", prompt: r`$f(x)=2x\,e^{x^2+1}$ a pour primitives $F(x)=e^{x^2+1}+C$. Trouver $C$ pour que $F(0)=e+1$.`, answer: constantFromPoint(composedExample.F, 0, Math.E + 1), tol: 1e-6, hint: r`$F(0)=e^{1}+C$.`, explain: r`$F(0)=e+C=e+1\Rightarrow C=1$.` },
  { id: "m1", cat: "match", title: "Courbe de F → dérivée", kind: "mcq", plot: { label: "courbe de F", f: Math.sin, xd: [-7, 7] }, prompt: r`Voici la courbe d'une fonction $F$ (c'est $\sin$). Parmi ces fonctions, laquelle est $F'$ ?`, options: [r`$\cos x$`, r`$-\cos x$`, r`$\sin x$`, r`$-\sin x$`], correct: 0, hint: "En x = 0, F croît : sa dérivée est positive. En π/2, F a un maximum : dérivée nulle.", explain: r`En $x=0$ la pente de $\sin$ est $1>0$ et en $\dfrac\pi2$ elle est nulle : seule $\cos x$ convient ($\cos0=1$, $\cos\frac\pi2=0$).` },
  { id: "m2", cat: "match", title: "Courbe de F → f", kind: "mcq", plot: { label: "courbe de F", f: (x) => x ** 3 / 3 - x, xd: [-3, 3], yd: [-4, 4] }, prompt: r`La courbe est celle de $F(x)=\dfrac{x^3}3-x$, qui a des tangentes horizontales en $x=-1$ et $x=1$. Quelle fonction est $f=F'$ ?`, options: [r`$x^2-1$`, r`$x^2+1$`, r`$x^3-x$`, r`$3x^2-1$`], correct: 0, hint: "f s'annule là où la tangente à F est horizontale.", explain: r`$F'(x)=x^2-1$ s'annule en $\pm1$ ✓.` },
  { id: "m3", cat: "match", title: "Courbe de f → primitive", kind: "mcq", plot: { label: "courbe de f(x) = 2x", f: (x) => 2 * x, xd: [-3, 3] }, prompt: r`La droite est la courbe de $f(x)=2x$. Laquelle de ces fonctions est une primitive de $f$ ?`, options: [r`$x^2-3$`, r`$2x^2-3$`, r`$2$`, r`$x-3$`], correct: 0, hint: "Dérivez : vous devez retrouver 2x.", explain: r`$(x^2-3)'=2x$ ✓ ; $(2x^2-3)'=4x$ ; $2'=0$ ; $(x-3)'=1$.` },
  { id: "s1", cat: "solve", title: "y′ = −2y", kind: "mcq", prompt: r`Solution de $y'=-2y$ avec $y(0)=5$ :`, options: [r`$5e^{-2x}$`, r`$5e^{2x}$`, r`$-2e^{5x}$`, r`$e^{-2x}+5$`], correct: 0, hint: "y = C e^{ax} avec a = −2, puis C = y(0).", explain: r`$y=Ce^{-2x}$ et $y(0)=C=5$.` },
  { id: "s2", cat: "solve", title: "y′ = 3y : une valeur", kind: "num", prompt: r`$y'=3y$ et $y(0)=2$. Calculer $y(1)$ (arrondir à $10^{-2}$).`, answer: solveLinear(3, 0, 2)(1), tol: 0.01, hint: r`$y=2e^{3x}$.`, explain: r`$y(1)=2e^3\approx40{,}17$.` },
  { id: "s3", cat: "solve", title: "y′ = 2y − 6 : la constante", kind: "num", prompt: r`$y'=2y-6$, $y(0)=5$. Les solutions sont $y(x)=Ce^{2x}+3$ (équilibre $y^*=3$). Calculer $C$.`, answer: 2, tol: 1e-6, hint: "C = y(0) − y*.", explain: r`$y^*=-\dfrac{-6}{2}=3$ ; $C=y(0)-y^*=5-3=2$.` },
  { id: "s4", cat: "solve", title: "L'exemple du cours", kind: "num", prompt: r`$y'=0{,}5y-4$, $y(0)=12$. Calculer $y(2)$ (arrondir à $10^{-2}$).`, answer: solveLinear(0.5, -4, 12)(2), tol: 0.01, hint: r`$y(x)=4e^{x/2}+8$.`, explain: r`$y(2)=4e+8\approx18{,}87$.` },
  { id: "e1", cat: "equilibrium", title: "Calculer y*", kind: "num", prompt: r`Équilibre de $y'=-3y+12$ ?`, answer: 4, tol: 1e-6, hint: "y* = −b/a.", explain: r`$y^*=-\dfrac{12}{-3}=4$.` },
  { id: "e2", cat: "equilibrium", title: "Équilibre repoussant", kind: "mcq", prompt: r`$y'=0{,}5y-4$ a pour équilibre $y^*=8$. Pour $y(0)=7$, le comportement de la solution est :`, options: [r`elle tend vers $8$`, r`elle décroît et tend vers $-\infty$`, r`elle croît vers $+\infty$`, "elle reste constante"], correct: 1, hint: r`$y(x)=8+(7-8)e^{x/2}$.`, explain: r`$y(x)=8-e^{x/2}\to-\infty$. Comme $a>0$, l'équilibre est repoussant : seule la solution $y\equiv8$ y reste.` },
  { id: "e3", cat: "equilibrium", title: "Limite en +∞", kind: "num", prompt: r`$y'=-2y+10$, $y(0)=0$. Quelle est la limite de $y(x)$ quand $x\to+\infty$ ?`, answer: 5, tol: 1e-6, hint: r`$a<0$ : toutes les solutions tendent vers l'équilibre.`, explain: r`$y^*=5$ et $a=-2<0$ : $y(x)=5-5e^{-2x}\to5$.` },
  { id: "u1", cat: "euler", title: "Euler, h = 0,5", kind: "num", prompt: r`$y'=y$, $y(0)=1$, $h=0{,}5$. Calculer $y_2$.`, answer: euler((_t, y) => y, 0, 1, 0.5, 2).y[2], tol: 1e-6, hint: r`$y_1=1+0{,}5\times1$.`, explain: r`$y_1=1{,}5$ ; $y_2=1{,}5+0{,}5\times1{,}5=2{,}25$.` },
  { id: "u2", cat: "euler", title: "Euler pour y′ = −2y", kind: "num", prompt: r`$y'=-2y$, $y(0)=1$, $h=0{,}1$. Calculer $y_2$.`, answer: euler((_t, y) => -2 * y, 0, 1, 0.1, 2).y[2], tol: 1e-6, hint: r`$y_{n+1}=y_n-0{,}2\,y_n=0{,}8\,y_n$.`, explain: r`$y_1=0{,}8$, $y_2=0{,}64$ (exact : $e^{-0{,}4}\approx0{,}670$).` },
  { id: "u3", cat: "euler", title: "Euler avec f(t, y) = t + y", kind: "num", prompt: r`$y'=t+y$, $y(0)=1$, $h=0{,}1$. Calculer $y_2$.`, answer: euler((t, y) => t + y, 0, 1, 0.1, 2).y[2], tol: 1e-6, hint: r`$y_1=1+0{,}1(0+1)$ puis $f(t_1,y_1)=0{,}1+y_1$.`, explain: r`$y_1=1{,}1$ ; $y_2=1{,}1+0{,}1(0{,}1+1{,}1)=1{,}22$.` },
];

export const answerText = (e: Exercise) => (e.kind === "mcq" ? e.options![e.correct!] : String(+e.answer!.toFixed(4)).replace(".", ","));
