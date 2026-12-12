# Aalami · عالمي

Pour le mettre en ligne, dépose les 5 fichiers dans le dossier du site (alami.kieda.online), en remplaçant les anciens. C'est tout : pas de serveur, pas d'installation.

| Fichier | Rôle |
|---|---|
| `index.html` | Le fil : posts des membres + actualités d'Al Jazeera, Reuters, BBC News et France 24 |
| `memoire.html` | Ton appli « Retrouver la mémoire » : l'inscription et le profil de chaque membre |
| `messagerie.html` | Ta messagerie, sans modification (canal `aalami`) |
| `aalami-store.js` | Lecture et écriture dans ta base Supabase (la même que la messagerie) |
| `memoire-bridge.js` | Relie « Retrouver la mémoire » à cette base |

Pour l'installation en application (PWA), la messagerie a aussi besoin de `manifest.webmanifest`, `icons/apple-touch-icon.png` et `sw.js` : garde-les à côté.

## Actualités

Le navigateur lit les flux RSS des médias à travers un relais public, allorigins.win, avec rss2json.com en secours. Chaque visiteur garde une copie des flux pendant 10 minutes. Reuters n'a plus de flux RSS public : ses titres passent donc par Google News, limité à reuters.com. Les sources se changent dans `index.html`, dans la liste `FEEDS`.

## Données

Tout est enregistré dans la table `ala_store` de ta base Supabase, sous des rubriques qui commencent par `aa_` : membres, posts, j'aime, commentaires, et parcours de vie avec leurs lieux, proches, photos et vidéos. Le détail est en tête de `aalami-store.js`. Les vidéos des parcours sont limitées à 15 Mo.

Comme pour la messagerie, la clé publique de la base est visible dans les pages. Les règles du type « seul le propriétaire modifie ses lieux » sont donc appliquées par la page, pas par la base. Pour les rendre inviolables, il faut ajouter des règles d'accès (RLS) dans Supabase.
