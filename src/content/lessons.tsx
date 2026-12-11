import type { ReactNode } from "react";
import { M, MB, Tx } from "@/components/Math";
import { Callout, type QuizDef } from "@/components/ui";
import { ComposedWidget, CompareWidget, DerivCheckWidget, EulerWidget, FamilyWidget, IntegralWidget, OdePlayground, ReferenceTableWidget, TwoPrimitivesWidget } from "@/components/Widgets";

const r = String.raw;
const P = ({ children }: { children: ReactNode }) => <p className="my-2 leading-relaxed text-slate-800">{children}</p>;
const T = (t: string) => (
  <P>
    <Tx t={t} />
  </P>
);

export interface Lesson {
  id: string;
  chapter: "A" | "B";
  title: string;
  summary: string;
  minutes: number;
  intuition: ReactNode;
  statement: ReactNode;
  proofTitle: string;
  proof: ReactNode;
  example: ReactNode;
  visualTitle: string;
  visual: ReactNode;
  mistake: ReactNode;
  quiz: QuizDef;
  activities: string[];
}

export const chapters = {
  A: { id: "A", title: "Primitives", blurb: "Lire le tableau des dérivées à l'envers, comprendre la constante C et reconnaître les formes composées." },
  B: { id: "B", title: "Équations différentielles", blurb: "Des fonctions inconnues : y′ = f(x), y′ = ay, y′ = ay + b, interprétation graphique et méthode d'Euler." },
} as const;

export const lessons: Lesson[] = [
  /* ============================ CHAPITRE A ============================ */
  {
    id: "A1",
    chapter: "A",
    title: "Primitive : dériver à l'envers",
    summary: "Définition, lien avec la dérivation, vérification par dérivation.",
    minutes: 20,
    activities: ["4"],
    intuition: (
      <>
        {T("Dériver, c'est passer d'une position $F$ à une vitesse $f=F'$. Chercher une primitive, c'est le problème inverse : connaissant la vitesse $f$, retrouver une position $F$ dont elle est la dérivée.")}
        {T("En pratique, trouver une primitive revient à lire le tableau des dérivées à l'envers : puisque $(x^2)'=2x$, la fonction $x^2$ est une primitive de $2x$.")}
      </>
    ),
    statement: (
      <>
        <Callout kind="def">
          <Tx t="Soit $f$ une fonction définie sur un intervalle $I$. On dit que $F$ est une primitive de $f$ sur $I$ si $F$ est dérivable sur $I$ et si, pour tout $x\in I$ :" />
          <MB t="F'(x)=f(x)." />
        </Callout>
        {T("Une primitive est donc toujours liée à un intervalle $I$ : il faut préciser « sur $I$ ».")}
      </>
    ),
    proofTitle: "Méthode : vérifier une primitive",
    proof: (
      <Callout kind="method">
        <ol className="list-decimal space-y-1 pl-5">
          <li><Tx t="Écrire la fonction proposée $F$." /></li>
          <li><Tx t="Calculer $F'(x)$ sur l'intervalle $I$ (règles de dérivation)." /></li>
          <li><Tx t="Comparer avec $f(x)$ : si $F'(x)=f(x)$ pour tout $x\in I$, c'est gagné ; sinon, $F$ n'est pas une primitive." /></li>
        </ol>
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="Soit $f(x)=3x^2+1$ sur $\mathbb{R}$. Proposition : $F(x)=x^3+x$." />
        <MB t="F'(x)=3x^2+1=f(x)\ \checkmark" />
        <Tx t="En revanche $G(x)=\dfrac{x^3}{3}+x$ donne $G'(x)=x^2+1\neq f(x)$ : ce n'est pas une primitive de $f$." />
      </Callout>
    ),
    visualTitle: "Vérifier une primitive : comparer F′ et f",
    visual: <DerivCheckWidget />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Écrire que la primitive de $2x$ est $2x^2$ (on « garde le 2 » sans vérifier). Dérivons : $(2x^2)'=4x\neq 2x$. Toujours vérifier en dérivant." />
      </Callout>
    ),
    quiz: {
      q: r`Parmi ces fonctions, laquelle est une primitive de $f(x)=\cos x$ sur $\mathbb{R}$ ?`,
      options: [r`$-\sin x$`, r`$\sin x$`, r`$\cos x+1$`, r`$-\cos x$`],
      correct: 1,
      explain: r`$(\sin x)'=\cos x$. Pour $-\sin x$ on obtient $-\cos x$ ; pour $-\cos x$ on obtient $\sin x$.`,
    },
  },
  {
    id: "A2",
    chapter: "A",
    title: "Pourquoi une constante C ?",
    summary: "Famille F + C : translations verticales.",
    minutes: 20,
    activities: ["4"],
    intuition: (
      <>
        {T("La dérivée d'une constante est nulle : si on ajoute $C$ à $F$, la pente en chaque point ne change pas. Graphiquement, la courbe est translatée verticalement de $C$ unités, mais ses tangentes restent parallèles.")}
      </>
    ),
    statement: (
      <Callout kind="thm">
        <Tx t="Si $F$ est une primitive de $f$ sur $I$, alors pour tout réel $C$, la fonction $F+C$ est aussi une primitive de $f$ sur $I$." />
      </Callout>
    ),
    proofTitle: "Preuve",
    proof: (
      <Callout kind="proof">
        <MB t="(F+C)'=F'+C'=f+0=f." />
        <Tx t="Il y a donc une infinité de primitives : on dit « une primitive », pas « la » primitive." />
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="Les primitives de $f(x)=2x$ sont $F(x)=x^2+C$. Pour imposer $F(1)=5$ : $1+C=5$, donc $C=4$ et $F(x)=x^2+4$." />
      </Callout>
    ),
    visualTitle: "La famille F(x) + C",
    visual: <FamilyWidget />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Oublier « $+C$ » dans la réponse, ou dire « la » primitive de $f$. Sans condition supplémentaire, il en existe une infinité." />
      </Callout>
    ),
    quiz: {
      q: r`Que fait l'ajout de la constante $C$ à une primitive $F$ ?`,
      options: ["Elle translate la courbe verticalement", "Elle change la pente des tangentes", "Elle translate la courbe horizontalement", "Elle multiplie la courbe par C"],
      correct: 0,
      explain: r`$(F+C)'=F'$ : les pentes sont inchangées ; seule la hauteur change.`,
    },
  },
  {
    id: "A3",
    chapter: "A",
    title: "Deux primitives diffèrent d'une constante",
    summary: "Théorème, preuve avec H = F₂ − F₁, rôle de l'intervalle.",
    minutes: 25,
    activities: [],
    intuition: (
      <>
        {T("Si deux fonctions ont exactement la même pente en tout point d'un intervalle, leurs courbes ne peuvent différer que par une translation verticale : sinon leur écart varierait et la pente d'écart ne serait pas nulle.")}
      </>
    ),
    statement: (
      <>
        <Callout kind="thm">
          <Tx t="Soit $f$ continue sur un intervalle $I$ et $F_1$, $F_2$ deux primitives de $f$ sur $I$. Alors il existe un réel $k$ tel que, pour tout $x\in I$ :" />
          <MB t="F_2(x)=F_1(x)+k." />
        </Callout>
        {T("Conséquence : pour $x_0\\in I$ et $y_0$ réel donnés, il existe une unique primitive $F$ de $f$ sur $I$ telle que $F(x_0)=y_0$.")}
      </>
    ),
    proofTitle: "Preuve",
    proof: (
      <Callout kind="proof">
        <Tx t="Posons $H=F_2-F_1$ sur $I$. Alors $H$ est dérivable et" />
        <MB t="H'=F_2'-F_1'=f-f=0\quad\text{sur } I." />
        <Tx t="Or une fonction dont la dérivée est nulle sur un intervalle est constante (théorème du cours). Donc $H=k$, soit $F_2=F_1+k$." />
        <Tx t="Pourquoi l'intervalle ? Sur $\mathbb{R}^*=]-\infty,0[\cup]0,+\infty[$, la fonction $x\mapsto 1$ si $x>0$, $0$ si $x<0$ a une dérivée nulle sans être constante." />
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="Primitives de $\cos$ sur $\mathbb{R}$ : toutes de la forme $\sin x+k$. Celle qui vaut $2$ en $\pi$ : $\sin\pi+k=2\Rightarrow k=2$, donc $F(x)=\sin x+2$ (unique)." />
      </Callout>
    ),
    visualTitle: "L'écart H est constant — mais seulement sur un intervalle",
    visual: <TwoPrimitivesWidget />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Écrire que toutes les primitives de $\dfrac1x$ sur $\mathbb{R}^*$ sont $\ln|x|+C$ avec une seule constante. Sur $]-\infty,0[$ et sur $]0,+\infty[$, les constantes peuvent être différentes." />
      </Callout>
    ),
    quiz: {
      q: r`Si $H'(x)=0$ pour tout $x$ de $\mathbb{R}^*$, que peut-on conclure ?`,
      options: [r`$H$ est constante sur $\mathbb{R}^*$`, r`$H$ est constante sur chacun des intervalles $]-\infty,0[$ et $]0,+\infty[$`, r`$H=0$`, "Rien du tout"],
      correct: 1,
      explain: r`$\mathbb{R}^*$ n'est pas un intervalle : on obtient une constante sur chaque intervalle, éventuellement différentes.`,
    },
  },
  {
    id: "A4",
    chapter: "A",
    title: "Primitives de référence",
    summary: "Tableau interactif avec domaines de validité.",
    minutes: 25,
    activities: ["4"],
    intuition: T("Le tableau suivant est celui des dérivées lu de droite à gauche. On y ajoute les restrictions de domaine : la formule n'a de sens que sur un intervalle où $f$ est définie."),
    statement: (
      <Callout kind="thm" title="Tableau (sur un intervalle I convenable)">
        <ul className="list-disc space-y-1 pl-5">
          <li><Tx t="$x^n$ ($n\in\mathbb{Z}$, $n\neq-1$) → $\dfrac{x^{n+1}}{n+1}$ ; sur $\mathbb{R}$ si $n\geq0$, sur un intervalle ne contenant pas $0$ si $n\leq-2$." /></li>
          <li><Tx t="$\dfrac1x$ → $\ln(x)$, sur un intervalle contenu dans $]0,+\infty[$." /></li>
          <li><Tx t="$e^x$ → $e^x$ ; $\cos x$ → $\sin x$ ; $\sin x$ → $-\cos x$, sur $\mathbb{R}$." /></li>
        </ul>
        <Tx t="Linéarité : si $F$ et $G$ sont des primitives de $f$ et $g$, alors $\alpha F+\beta G$ est une primitive de $\alpha f+\beta g$." />
      </Callout>
    ),
    proofTitle: "Vérification pour x^n",
    proof: (
      <Callout kind="proof">
        <MB t="\left(\frac{x^{n+1}}{n+1}\right)'=\frac{(n+1)x^{n}}{n+1}=x^n\qquad(n\neq-1)." />
        <Tx t="Pour $n=-1$, le dénominateur $n+1$ s'annule : c'est justement le cas de $\dfrac1x$, dont la primitive est $\ln(x)$ (pour $x>0$)." />
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="$f(x)=3x^2-4\cos x+e^x$ sur $\mathbb{R}$ : $F(x)=x^3-4\sin x+e^x+C$. Pour $g(x)=\dfrac1{x^2}$ sur $]0,+\infty[$ : $n=-2$, $G(x)=\dfrac{x^{-1}}{-1}=-\dfrac1x$." />
      </Callout>
    ),
    visualTitle: "Tableau interactif : domaines et vérification",
    visual: <ReferenceTableWidget />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Appliquer $\dfrac{x^{n+1}}{n+1}$ avec $n=-1$ (division par zéro), ou prendre $\ln(x)$ sur un intervalle qui contient des nombres négatifs ou $0$." />
      </Callout>
    ),
    quiz: {
      q: r`Une primitive de $x\mapsto\dfrac1{x^2}$ sur $]0,+\infty[$ est :`,
      options: [r`$\ln(x^2)$`, r`$-\dfrac1x$`, r`$\dfrac1x$`, r`$\dfrac{x^{-1}}{2}$`],
      correct: 1,
      explain: r`$\left(-\dfrac1x\right)'=\dfrac1{x^2}$ : c'est la formule avec $n=-2$.`,
    },
  },
  {
    id: "A5",
    chapter: "A",
    title: "Fonctions composées : (v′∘u) × u′",
    summary: "Reconnaître la forme et vérifier : l'exemple 2x·e^(x²+1).",
    minutes: 25,
    activities: [],
    intuition: T("La dérivée d'une composée contient toujours le facteur « dérivée de l'intérieur ». Quand on voit ce facteur dans $f$, on peut remonter vers la composée."),
    statement: (
      <Callout kind="thm">
        <Tx t="Si $u$ est dérivable sur $I$ et $v$ dérivable sur $u(I)$, alors $(v\circ u)'=(v'\circ u)\times u'$. Donc une primitive de $(v'\circ u)\times u'$ est $v\circ u$ :" />
        <MB t="\int\text{-forme :}\quad (v'\circ u)\,u' \ \longrightarrow\ v\circ u + C." />
        <Tx t="Cas usuels : $u'u^n\to\dfrac{u^{n+1}}{n+1}$ ; $u'e^u\to e^u$ ; $u'\cos u\to\sin u$ ; $u'\sin u\to-\cos u$ ; $\dfrac{u'}{u}\to\ln(u)$ si $u>0$." />
      </Callout>
    ),
    proofTitle: "Méthode de reconnaissance",
    proof: (
      <Callout kind="method">
        <ol className="list-decimal space-y-1 pl-5">
          <li><Tx t="Repérer l'« intérieur » $u(x)$ (ici l'exposant $x^2+1$)." /></li>
          <li><Tx t="Calculer $u'(x)$ ($=2x$) et vérifier qu'il apparaît en facteur dans $f$." /></li>
          <li><Tx t="Identifier $v'$ ($=\exp$) puis $v$ ($=\exp$)." /></li>
          <li><Tx t="Écrire $F=v\circ u+C$ et vérifier par dérivation." /></li>
        </ol>
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="$f(x)=2x\,e^{x^2+1}$. Avec $u(x)=x^2+1$, $u'(x)=2x$ et $v=\exp$ : $f=(v'\circ u)\,u'$." />
        <MB t="F(x)=e^{x^2+1}+C." />
        <MB t="F'(x)=e^{x^2+1}\times(x^2+1)'=2x\,e^{x^2+1}=f(x)\ \checkmark" />
      </Callout>
    ),
    visualTitle: "Vérifier F′ = f sur l'exemple",
    visual: <ComposedWidget />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Croire qu'une primitive d'un produit est le produit des primitives. Ici $x^2\,e^{x^2+1}$ n'est pas une primitive de $2x\,e^{x^2+1}$." />
      </Callout>
    ),
    quiz: {
      q: r`Une primitive de $f(x)=3x^2e^{x^3}$ sur $\mathbb{R}$ est :`,
      options: [r`$x^3e^{x^3}$`, r`$e^{x^3}$`, r`$\dfrac{e^{x^3}}{3x^2}$`, r`$3e^{x^3}$`],
      correct: 1,
      explain: r`$u=x^3$, $u'=3x^2$ : la forme est $u'e^u$, de primitive $e^u=e^{x^3}$.`,
    },
  },
  {
    id: "A6",
    chapter: "A",
    title: "Primitive ou intégrale définie ?",
    summary: "Une fonction contre un nombre (clarification).",
    minutes: 10,
    activities: [],
    intuition: T("Une primitive $F$ est une fonction : elle dépend de $x$ et elle est définie à une constante près. Une intégrale définie sur des bornes fixées est un nombre."),
    statement: (
      <Callout kind="note" title="À retenir">
        <Tx t="Si $F$ est une primitive de $f$ sur $[a,b]$, le nombre $F(b)-F(a)$ ne dépend pas du choix de $F$ ; c'est l'intégrale de $f$ entre $a$ et $b$." />
      </Callout>
    ),
    proofTitle: "Pourquoi la constante disparaît",
    proof: (
      <Callout kind="proof">
        <MB t="(F(b)+C)-(F(a)+C)=F(b)-F(a)." />
        <Tx t="Le calcul intégral complet fait l'objet d'un chapitre séparé ; ici on fixe seulement la différence de nature entre les deux objets." />
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="$f(x)=2x$, $F(x)=x^2+C$ (fonction). Entre $1$ et $3$ : $F(3)-F(1)=(9+C)-(1+C)=8$ (nombre)." />
      </Callout>
    ),
    visualTitle: "Changer C : la fonction bouge, le nombre non",
    visual: <IntegralWidget />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Écrire $\int_1^3 2x\,dx=x^2+C$ : le résultat d'une intégrale définie est un nombre (ici $8$), sans $x$ ni $C$." />
      </Callout>
    ),
    quiz: {
      q: "Quelle affirmation est correcte ?",
      options: [r`Une primitive est un nombre, une intégrale définie est une fonction`, r`Une primitive est une fonction (à une constante près), une intégrale définie est un nombre`, "Ce sont deux mots pour la même chose", r`Une intégrale définie dépend de $C$`],
      correct: 1,
      explain: "La constante C s'annule dans F(b) − F(a) : le résultat est un nombre.",
    },
  },

  /* ============================ CHAPITRE B ============================ */
  {
    id: "B1",
    chapter: "B",
    title: "Qu'est-ce qu'une équation différentielle ?",
    summary: "L'inconnue est une fonction ; champ de pentes.",
    minutes: 20,
    activities: ["1", "5"],
    intuition: (
      <>
        {T("Dans une équation comme $x^2=4$, l'inconnue est un nombre. Dans $y'=2y$, l'inconnue est une fonction $y$ : on cherche toutes les fonctions dont la dérivée est le double d'elles-mêmes.")}
        {T("L'équation donne, en chaque point $(x,y)$ du plan, la pente que doit avoir une solution qui passe par là. Le tracé de petits segments de cette pente s'appelle un champ de pentes.")}
      </>
    ),
    statement: (
      <Callout kind="def">
        <Tx t="Une équation différentielle du premier ordre s'écrit $y'=\varphi(x,y)$. Une solution sur un intervalle $I$ est une fonction $y$ dérivable sur $I$ telle que $y'(x)=\varphi(x,y(x))$ pour tout $x\in I$." />
        <Tx t="Cas le plus simple : $y'=f(x)$. Les solutions sont exactement les primitives de $f$." />
      </Callout>
    ),
    proofTitle: "Méthode : tester une solution",
    proof: (
      <Callout kind="method">
        <Tx t="Pour vérifier qu'une fonction est solution : la dériver, puis remplacer $y$ et $y'$ dans l'équation. Exemple : $y=e^{2x}$ pour $y'=2y$ : $y'=2e^{2x}=2y\ \checkmark$." />
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="Pour $y'=y$, en un point d'ordonnée $y=3$ la pente vaut $3$ ; en un point d'ordonnée $y=-1$ la pente vaut $-1$. Les solutions « suivent » les segments." />
      </Callout>
    ),
    visualTitle: "Explorer un champ de pentes (y′ = ay)",
    visual: <OdePlayground mode="ay" />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Chercher « la valeur de $y$ » comme pour une équation ordinaire. Ici la réponse est une fonction (ou une famille de fonctions), pas un nombre." />
      </Callout>
    ),
    quiz: {
      q: r`Pour $y'=y$, quelle est la pente du champ de pentes au point $(0;\,2)$ ?`,
      options: ["0", "1", "2", "4"],
      correct: 2,
      explain: r`La pente est $y'=y=2$ en ce point.`,
    },
  },
  {
    id: "B2",
    chapter: "B",
    title: "L'équation y′ = f(x)",
    summary: "Les solutions sont les primitives de f.",
    minutes: 15,
    activities: [],
    intuition: T("Ici la pente ne dépend que de $x$ : le champ de pentes est le même sur toute une verticale. Les solutions sont donc des copies translatées verticalement les unes des autres."),
    statement: (
      <Callout kind="thm">
        <Tx t="Soit $f$ continue sur $I$ et $F$ une primitive de $f$. Les solutions de $y'=f(x)$ sur $I$ sont les fonctions $y(x)=F(x)+C$, $C\in\mathbb{R}$. La condition $y(x_0)=y_0$ détermine une unique solution." />
      </Callout>
    ),
    proofTitle: "Preuve",
    proof: (
      <Callout kind="proof">
        <Tx t="$y$ solution $\iff y'=f=F'\iff (y-F)'=0\iff y-F$ constante sur l'intervalle $I$ (théorème de la leçon A3)." />
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="$y'=\cos x$, $y(0)=2$ : $y=\sin x+C$ et $y(0)=C=2$. Solution : $y(x)=\sin x+2$." />
      </Callout>
    ),
    visualTitle: "Famille de solutions et translations",
    visual: <OdePlayground mode="fx" />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Oublier la constante, ou la déterminer avec une valeur de $y'$ au lieu d'une valeur de $y$ (la condition initiale porte sur $y$)." />
      </Callout>
    ),
    quiz: {
      q: r`Solution de $y'=3x^2$ avec $y(1)=4$ :`,
      options: [r`$y=x^3+3$`, r`$y=x^3+4$`, r`$y=6x-2$`, r`$y=x^3$`],
      correct: 0,
      explain: r`$y=x^3+C$ et $y(1)=1+C=4\Rightarrow C=3$.`,
    },
  },
  {
    id: "B3",
    chapter: "B",
    title: "L'équation y′ = ay",
    summary: "y = C·e^(ax), croissance, décroissance, condition initiale.",
    minutes: 30,
    activities: ["5", "7", "1"],
    intuition: T("La variation est proportionnelle à la quantité elle-même : plus il y en a, plus elle varie vite. Si $a>0$ la quantité croît (explosion), si $a<0$ elle décroît vers $0$ (désintégration, absorption, résistance)."),
    statement: (
      <Callout kind="thm">
        <Tx t="Les solutions de $y'=ay$ sur $\mathbb{R}$ sont les fonctions" />
        <MB t="y(x)=C\,e^{ax},\quad C\in\mathbb{R}." />
        <Tx t="Pour $y(x_0)=y_0$ donné, il y a une unique solution : $y(x)=y_0\,e^{a(x-x_0)}$. En particulier $y(0)=y_0\Rightarrow y(x)=y_0e^{ax}$." />
      </Callout>
    ),
    proofTitle: "Preuve (idée de φ)",
    proof: (
      <Callout kind="proof">
        <Tx t="Si $y$ est solution, posons $\varphi(x)=y(x)\,e^{-ax}$. Alors" />
        <MB t="\varphi'(x)=y'(x)e^{-ax}-a\,y(x)e^{-ax}=\bigl(y'(x)-ay(x)\bigr)e^{-ax}=0." />
        <Tx t="Donc $\varphi$ est constante sur $\mathbb{R}$ : $\varphi=C$, d'où $y=Ce^{ax}$. Réciproquement $(Ce^{ax})'=aCe^{ax}$ : c'est bien une solution." />
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="$y'=-2y$, $y(0)=5$ : $y(x)=5e^{-2x}$. On a $y(1)=5e^{-2}\approx0{,}68$. La solution décroît vers $0$ sans jamais l'atteindre." />
      </Callout>
    ),
    visualTitle: "Faire varier a et la condition initiale y(0)",
    visual: <OdePlayground mode="ay" />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Écrire $y=e^{ax}$ sans constante, ou croire que $C$ est toujours égal à $1$. $C$ est fixée par la condition initiale : $C=y(0)$." />
      </Callout>
    ),
    quiz: {
      q: r`La solution de $y'=3y$ avec $y(0)=2$ est :`,
      options: [r`$y=3e^{2x}$`, r`$y=2e^{3x}$`, r`$y=2e^{x/3}$`, r`$y=e^{3x}+1$`],
      correct: 1,
      explain: r`$y=Ce^{3x}$ et $y(0)=C=2$.`,
    },
  },
  {
    id: "B4",
    chapter: "B",
    title: "L'équation y′ = ay + b",
    summary: "Équilibre y* = −b/a, changement z = y − y*, cas a = 0.",
    minutes: 35,
    activities: ["1", "2", "6"],
    intuition: T("Le terme constant $b$ crée un état d'équilibre : une valeur $y^*$ où la variation s'annule. L'idée est de mesurer l'écart à cet équilibre, qui lui obéit à l'équation simple $z'=az$."),
    statement: (
      <>
        <Callout kind="thm">
          <Tx t="Pour $a\neq0$ : l'équilibre est $y^*=-\dfrac ba$, et les solutions de $y'=ay+b$ sont" />
          <MB t="y(x)=C\,e^{ax}-\frac ba,\quad C\in\mathbb{R}." />
          <Tx t="Avec $y(0)=y_0$ : $C=y_0+\dfrac ba=y_0-y^*$." />
        </Callout>
        <Callout kind="note" title="Cas a = 0">
          <Tx t="$y'=b$ : c'est le cas $y'=f(x)$ avec $f$ constante. Solutions : $y(x)=bx+C$ (une droite). Il n'y a pas d'équilibre sauf si $b=0$." />
        </Callout>
      </>
    ),
    proofTitle: "Preuve (retour au cas homogène)",
    proof: (
      <Callout kind="proof">
        <Tx t="Posons $z=y-y^*$. Comme $ay^*+b=0$ :" />
        <MB t="z'=y'=ay+b=a(y-y^*)+(ay^*+b)=az." />
        <Tx t="Donc $z=Ce^{ax}$ et $y=Ce^{ax}+y^*=Ce^{ax}-\frac ba$." />
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="$y'=0{,}5\,y-4$, $y(0)=12$. Équilibre : $y^*=-\dfrac{-4}{0{,}5}=8$. $z=y-8$ vérifie $z'=0{,}5z$, $z(0)=4$, donc $z=4e^{x/2}$ et" />
        <MB t="y(x)=4e^{x/2}+8." />
        <Tx t="Vérification : $y'=2e^{x/2}$ et $0{,}5y-4=2e^{x/2}+4-4$ ✓. Ici $a>0$ : l'équilibre $8$ est repoussant ; la solution part de $12$ au-dessus de $8$ et croît." />
      </Callout>
    ),
    visualTitle: "Équilibre, condition initiale et solution",
    visual: <OdePlayground mode="ayb" />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Écrire $y^*=\dfrac ba$ (signe oublié) ou $C=y_0$ : la constante est $C=y_0-y^*$, pas $y_0$." />
      </Callout>
    ),
    quiz: {
      q: r`Quel est l'équilibre de $y'=-3y+12$ ?`,
      options: ["−4", "4", "12", "−12"],
      correct: 1,
      explain: r`$y^*=-\dfrac{b}{a}=-\dfrac{12}{-3}=4$.`,
    },
  },
  {
    id: "B5",
    chapter: "B",
    title: "Interprétation graphique : comparer",
    summary: "Translations, exponentielles, équilibre : trois comportements.",
    minutes: 20,
    activities: ["2", "6"],
    intuition: T("Les trois types d'équations produisent trois « allures » de familles de courbes. Savoir lire l'équation, son champ de pentes et sa solution ensemble est la clé de l'interprétation."),
    statement: (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 text-left">
              <th className="border border-slate-300 px-3 py-2">Équation</th>
              <th className="border border-slate-300 px-3 py-2">Solutions</th>
              <th className="border border-slate-300 px-3 py-2">Allure de la famille</th>
            </tr>
          </thead>
          <tbody>
            <tr><td className="border border-slate-300 px-3 py-2"><M t="y'=f(x)" /></td><td className="border border-slate-300 px-3 py-2"><M t="F(x)+C" /></td><td className="border border-slate-300 px-3 py-2">translations verticales</td></tr>
            <tr><td className="border border-slate-300 px-3 py-2"><M t="y'=ay" /></td><td className="border border-slate-300 px-3 py-2"><M t="Ce^{ax}" /></td><td className="border border-slate-300 px-3 py-2">exponentielles multipliées par C ; croissance (a&gt;0) ou décroissance (a&lt;0)</td></tr>
            <tr><td className="border border-slate-300 px-3 py-2"><M t="y'=ay+b" /></td><td className="border border-slate-300 px-3 py-2"><M t="Ce^{ax}-\frac ba" /></td><td className="border border-slate-300 px-3 py-2">exponentielles centrées sur l'équilibre y* ; stable si a&lt;0</td></tr>
          </tbody>
        </table>
      </div>
    ),
    proofTitle: "Méthode : lire un graphique",
    proof: (
      <Callout kind="method">
        <ol className="list-decimal space-y-1 pl-5">
          <li>Les courbes se déduisent-elles l'une de l'autre par translation verticale ? → <M t="y'=f(x)" />.</li>
          <li>Une horizontale joue-t-elle le rôle d'asymptote commune ? → <M t="y'=ay+b" />, équilibre = cette horizontale.</li>
          <li>Les pentes s'annulent-elles là où <M t="y=0" /> ? → <M t="y'=ay" />.</li>
        </ol>
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="Si $a<0$ dans $y'=ay+b$, toutes les solutions convergent vers $y^*=-b/a$ quand $x\to+\infty$ : c'est le principe du refroidissement, de la vitesse limite, etc." />
      </Callout>
    ),
    visualTitle: "Trois équations, trois familles, mêmes curseurs",
    visual: <CompareWidget />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Confondre les translations de $y'=f(x)$ (écart constant) avec la famille de $y'=ay$ (écart proportionnel à $e^{ax}$)." />
      </Callout>
    ),
    quiz: {
      q: r`Pour $y'=ay$ avec $a<0$, que deviennent toutes les solutions quand $x\to+\infty$ ?`,
      options: [r`Elles tendent vers $0$`, r`Elles tendent vers $+\infty$`, "Elles sont constantes", r`Elles tendent vers $-b/a$`],
      correct: 0,
      explain: r`$Ce^{ax}\to0$ si $a<0$ (et il n'y a pas de terme $b$).`,
    },
  },
  {
    id: "B6",
    chapter: "B",
    title: "Méthode d'Euler",
    summary: "Pas de tangente, erreur et taille du pas h.",
    minutes: 30,
    activities: ["3", "1"],
    intuition: T("Quand on ne sait pas résoudre exactement, on avance pas à pas : à chaque étape on suit la tangente (la pente donnée par l'équation) sur une petite distance $h$, puis on recalcule la pente."),
    statement: (
      <Callout kind="def" title="Schéma d'Euler pour y′ = f(t, y)">
        <MB t="t_{n+1}=t_n+h,\qquad y_{n+1}=y_n+h\,f(t_n,y_n)." />
        <Tx t="Interprétation : $y_{n+1}$ est l'ordonnée au point d'abscisse $t_{n+1}$ de la tangente à la solution passant par $(t_n,y_n)$." />
      </Callout>
    ),
    proofTitle: "Méthode de calcul à la main",
    proof: (
      <Callout kind="method">
        <ol className="list-decimal space-y-1 pl-5">
          <li><Tx t="Partir de $(t_0,y_0)$ et fixer $h$." /></li>
          <li><Tx t="Calculer la pente $p_n=f(t_n,y_n)$." /></li>
          <li><Tx t="Poser $y_{n+1}=y_n+h\,p_n$ et $t_{n+1}=t_n+h$." /></li>
          <li>Recommencer.</li>
        </ol>
      </Callout>
    ),
    example: (
      <Callout kind="example">
        <Tx t="$y'=y$, $y(0)=1$, $h=0{,}25$ : $y_{n+1}=1{,}25\,y_n$, donc" />
        <MB t="1\ ;\ 1{,}25\ ;\ 1{,}5625\ ;\ 1{,}953125\ ;\ 2{,}44140625\quad (t=0;\,0{,}25;\,\dots;\,1)." />
        <Tx t="La valeur exacte est $y(1)=e\approx2{,}71828$ : l'erreur vaut environ $0{,}277$. Avec $h$ plus petit, l'erreur diminue." />
      </Callout>
    ),
    visualTitle: "Euler contre la solution exacte",
    visual: <EulerWidget />,
    mistake: (
      <Callout kind="mistake">
        <Tx t="Confondre Euler avec les sommes de rectangles. Les rectangles estiment une aire sous une courbe connue ; Euler construit une courbe inconnue, et la pente utilisée dépend de la valeur $y_n$ déjà approchée." />
      </Callout>
    ),
    quiz: {
      q: r`Pour $y'=y$, $y(0)=1$ et $h=0{,}5$, que vaut $y_1$ ?`,
      options: ["1,25", "1,5", "2", "0,5"],
      correct: 1,
      explain: r`$y_1=y_0+h\,y_0=1+0{,}5\times1=1{,}5$.`,
    },
  },
];

export const lessonById = (id: string) => lessons.find((l) => l.id === id);
