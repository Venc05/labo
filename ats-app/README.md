# Suivi — ATS minimal

Petite application pour suivre des candidatures sur un tableau Kanban : un
poste (offre / entreprise) contient des fiches de candidat·e·s qui avancent
par glisser-déposer à travers les étapes (Repéré → Postulé → Entretien →
Offre → Embauché / Refusé).

Elle sert aussi bien pour suivre tes propres candidatures (un poste = une
entreprise où tu postules, une fiche = toi) que pour un usage recrutement
classique (un poste = une offre ouverte, une fiche par candidat·e reçu·e).

Aucun compte, aucun serveur : tout est stocké localement dans le navigateur
(`localStorage`). Une seule instance de données à la fois — pas besoin de
gérer plusieurs logiciels ATS en parallèle.

## Lancer l'app sur ton Mac

Prérequis : [Node.js](https://nodejs.org/) (version 18 ou plus).

```bash
cd ats-app
npm install
npm run dev
```

Ouvre ensuite l'URL affichée dans le terminal (en général
`http://localhost:5173`) dans ton navigateur.

## Fonctionnalités

- Postes multiples, chacun avec son propre tableau Kanban
- Fiches candidat·e·s avec email, téléphone, source, lien CV, notes, date
- Glisser-déposer entre les étapes
- Vue d'ensemble avec statistiques agrégées
- Export / import des données en JSON (sauvegarde locale)
- Interface claire/sombre automatique selon les réglages du système

## Build de production

```bash
npm run build
npm run preview
```
