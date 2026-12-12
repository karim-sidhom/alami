# Aalami · عالمي

Pour le mettre en ligne, dépose les 6 fichiers dans le dossier du site (alami.kieda.online), en remplaçant les anciens. C'est tout : pas de serveur, pas d'installation.

| Fichier | Rôle |
|---|---|
| `index.html` | Le fil : posts des membres + actualités d'Al Jazeera, Reuters, BBC News et France 24 |
| `memoire.html` | Ton appli « Retrouver la mémoire » : l'inscription et le profil de chaque membre |
| `messagerie.html` | Ta messagerie, sans modification (canal `aalami`) |
| `aalami-store.js` | Lecture et écriture dans ta base Supabase (la même que la messagerie) |
| `memoire-bridge.js` | Relie « Retrouver la mémoire » à cette base |
| `aalami-lang.js` | Choix de la langue et traduction de tout le site |

Pour l'installation en application (PWA), la messagerie a aussi besoin de `manifest.webmanifest`, `icons/apple-touch-icon.png` et `sw.js` : garde-les à côté.

## Langue

À sa première visite, chaque personne choisit une langue : العربية, Français, English ou 中文. Le bouton de langue en haut du fil (et dans la barre de « Retrouver la mémoire ») permet d'en changer. Tout s'affiche alors dans cette langue : l'interface, les actus, les posts, les commentaires, ton appli de parcours (y compris le film des souvenirs lu à voix haute) et la messagerie. L'arabe s'affiche de droite à gauche.

- Les boutons et menus sont traduits à la main.
- Le reste passe par la traduction automatique de Google (service gratuit, sans clé). Chaque navigateur garde les traductions en mémoire pour ne pas les redemander.
- Les noms des personnes ne sont jamais traduits.

## Actualités

Le navigateur lit les flux RSS des médias à travers des relais publics essayés l'un après l'autre : rss2json.com, puis allorigins.win. Chaque relais a 8 à 10 secondes pour répondre. Chaque visiteur garde une copie des flux pendant 10 minutes. Reuters n'a plus de flux RSS public : ses titres passent donc par Google News, limité à reuters.com. Les sources se changent dans `index.html`, dans la liste `FEEDS`.

## Données

Tout est enregistré dans la table `ala_store` de ta base Supabase, sous des rubriques qui commencent par `aa_` : membres, posts, j'aime, commentaires, et parcours de vie avec leurs lieux, proches, photos et vidéos. Le détail est en tête de `aalami-store.js`. Les vidéos des parcours sont limitées à 15 Mo.

Comme pour la messagerie, la clé publique de la base est visible dans les pages. Les règles du type « seul le propriétaire modifie ses lieux » sont donc appliquées par la page, pas par la base. Pour les rendre inviolables, il faut ajouter des règles d'accès (RLS) dans Supabase.
