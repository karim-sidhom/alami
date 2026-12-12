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

## Rubriques et sources

Les rubriques s'affichent en onglets au-dessus du fil. Chacune a ses propres sources, rangées dans la colonne de gauche :

- **À la une** (39 sources). Elle s'ouvre toujours sur un bloc « Pour bien commencer » : 8 bonnes nouvelles et 8 articles de fond, en alternance et en faisant tourner les sources. L'actualité du monde vient ensuite. *Bonnes nouvelles* : Good News Network, Reasons to be Cheerful, The Optimist Daily, Upworthy, La Relève et La Peste. *Idées & savoirs* : The Conversation (monde et France), Aeon, Quanta Magazine, Nautilus, Psyche, Smithsonian, France Culture. *Monde* : Al Jazeera, Reuters, Associated Press, AFP, CNN, BBC News, The Guardian, The New York Times, NPR, DW, Euronews, Anadolu, El País. *France* : France 24, Le Monde, Le Figaro, RFI. *Monde arabe* : الجزيرة, BBC عربي, سكاي نيوز عربية. *Russie* : TASS, RIA Novosti, RT. *Chine* : CGTN, Global Times, South China Morning Post.
- **Économie & Bourse** : MarketWatch, BBC Business, The Guardian Business, Le Monde Économie, CGTN Business.
- **Sport** : BBC Sport, ESPN, Sky Sports, The Guardian Sport, L'Équipe.
- **Science** : BBC Science, Nature, ScienceDaily, NASA, The Guardian Science, Le Monde Sciences.
- **Tech** : The Verge, Ars Technica, BBC Tech, Wired, Le Monde Pixels.
- **Culture & Arts** : NYT Arts, BBC Arts, The Guardian Culture, The Guardian Art, Le Monde Culture, France 24 Culture.
- **Documentaires** (vidéos complètes et gratuites, lues directement dans le fil ; quand un film n'est pas dans la langue du visiteur, ses sous-titres s'affichent dans cette langue : la piste de la chaîne si elle existe, sinon la traduction automatique des sous-titres par YouTube). *Arabe* : الجزيرة الوثائقية, DW وثائقية. *Anglais* : DW Documentary, FRONTLINE (PBS), Free Documentary. *Français* : Documentaire Société, Imineo Documentaires, France 24 Reportages. *Espagnol* : DW Documental. ARTE a été retiré, car ses vidéos sont bloquées hors d'Europe.
  Si une vidéo est refusée chez un visiteur (pays bloqué ou lecture intégrée interdite), Aalami affiche un message avec un lien vers YouTube. Après deux vidéos refusées sur une même chaîne, cette chaîne est masquée pour ce visiteur. Seules les vidéos longues sont reprises, sans les Shorts.
- **Santé** : BBC Health, NYT Health, Le Monde Santé.

Les posts des membres apparaissent dans « À la une ». Une rubrique ne charge ses sources que quand on l'ouvre.

Pour ajouter ou retirer une source, il faut modifier les listes `FEEDS` (À la une) et `CATS` (les autres rubriques) dans `index.html`. Reuters, AP, AFP et CNN n'ont pas de flux RSS public à jour : leurs titres passent par Google News, ce qui est moins fiable (quota par jour). AFP en particulier n'a pas de flux à elle : sa ligne rassemble les articles qui citent l'AFP comme source.

## Actualités

Le navigateur lit les flux RSS des médias à travers des relais publics essayés l'un après l'autre : rss2json.com, puis allorigins.win. Chaque relais a 8 à 10 secondes pour répondre. Chaque visiteur garde une copie des flux pendant 10 minutes. Reuters n'a plus de flux RSS public : ses titres passent donc par Google News, limité à reuters.com. Les sources se changent dans `index.html`, dans la liste `FEEDS`.

## Données

Tout est enregistré dans la table `ala_store` de ta base Supabase, sous des rubriques qui commencent par `aa_` : membres, posts, j'aime, commentaires, et parcours de vie avec leurs lieux, proches, photos et vidéos. Le détail est en tête de `aalami-store.js`. Les vidéos des parcours sont limitées à 15 Mo.

Comme pour la messagerie, la clé publique de la base est visible dans les pages. Les règles du type « seul le propriétaire modifie ses lieux » sont donc appliquées par la page, pas par la base. Pour les rendre inviolables, il faut ajouter des règles d'accès (RLS) dans Supabase.
