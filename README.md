# Aalami · عالمي

Un réseau social : un fil où apparaissent les posts des membres et les actualités de Reuters, Al Jazeera, BBC News et France 24, plus une messagerie.

## Lancer

```bash
npm install
npm start          # http://localhost:3000
```

Variables d'environnement facultatives : `PORT` (3000 par défaut) et `REFRESH_MIN`, l'intervalle de mise à jour des flux en minutes (10 par défaut).

## Ce que ça fait

- **Inscription** : chaque ami remplit son parcours de vie dans l’appli « Retrouver la mémoire » (`public/memoire.html`). Son compte est créé dès qu’il saisit son prénom, et ce parcours devient son profil. Les autres membres peuvent le visiter, y ajouter des photos et une fiche dans « Proches ». Seul son propriétaire peut placer ou modifier les lieux.
- **Fil** : posts des membres (texte et photo) et articles des médias, triés par date. On peut liker, commenter et partager chaque élément, et filtrer le fil par source.
- **Actualités** : les vrais flux RSS, relus toutes les 10 minutes. Chaque article renvoie vers le site du média.
- **Messagerie** : le bouton « Messagerie » ouvre `public/messagerie.html` (ton appli, sans modification) avec le même nom, la même photo et le canal `aalami`. Tous les membres se retrouvent donc sur le même canal.

## Sources

Elles sont définies dans `feeds.js`. Reuters ne publie plus de flux RSS public : cette ligne passe donc par Google News, en se limitant à reuters.com.

## Données

Membres, parcours de vie, posts, likes et commentaires sont enregistrés dans `data.json` ; les photos et vidéos des parcours, dans `uploads/`. Les deux sont créés au premier lancement. La messagerie garde son propre stockage, sur Supabase.

`public/memoire.html` est ton appli d’origine avec une seule ligne ajoutée : le chargement de `memoire-bridge.js`, qui la branche sur le serveur Aalami.

## Fichiers absents

`messagerie.html` fait référence à `manifest.webmanifest`, `icons/apple-touch-icon.png` et `sw.js`. Pour que l'installation en application (PWA) fonctionne, copie-les dans `public/`.
