# Enquête RSP — questionnaire de découverte

Application interne Rhône Solaire Pro : questionnaire de découverte terrain,
builder de questions et tableau de bord d'analyse, adossés à Firebase
(Authentication + Firestore, projet `questionnaire-rsp`).

## Contenu

| Fichier | Rôle |
| --- | --- |
| `index.html` | L'application complète, en un seul fichier autonome |
| `firestore.rules` | Règles d'accès Firestore à déployer |
| `real_responses.json` | Export des 252 réponses historiques (déjà importées en base) |

## Mise en ligne sur GitHub Pages

1. Déposer `index.html` à la racine de la branche `main`.
2. Repo → **Settings** → **Pages** → *Source* : `Deploy from a branch`,
   branche `main`, dossier `/ (root)` → **Save**.
3. Attendre l'URL publiée, de la forme `https://adelinrsp.github.io/enquetersp/`.

## Étape obligatoire : autoriser le domaine

Sans ça, la connexion échoue avec `auth/unauthorized-domain`.

Console Firebase → projet `questionnaire-rsp` → **Authentication** →
**Settings** → **Authorized domains** → *Add domain* → `adelinrsp.github.io`

## Déployer les règles Firestore

Console Firebase → **Firestore Database** → onglet **Rules** → coller le
contenu de `firestore.rules` → **Publish**.

## Comptes

Les quatre commerciaux (`legal@`, `bourgeois@`, `grandjean@`, `jourdan@rhonesolairepro.fr`)
n'ont pas encore de mot de passe : à leur première connexion, la saisie de leur
email pro les amène directement à l'écran de création de mot de passe.

Les administrateurs (`malerba@`, `joanne@`, `mazzi@`, `marketing@rhonesolairepro.fr`)
accèdent en plus au tableau de bord et à la gestion des comptes.

> Le bouton d'import des réponses historiques se désactive automatiquement
> dès que la base contient des réponses, pour éviter tout doublon.
