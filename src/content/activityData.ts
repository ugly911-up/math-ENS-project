import type { QuizDef } from "@/components/ui";
import { decayN, jouleTemperature, parachutistSpeed, planetTemperature, intensity } from "@/lib/solvers";

const r = String.raw;

export interface ActivityDef {
  id: string;
  num: number;
  title: string;
  short: string;
  domain: string;
  icon: string;
  complement: boolean;
  lessons: string[];
  question: string;
  phenomenon: string[];
  model: string[];
  prediction: QuizDef;
  questions: { q: string; hints: string[]; solution: string }[];
  summary: string[];
  assumptions: string[];
  paper: { params: string; xLabel: string; yLabel: string; xs: number[]; f: (x: number) => number };
}

export const activities: ActivityDef[] = [
  {
    id: "1",
    num: 1,
    title: "Mécanique : le parachutiste",
    short: "Pourquoi la vitesse d'un parachutiste tend-elle vers une limite ?",
    domain: "Mécanique",
    icon: "🪂",
    complement: false,
    lessons: ["B3", "B4"],
    question: "Pourquoi la vitesse d'un parachutiste en chute augmente-t-elle d'abord, puis se rapproche-t-elle d'une valeur limite ?",
    phenomenon: [
      "Au départ, la vitesse est nulle : seul le poids agit, le parachutiste accélère avec l'accélération g. Plus il va vite, plus la résistance de l'air (frottement) s'oppose au mouvement.",
      "La résistance croît avec la vitesse. Lorsqu'elle compense exactement le poids, la vitesse n'augmente plus : c'est la vitesse limite.",
    ],
    model: [r`v'(t)=g-\dfrac{k}{m}\,v(t),\qquad v(0)=0`, r`v(t)=\dfrac{mg}{k}\left(1-e^{-kt/m}\right),\qquad v_\infty=\dfrac{mg}{k}`],
    prediction: {
      q: r`Sans changer $k$ ni $g$, on **double la masse** $m$. La vitesse limite $v_\infty=\dfrac{mg}{k}$ va…`.replace(/\*\*/g, ""),
      options: ["doubler", "être divisée par 2", "rester la même", "être multipliée par 4"],
      correct: 0,
      explain: r`$v_\infty=\dfrac{mg}{k}$ est proportionnelle à $m$. Mais le temps caractéristique $m/k$ double aussi : on atteint la limite plus lentement.`,
    },
    questions: [
      { q: r`À $t=0$, que valent $v$ et $v'$ ? Que dit-on de la résistance de l'air à cet instant ?`, hints: [r`Utilisez $v(0)=0$ dans l'équation.`, r`Le terme $\dfrac km v$ s'annule quand $v=0$.`], solution: r`$v(0)=0$ et $v'(0)=g-\dfrac km\times0=g$. La résistance est nulle : l'accélération initiale vaut $g\approx9{,}81\ \mathrm{m/s^2}$.` },
      { q: r`Calculer la vitesse limite à partir de l'équation (chercher $v'=0$), puis pour $m=80$ kg, $k=12$ kg/s, $g=9{,}81$.`, hints: [r`Résoudre $g-\dfrac km v=0$.`, r`C'est l'équilibre $y^*=-b/a$ avec $a=-k/m$, $b=g$.`], solution: r`$g-\dfrac km v=0\Rightarrow v_\infty=\dfrac{mg}{k}=\dfrac{80\times9{,}81}{12}\approx65{,}4\ \mathrm{m/s}$.` },
      { q: r`Comment $v_\infty$ varie-t-elle quand $m$ double ? quand $k$ double ? Vérifiez avec les curseurs.`, hints: [r`$v_\infty$ est le quotient $mg/k$.`], solution: r`$m\to2m$ : $v_\infty$ double. $k\to2k$ : $v_\infty$ est divisée par $2$. Le temps caractéristique $\tau=m/k$ varie aussi (doublé si $m$ double ; divisé par 2 si $k$ double).` },
      { q: r`Vérifier que $v(t)=\dfrac{mg}{k}(1-e^{-kt/m})$ est solution de l'équation avec $v(0)=0$.`, hints: [r`Calculez $v'(t)$ : dérivée de $e^{-kt/m}$.`, r`Comparez avec $g-\dfrac km v(t)$.`], solution: r`$v'(t)=\dfrac{mg}{k}\cdot\dfrac km e^{-kt/m}=g\,e^{-kt/m}$ et $g-\dfrac km v=g-g(1-e^{-kt/m})=g\,e^{-kt/m}$ ✓. De plus $v(0)=0$.` },
    ],
    summary: [r`L'équation $v'=g-\dfrac kmv$ est du type $y'=ay+b$ avec $a=-\dfrac km<0$ et $b=g$.`, r`L'équilibre $y^*=-b/a=\dfrac{mg}{k}$ est la vitesse limite ; comme $a<0$, il attire toutes les solutions.`, r`La condition initiale $v(0)=0$ fixe la constante : $C=-\dfrac{mg}{k}$.`],
    assumptions: ["Gravité constante (faible variation d'altitude).", "Frottement proportionnel à la vitesse (linéaire) ; en réalité il est souvent proportionnel à v² à grande vitesse.", "Coefficient k constant : on ne modélise pas l'ouverture du parachute.", "Mouvement vertical, pas de vent, poussée d'Archimède négligée."],
    paper: { params: "m = 80 kg ; k = 12 kg/s ; g = 9,81 m/s²", xLabel: "t (s)", yLabel: "v(t) (m/s)", xs: [0, 5, 10, 15, 20, 30], f: (t) => parachutistSpeed(t, 80, 9.81, 12) },
  },
  {
    id: "2",
    num: 2,
    title: "Électricité : l'effet Joule",
    short: "Pourquoi un fil chauffe-t-il et atteint-il une température d'équilibre ?",
    domain: "Électricité",
    icon: "⚡",
    complement: false,
    lessons: ["B4", "B5"],
    question: "Pourquoi un fil parcouru par un courant s'échauffe-t-il, et pourquoi sa température peut-elle se stabiliser ?",
    phenomenon: ["Le courant dégage dans le fil une puissance thermique P (effet Joule). Cette énergie fait monter la température.", "Plus le fil est chaud par rapport à l'air ambiant, plus il perd d'énergie. La température se stabilise quand les pertes compensent exactement la puissance reçue."],
    model: [r`c\,\theta'(t)=P-K\bigl(\theta(t)-\theta_{amb}\bigr)\iff\theta'=\dfrac Pc-\dfrac Kc(\theta-\theta_{amb})`, r`\theta_{eq}=\theta_{amb}+\dfrac PK,\qquad \theta(t)=\theta_{eq}+(\theta_0-\theta_{eq})\,e^{-Kt/c}`, r`P=\dfrac{U^2}{R}\ \text{(si l'on donne } U \text{ et } R)`],
    prediction: {
      q: r`On **double** la puissance $P$ (autres paramètres fixes). L'élévation de température à l'équilibre $\theta_{eq}-\theta_{amb}$…`.replace(/\*\*/g, ""),
      options: ["double", "est divisée par 2", "ne change pas", "double aussi la durée pour l'atteindre"],
      correct: 0,
      explain: r`$\theta_{eq}-\theta_{amb}=P/K$ est proportionnelle à $P$. La durée de convergence ($\tau=c/K$) ne dépend pas de $P$.`,
    },
    questions: [
      { q: r`Calculer $\theta_{eq}$ pour $P=20$ W, $K=0{,}5$ W/°C, $\theta_{amb}=20$ °C.`, hints: [r`À l'équilibre $\theta'=0$.`], solution: r`$P-K(\theta_{eq}-\theta_{amb})=0\Rightarrow\theta_{eq}=20+\dfrac{20}{0{,}5}=60$ °C.` },
      { q: r`Quels paramètres modifient $\theta_{eq}$ ? Lesquels modifient seulement la vitesse de convergence ?`, hints: [r`Regardez la formule $\theta_{eq}=\theta_{amb}+P/K$ et la constante de temps $c/K$.`], solution: r`$\theta_{eq}$ dépend de $P$, $K$ et $\theta_{amb}$. La capacité $c$ et la température initiale $\theta_0$ n'ont aucune influence sur $\theta_{eq}$ ; $c$ ralentit la convergence ($\tau=c/K$) et $\theta_0$ fixe seulement le point de départ.` },
      { q: r`Avec $U=12$ V et $R=6\ \Omega$, calculer $P$ puis la nouvelle température d'équilibre (autres valeurs inchangées).`, hints: [r`$P=U^2/R$.`], solution: r`$P=\dfrac{144}{6}=24$ W donc $\theta_{eq}=20+\dfrac{24}{0{,}5}=68$ °C.` },
      { q: r`Écrire l'équation sous la forme $y'=ay+b$ et identifier $a$, $b$ et l'équilibre $-b/a$.`, hints: [r`Développez $-\dfrac Kc(\theta-\theta_{amb})$.`], solution: r`$\theta'=-\dfrac Kc\,\theta+\dfrac{P+K\theta_{amb}}{c}$ : $a=-\dfrac Kc$, $b=\dfrac{P+K\theta_{amb}}c$, $-\dfrac ba=\dfrac{P+K\theta_{amb}}{K}=\theta_{amb}+\dfrac PK$ ✓.` },
    ],
    summary: [r`Le chauffage de Joule est une équation $y'=ay+b$ avec $a=-K/c<0$ : un équilibre stable.`, r`L'équilibre $\theta_{amb}+P/K$ ne dépend pas de la condition initiale.`, r`La constante de temps $\tau=c/K$ mesure la rapidité (≈ 95 % de l'écart après $3\tau$).`],
    assumptions: ["Puissance P constante (la résistance électrique varie en réalité avec la température).", "Pertes proportionnelles à l'écart de température (loi de Newton) ; le rayonnement suit plutôt T⁴.", "Température uniforme dans tout le fil ; K et c constants."],
    paper: { params: "P = 20 W ; K = 0,5 W/°C ; c = 40 J/°C ; θamb = 20 °C ; θ0 = 25 °C", xLabel: "t (s)", yLabel: "θ(t) (°C)", xs: [0, 50, 100, 150, 200, 300], f: (t) => jouleTemperature(t, 20, 0.5, 40, 20, 25) },
  },
  {
    id: "3",
    num: 3,
    title: "Python 1 : atelier Euler",
    short: "Approcher y′ = f(t, y) par la méthode d'Euler, en Python.",
    domain: "Python",
    icon: "🐍",
    complement: false,
    lessons: ["B6"],
    question: "Comment un ordinateur construit-il une solution approchée d'une équation différentielle qu'il ne sait pas (ou ne veut pas) résoudre exactement ?",
    phenomenon: ["On remplace la courbe inconnue par une ligne brisée : à chaque pas, on suit la tangente donnée par l'équation sur une distance h.", "Plus h est petit, plus la ligne brisée colle à la vraie courbe — mais il faut plus de calculs. Sur [0 ; 1] avec y′ = y, y(0) = 1, on compare à la solution exacte eᵗ."],
    model: [r`t_{n+1}=t_n+h,\qquad y_{n+1}=y_n+h\,f(t_n,y_n)`, r`y'=ay+b\ \Rightarrow\ y_{n+1}=(1+ah)\,y_n+bh`],
    prediction: {
      q: r`On passe de $h=0{,}25$ à $h=0{,}125$ pour $y'=y$, $y(0)=1$. L'erreur finale en $t=1$ va…`,
      options: ["environ diminuer de moitié", "être multipliée par 2", "ne pas changer", "devenir nulle"],
      correct: 0,
      explain: "La méthode d'Euler est d'ordre 1 : l'erreur est environ proportionnelle à h. Elle ne devient jamais nulle.",
    },
    questions: [
      { q: r`À la main, calculer $y_1,\dots,y_4$ pour $y'=y$, $y(0)=1$, $h=0{,}25$.`, hints: [r`$y_{n+1}=y_n+0{,}25\,y_n=1{,}25\,y_n$.`], solution: r`$1{,}25\ ;\ 1{,}5625\ ;\ 1{,}953125\ ;\ 2{,}44140625$ (puis comparer avec $e\approx2{,}71828$ : erreur ≈ 0,277).` },
      { q: r`Comment évolue l'erreur finale lorsqu'on divise $h$ par $2$ ? Testez $h=0{,}5;\,0{,}25;\,0{,}125$.`, hints: [r`Notez l'erreur maximale affichée pour chaque $h$.`], solution: r`L'erreur est à peu près divisée par $2$ à chaque fois (≈ 0,47 ; 0,27 ; 0,14).` },
      { q: r`Choisir $y'=-ky$ avec $k=2$, $y(0)=1$ et $h=1$. Que donne Euler ? Comparez à $e^{-2t}$.`, hints: [r`Calculez $y_1=y_0(1-kh)$.`], solution: r`$y_{n+1}=(1-2)y_n=-y_n$ : les valeurs alternent $1,-1,1,\dots$ alors que la vraie solution reste positive et tend vers $0$. Un pas trop grand donne un résultat faux : il faut $h$ petit devant $1/k$.` },
      { q: "Dans le code, quelle ligne réalise le « pas de tangente » ?", hints: ["Cherchez la ligne qui calcule le nouveau y."], solution: r`La ligne « y = y + h * f(t, y) » : pente $f(t_n,y_n)$ multipliée par $h$, ajoutée à $y_n$.` },
    ],
    summary: ["Euler transforme une équation différentielle en une récurrence facile à programmer.", "L'erreur diminue avec h mais ne disparaît jamais ; les erreurs s'accumulent.", "Euler n'est pas une somme de rectangles : la pente dépend de la valeur approchée y_n."],
    assumptions: ["Le pas h est constant.", "Seule la méthode d'Euler explicite (ordre 1) est présentée.", "Python s'exécute dans votre navigateur (Pyodide) quand il est chargé ; sinon une simulation JavaScript, clairement étiquetée, est affichée."],
    paper: { params: "y' = y ; y(0) = 1 ; h = 0,25 (n = valeur de l'indice)", xLabel: "n (t = 0,25 n)", yLabel: "yₙ (Euler)", xs: [0, 1, 2, 3, 4], f: (n) => Math.pow(1.25, n) },
  },
  {
    id: "4",
    num: 4,
    title: "Python 2 : visualiseur de primitives",
    short: "Explorer f, une primitive F et la famille F + C.",
    domain: "Python",
    icon: "📈",
    complement: false,
    lessons: ["A1", "A2", "A4"],
    question: "Comment voir qu'ajouter une constante à une primitive la translate sans changer sa dérivée ?",
    phenomenon: ["Pour une fonction f, on trace une primitive F puis F + C. La courbe de F + C est la courbe de F décalée verticalement.", "En un point choisi, la tangente à F et celle à F + C sont parallèles : leur pente vaut f(x₀)."],
    model: [r`F'(x)=f(x)\ \Rightarrow\ (F+C)'(x)=f(x)`, r`f(x)=\dfrac1x\ \Rightarrow\ F(x)=\ln(x)+C,\quad x>0`],
    prediction: {
      q: r`On passe de $C=0$ à $C=3$. Que se passe-t-il pour la pente de la tangente en $x_0$ ?`,
      options: ["Elle reste égale à $f(x_0)$", "Elle augmente de 3", "Elle est multipliée par 3", "Elle devient nulle"],
      correct: 0,
      explain: r`$(F+C)'=F'=f$ : la pente ne dépend pas de $C$.`,
    },
    questions: [
      { q: r`Pour $f(x)=2x$, vérifier que $F(x)+C=x^2+C$ a pour dérivée $2x$ quel que soit $C$.`, hints: [r`La dérivée d'une constante est $0$.`], solution: r`$(x^2+C)'=2x+0=2x$. Sur le graphique, les courbes sont translatées et les tangentes en $x_0$ sont parallèles.` },
      { q: r`Pour $f(x)=\dfrac1x$, pourquoi le domaine est-il limité à $x>0$ ?`, hints: [r`Quel est l'ensemble de définition de $\ln$ ?`], solution: r`$\ln(x)$ n'est défini que pour $x>0$ ; l'outil refuse donc les intervalles contenant $0$ ou des valeurs négatives.` },
      { q: r`Pour $f(x)=3x^2$, trouver $C$ pour que la courbe passe par $(1\,;\,3)$.`, hints: [r`$F(x)+C=x^3+C$.`], solution: r`$1+C=3\Rightarrow C=2$ : $F(x)=x^3+2$.` },
      { q: "Que change C ? Que ne change-t-il pas ?", hints: ["Comparez la hauteur de la courbe et la pente de la tangente."], solution: "C translate verticalement la courbe (hauteur modifiée). Il ne change ni la forme de la courbe, ni la pente des tangentes, ni la fonction f." },
    ],
    summary: ["F et F + C ont la même dérivée : f.", "Toutes les primitives sont verticalement translatées les unes des autres (sur un intervalle).", "Le domaine compte : ln(x) et 1/x exigent x > 0."],
    assumptions: ["Les tracés sont des échantillons (120 points) de fonctions : ils illustrent, ils ne démontrent pas.", "La pente de la tangente est un taux d'accroissement numérique.", "Le code modifiable est exécuté uniquement dans votre navigateur, dans un Worker isolé, avec un temps limité."],
    paper: { params: "f(x) = 2x ; F(x) + C = x² + C avec C = 1", xLabel: "x", yLabel: "F(x) + C", xs: [-2, -1, 0, 1, 2], f: (x) => x * x + 1 },
  },
  {
    id: "5",
    num: 5,
    title: "Univers : radioactivité et météorites",
    short: "Quelle quantité d'isotope radioactif reste-t-il après un temps t ?",
    domain: "Univers",
    icon: "☄️",
    complement: true,
    lessons: ["B3"],
    question: "Comment un modèle exponentiel décrit-il la quantité restante d'un isotope radioactif dans une météorite ?",
    phenomenon: ["Chaque noyau radioactif a, à chaque instant, la même probabilité de se désintégrer. Le nombre de désintégrations par unité de temps est donc proportionnel au nombre de noyaux restants.", "La demi-vie T½ est la durée au bout de laquelle la quantité est divisée par 2 — elle ne dépend pas de la quantité de départ."],
    model: [r`N'(t)=-\lambda N(t)`, r`N(t)=N_0\,e^{-\lambda t},\qquad T_{1/2}=\dfrac{\ln 2}{\lambda}`],
    prediction: {
      q: r`Quelle fraction de la quantité initiale reste-t-il après **trois** demi-vies ?`.replace(/\*\*/g, ""),
      options: ["1/3", "1/6", "1/8", "1/9"],
      correct: 2,
      explain: r`À chaque demi-vie on divise par $2$ : $\left(\dfrac12\right)^3=\dfrac18$.`,
    },
    questions: [
      { q: r`Montrer que $N(T_{1/2})=\dfrac{N_0}{2}$ lorsque $T_{1/2}=\dfrac{\ln2}{\lambda}$.`, hints: [r`Calculez $\lambda T_{1/2}$.`], solution: r`$N(T_{1/2})=N_0e^{-\lambda\ln2/\lambda}=N_0e^{-\ln2}=\dfrac{N_0}{2}$.` },
      { q: r`Estimer (puis vérifier avec l'outil) la fraction restante après 1, 2 et 3 demi-vies.`, hints: [r`Divisez par 2 à chaque fois.`], solution: r`$50\ \%$, $25\ \%$, $12{,}5\ \%$.` },
      { q: r`Calculer $T_{1/2}$ pour $\lambda=0{,}1\ \mathrm{Ma^{-1}}$.`, hints: [r`$T_{1/2}=\ln2/\lambda$ avec $\ln2\approx0{,}693$.`], solution: r`$T_{1/2}=\dfrac{0{,}693}{0{,}1}\approx6{,}93$ Ma.` },
      { q: r`Si $\lambda$ double, que devient $T_{1/2}$ ? Que devient la fraction restante à un instant donné ?`, hints: [r`$T_{1/2}$ est inversement proportionnelle à $\lambda$.`], solution: r`$T_{1/2}$ est divisée par $2$ ; la quantité décroît plus vite : à un instant $t$ la fraction restante est $e^{-2\lambda t}=(e^{-\lambda t})^2$, donc plus petite.` },
    ],
    summary: [r`$N'=-\lambda N$ est une équation $y'=ay$ avec $a=-\lambda<0$.`, r`La solution $N_0e^{-\lambda t}$ décroît vers $0$ sans jamais l'atteindre.`, r`$T_{1/2}=\ln2/\lambda$ ne dépend pas de $N_0$.`],
    assumptions: ["Application complémentaire, non exigible au programme.", "Modèle à un seul isotope « père ». La datation radiométrique réelle exige d'autres informations : systèmes isotopiques, quantité initiale de l'isotope « fils », histoire de l'échantillon (échanges, chauffage…).", "Le taux λ est supposé constant."],
    paper: { params: "N0 = 100 ; λ = 0,1 Ma⁻¹", xLabel: "t (Ma)", yLabel: "N(t)", xs: [0, 5, 10, 15, 20, 30], f: (t) => decayN(t, 100, 0.1) },
  },
  {
    id: "6",
    num: 6,
    title: "Réponse thermique d'une planète",
    short: "Vers quel équilibre la température de surface évolue-t-elle ?",
    domain: "Sciences de la Terre et de l'Univers",
    icon: "🌍",
    complement: true,
    lessons: ["B4"],
    question: "Pourquoi la température de surface d'une planète peut-elle se rapprocher d'un nouvel équilibre après un changement du bilan d'énergie ?",
    phenomenon: ["Si la planète reçoit plus d'énergie qu'elle n'en perd, elle se réchauffe ; sinon elle se refroidit. L'écart au bilan diminue quand la température approche de sa valeur d'équilibre.", "Le modèle suppose que la vitesse de variation est proportionnelle à l'écart avec l'équilibre."],
    model: [r`T'(t)=r\,\bigl(T_{eq}-T(t)\bigr),\qquad r>0`, r`T(t)=T_{eq}+(T_0-T_{eq})\,e^{-rt}`, r`T'=-r\,T+r\,T_{eq}\ :\ y'=ay+b\ \text{ avec } a=-r,\ b=rT_{eq}`],
    prediction: {
      q: r`On suppose $T_0<T_{eq}$. Le signe de $T'(0)$ est…`,
      options: ["positif : réchauffement", "négatif : refroidissement", "nul", "impossible à savoir"],
      correct: 0,
      explain: r`$T'(0)=r(T_{eq}-T_0)>0$ : la température monte vers $T_{eq}$.`,
    },
    questions: [
      { q: r`Montrer que $T'=r(T_{eq}-T)$ s'écrit $y'=ay+b$ et identifier l'équilibre.`, hints: [r`Développez.`], solution: r`$T'=-rT+rT_{eq}$ : $a=-r$, $b=rT_{eq}$, équilibre $-\dfrac ba=T_{eq}$ ✓.` },
      { q: r`Que se passe-t-il si $T_0>T_{eq}$ ? Testez avec les curseurs.`, hints: [r`Étudiez le signe de $T_{eq}-T_0$.`], solution: r`$T'(0)<0$ : la température décroît (refroidissement) et se rapproche de $T_{eq}$ par au-dessus, sans jamais la dépasser.` },
      { q: r`Pour $r=0{,}2\ \mathrm{an^{-1}}$, calculer $\tau=1/r$ et la durée pour parcourir environ 95 % de l'écart ($3\tau$).`, hints: [r`$e^{-3}\approx0{,}05$.`], solution: r`$\tau=5$ ans et $3\tau=15$ ans.` },
      { q: r`Si $r$ double, que change-t-on à l'équilibre ? à la rapidité ?`, hints: [r`$T_{eq}$ apparaît-il dans une formule contenant $r$ ?`], solution: r`L'équilibre $T_{eq}$ reste inchangé ; la convergence est deux fois plus rapide ($\tau$ divisée par 2).` },
    ],
    summary: [r`La réponse thermique linéaire est une équation $y'=ay+b$ avec $a=-r<0$ : équilibre stable $T_{eq}$.`, r`La condition initiale $T_0$ détermine seulement le chemin, pas l'état final.`, r`$\tau=1/r$ est le temps caractéristique de la réponse.`],
    assumptions: ["Application complémentaire, non exigible au programme.", "Modèle pédagogique : ce n'est PAS un modèle climatique complet (une seule température, aucune rétroaction, aucun océan profond, aucune saison).", "T_eq est donné, pas calculé ; r est constant."],
    paper: { params: "T0 = 10 °C ; Teq = 15 °C ; r = 0,2 an⁻¹", xLabel: "t (ans)", yLabel: "T(t) (°C)", xs: [0, 2, 5, 10, 15, 25], f: (t) => planetTemperature(t, 10, 15, 0.2) },
  },
  {
    id: "7",
    num: 7,
    title: "Lumière à travers la poussière interstellaire",
    short: "Pourquoi l'intensité lumineuse décroît-elle dans un nuage de poussière ?",
    domain: "Astronomie",
    icon: "✨",
    complement: true,
    lessons: ["B3"],
    question: "Pourquoi l'intensité de la lumière d'une étoile diminue-t-elle en traversant un milieu poussiéreux ?",
    phenomenon: ["Sur chaque petite épaisseur traversée, une fraction constante de la lumière est absorbée par la poussière. La perte est donc proportionnelle à l'intensité encore présente.", "Plus le milieu est dense (κ grand), plus l'intensité chute vite."],
    model: [r`I'(x)=-\kappa\,I(x),\quad I(0)=I_0`, r`I(x)=I_0\,e^{-\kappa x},\qquad x_{1/2}=\dfrac{\ln2}{\kappa}`],
    prediction: {
      q: r`Si l'on **double** le coefficient d'atténuation $\kappa$, la distance nécessaire pour que l'intensité tombe de moitié…`.replace(/\*\*/g, ""),
      options: ["est divisée par 2", "double", "ne change pas", "devient nulle"],
      correct: 0,
      explain: r`$x_{1/2}=\ln2/\kappa$ est inversement proportionnelle à $\kappa$.`,
    },
    questions: [
      { q: r`Vérifier que $I(x)=I_0e^{-\kappa x}$ vérifie $I'=-\kappa I$ et $I(0)=I_0$.`, hints: [r`Dérivez $e^{-\kappa x}$.`], solution: r`$I'(x)=-\kappa I_0e^{-\kappa x}=-\kappa I(x)$ et $I(0)=I_0e^0=I_0$ ✓.` },
      { q: r`Calculer la distance $x_{1/2}$ pour $\kappa=0{,}5\ \mathrm{pc^{-1}}$.`, hints: [r`Résolvez $e^{-\kappa x}=\dfrac12$.`], solution: r`$x_{1/2}=\dfrac{\ln2}{0{,}5}\approx1{,}39$ pc.` },
      { q: r`Quelle fraction de $I_0$ reste-t-il après trois fois $x_{1/2}$ ? Comparez avec la radioactivité.`, hints: [r`C'est la même structure que pour les demi-vies.`], solution: r`$\left(\dfrac12\right)^3=12{,}5\ \%$. La loi est exactement la même que pour la radioactivité : la même équation $y'=-\kappa y$.` },
      { q: r`Comparer deux milieux $\kappa_1=0{,}3$ et $\kappa_2=1$ : lequel est le plus opaque ? quel est le rapport de leurs demi-distances ?`, hints: [r`Calculez $\ln2/\kappa$ pour chacun.`], solution: r`Le milieu 2 est plus opaque. $x_{1/2,1}\approx2{,}31$ pc et $x_{1/2,2}\approx0{,}69$ pc : rapport $\kappa_2/\kappa_1\approx3{,}3$.` },
    ],
    summary: [r`$I'=-\kappa I$ est une équation $y'=ay$ avec $a=-\kappa<0$.`, r`La solution décroît de façon exponentielle : une même épaisseur retire toujours la même fraction.`, r`La demi-distance $\ln2/\kappa$ joue le rôle de la demi-vie.`],
    assumptions: ["Application complémentaire, non exigible au programme.", "Absorption seule, milieu homogène. Les observations astronomiques réelles font aussi intervenir la diffusion et une dépendance à la longueur d'onde (la lumière bleue est plus atténuée : rougissement).", "Valeurs de κ et de distances choisies pour la lisibilité (pédagogiques)."],
    paper: { params: "I0 = 100 ; κ = 0,5 pc⁻¹", xLabel: "x (pc)", yLabel: "I(x)", xs: [0, 1, 2, 3, 4, 6], f: (x) => intensity(x, 100, 0.5) },
  },
];

export const activityById = (id: string) => activities.find((a) => a.id === id);
