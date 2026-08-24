# Enquête RSP — questionnaire de découverte

Application interne Rhône Solaire Pro : questionnaire de découverte terrain,
builder de questions et tableau de bord d'analyse, adossés à Firebase
(Authentication + Firestore, projet `questionnaire-rsp`).

Stack : **React 18 + Vite 6 + Firebase SDK v10 (modulaire)**.

## Démarrer en local

```bash
npm install
cp .env.example .env.local   # puis renseigner les clés Firebase
npm run dev
```

L'application démarre sur http://localhost:5173.

| Commande | Rôle |
| --- | --- |
| `npm run dev` | serveur de développement (HMR) |
| `npm run build` | build de production dans `dist/` |
| `npm run preview` | prévisualise le build de production |

## Architecture

```
src/
├── main.jsx              point d'entrée React
├── App.jsx               coquille : auth + routage entre les vues
├── theme.js              design tokens (couleurs, gradients, palette, types)
├── data/
│   ├── questions.js      référentiel des questions + sections
│   └── seed.js           comptes admin, commerciaux par défaut, analytics de repli
├── lib/
│   ├── firebase.js       init du SDK + messages d'erreur d'auth
│   ├── repository.js     toutes les requêtes Firestore
│   ├── analytics.js      agrégation des réponses (module pur)
│   ├── responseMapper.js réponses du formulaire → schéma « raw » historique
│   └── format.js         slugify, titleCase, dates FR, initiales
├── hooks/
│   ├── useAuth.js        parcours de connexion et session
│   ├── useResponses.js   réponses + commerciaux + écritures Firestore
│   ├── useQuestionnaire.js état du builder (édition, ajout, masquage, ordre)
│   └── useDragReorder.js réordonnancement à la souris
├── components/
│   ├── Icon.jsx / TypeIcon.jsx
│   ├── Sidebar.jsx, AddQuestionModal.jsx, QuestionInput.jsx
│   └── charts/index.jsx  BarRows, ChipCloud, RankedList, LeaderStat, PieChart, Card
└── views/
    ├── LoginView.jsx, BuilderView.jsx, FormView.jsx
    └── DashboardView.jsx, CommerciauxView.jsx
```

Principes :

- **Aucun composant ne touche Firestore directement** — tout passe par
  `lib/repository.js`, ce qui rend les vues testables et le schéma modifiable
  en un seul endroit.
- **La logique d'agrégation est pure** (`lib/analytics.js`) : pas de React, pas
  de réseau, donc testable isolément.
- **Les tokens de design sont centralisés** dans `theme.js`.

## Le référentiel de questions

Les questions vivent dans la collection Firestore `questions` — elles survivent
donc à un rafraîchissement. Chaque document porte, en plus de la question :

| Champ | Rôle |
| --- | --- |
| `order` | position dans la section (commune à tous) — nombre **fractionnaire** |
| `createdBy` | `'admin'` ou l'id du commercial qui l'a créée |
| `hiddenBy` | `{ [idCommercial]: true }` — qui l'a masquée pour lui-même |

### Ordre des questions

`src/lib/questionOrder.js` définit **l'ordre canonique**, source de vérité
unique : tri par section (dans l'ordre de `SECTIONS`) puis par `order` au sein
de la section. Les sections sont donc contiguës par construction, ce qui
garantit l'invariant essentiel :

> **l'ordre affiché dans le builder est exactement l'ordre de passation du
> formulaire.**

Conséquences :

- Une question ajoutée se place **en fin de sa propre section**, pas en fin de
  tableau.
- Changer la section d'une question dans l'éditeur la déplace dans son nouveau
  groupe, formulaire compris.
- Un glisser-déposer qui fait franchir une frontière de section **change la
  section** de la question — sans quoi le regroupement la ramènerait aussitôt
  à sa place d'origine (c'était le symptôme du « drag qui ne fait rien »).
- `order` étant fractionnaire, un déplacement n'écrit **qu'un seul document**
  au lieu de renuméroter tout le référentiel. La renumérotation complète n'a
  lieu que si l'écart entre deux voisines devient trop petit (~50 déplacements
  entre les deux mêmes questions).

Pendant le glissement, la carte suit le curseur (`DragGhost`) et un
emplacement en pointillés orange marque le point de chute (`DropZone`). La
ligne d'origine est retirée de la liste : la hauteur totale reste constante,
sinon les lignes se décaleraient sous le curseur et la cible oscillerait. La
position de la carte est appliquée via une ref, pas via un state, pour ne pas
re-rendre la liste à chaque `mousemove`.

`npm test` couvre cette logique — y compris un test de résistance à 300
déplacements aléatoires vérifiant que les sections restent contiguës et
qu'aucune question n'est perdue. Ce sont des fonctions pures : aucun accès à
Firestore, donc aucun impact sur le quota.

Amorçage : à la première connexion d'un **administrateur** sur une base vide,
`INIT_QUESTIONS` (`src/data/questions.js`) est écrit en base. Un commercial qui
arriverait avant travaille sur le référentiel local, en lecture seule.

### Qui peut faire quoi

| | Admin | Commercial |
| --- | --- | --- |
| Créer une question | oui — visible par tous d'emblée | oui — **masquée par défaut chez les autres**, qui l'activent s'ils veulent |
| Modifier une question | oui | non |
| Supprimer une question | oui (pour tout le monde) | non |
| Réordonner | oui (ordre commun) | non |
| Masquer / afficher pour soi | — (voit tout) | oui |

Toutes les modifications partent en base immédiatement ; l'indicateur en haut
du builder affiche l'état de l'enregistrement. Ces droits sont appliqués côté
UI **et** dans `firestore.rules` : un commercial n'a le droit d'écrire que la
clé `hiddenBy.<son-id>` d'une question existante.

Le fichier monolithique d'origine (306 Ko, généré par un bundler) est conservé
dans `legacy/index.bundled.html` à titre de référence.

## Quota Firestore — à lire avant de toucher aux hooks

Le plan gratuit plafonne à **50 000 lectures/jour**, et une lecture de collection
coûte un « document read » **par document renvoyé**. Deux règles :

1. **Les dépendances d'un `useEffect` qui lit la base doivent être des
   primitives** (`user?.id`), jamais un objet. Un objet recréé à chaque rendu
   relance l'effet en boucle : chaque tour relit toute la collection, et le
   quota de la journée part en quelques secondes.
2. **Toute lecture de collection passe par `guardedRead()`**
   (`src/lib/readGuard.js`) : déduplication des requêtes concurrentes et
   coupe-circuit au-delà de 30 requêtes/minute. Un chargement de page normal en
   fait 3.

Ne jamais lancer de test automatisé contre la base réelle — utiliser
l'[émulateur Firebase](https://firebase.google.com/docs/emulator-suite) ou
mocker `src/lib/repository.js`.

À noter aussi : les fonctions `isAdmin()` et `myCommercialId()` de
`firestore.rules` font des `get()`, **facturés comme des lectures**. Un
réordonnancement par glisser-déposer réécrit l'ordre de toutes les questions —
c'est l'opération la plus coûteuse de l'application.

## Configuration Firebase

Les six variables `VITE_FIREBASE_*` de `.env.example` viennent de la console
Firebase (Paramètres du projet → Vos applications → Configuration du SDK).
Elles sont publiques par nature côté web : la sécurité repose sur
`firestore.rules` et sur les domaines autorisés.

### Déployer les règles Firestore

Console Firebase → **Firestore Database** → onglet **Rules** → coller le
contenu de `firestore.rules` → **Publish**.

> À refaire après toute modification de `firestore.rules`. Sans la version à
> jour, les commerciaux ne peuvent ni créer de question ni régler leur
> visibilité (`permission-denied`).

### Autoriser le domaine

Sans ça, la connexion échoue avec `auth/unauthorized-domain`.

Console Firebase → **Authentication** → **Settings** → **Authorized domains**
→ ajouter le domaine Vercel (`<projet>.vercel.app` et le domaine custom).

## Déploiement Vercel

`vercel.json` est déjà configuré (framework Vite, sortie `dist/`, rewrite SPA).
Il faut déclarer les six variables `VITE_FIREBASE_*` dans
**Project Settings → Environment Variables**, puis redéployer.

## Comptes

Les quatre commerciaux (`legal@`, `bourgeois@`, `grandjean@`, `jourdan@rhonesolairepro.fr`)
n'ont pas encore de mot de passe : à leur première connexion, la saisie de leur
email pro les amène directement à l'écran de création de mot de passe.

Les administrateurs (`malerba@`, `joanne@`, `mazzi@`, `marketing@rhonesolairepro.fr`)
accèdent en plus au tableau de bord et à la gestion des comptes.

> Le bouton d'import des réponses historiques (`public/real_responses.json`,
> 252 réponses) se désactive automatiquement dès que la base contient des
> réponses, pour éviter tout doublon.
