# Alami · عالمي

Pour le mettre en ligne, dépose tous les fichiers et le dossier `icons/` dans le dossier du site (alami.kieda.online), en remplaçant les anciens. C'est tout : pas de serveur, pas d'installation.

| Fichier | Rôle |
|---|---|
| `index.html` | Le fil : posts des membres + actualités d'Al Jazeera, Reuters, BBC News et France 24 |
| `memoire.html` | Ton appli « Retrouver la mémoire » : l'inscription et le profil de chaque membre |
| `messagerie.html` | Ta messagerie, sans modification (canal `aalami`) |
| `aalami-store.js` | Lecture et écriture dans ta base Supabase (la même que la messagerie) |
| `memoire-bridge.js` | Relie « Retrouver la mémoire » à cette base |
| `aalami-lang.js` | Choix de la langue et traduction de tout le site |
| `alami-mosque.js` | Mosquée la plus proche (code repris de Salati) |
| `alami-media.js` | Rubriques Radio (reprise de Qitari) et Télé |
| `manifest.webmanifest` | Fiche de l'application installable (nom, icônes, couleurs, raccourcis Messagerie et Parcours) |
| `sw.js` | Service worker : rend Alami installable et l'ouvre même sans réseau |
| `media/intro.mp4` | L'intro du démarrage (10 s) |
| `icons/` | Le sigle Alami : `sigle.png` (or détouré, utilisé dans le site) et les icônes de l'application |

## Horaires de prière et mosquée

Sous les rubriques, un bandeau affiche les 5 prières du jour. Le calcul est le même que celui de salati.kieda.online (méthode « Tunisie et Maghreb » : Fajr 18°, Isha 17°). La prochaine prière est mise en avant, avec le temps restant, et la date de l'hégire est affichée. Les horaires sont ceux de Tunis par défaut ; le bouton « 📍 Ma position » les calcule pour l'endroit où se trouve le visiteur. Le bouton « Salati ↗ » ouvre salati.kieda.online.

Sous les horaires, Alami n'affiche qu'une seule mosquée : la plus proche qui publie ses horaires sur Mawaqit, avec son nom, sa distance, un lien d'itinéraire (en touchant son nom) et ses heures d'iqama (le début de la prière en groupe) et de Jumua. Les heures sont recalées sur le jour même, comme dans Salati. Si aucune mosquée proche ne publie ses horaires, Alami donne la mosquée la plus proche d'après OpenStreetMap et indique que ses heures d'iqama ne sont pas publiées. Alami demande la position une fois ; si le visiteur refuse, ce sont la mosquée et les horaires de Tunis.

## Intro

À chaque ouverture d'Alami, l'intro (le sigle qui surgit de l'eau, 10 secondes) se lance en plein écran. Le bouton « Passer ⏭ » permet de la sauter. Si le navigateur interdit de démarrer une vidéo avec le son, elle démarre sans le son, et un bouton « 🔊 Activer le son » apparaît. L'intro ne se rejoue pas quand on revient au fil depuis le parcours ou la messagerie.

## Application à installer

Alami s'installe comme une application, sur téléphone et sur ordinateur. Le bouton « Télécharger l'appli », marqué du sigle, apparaît en bas de l'écran quand le navigateur le permet : Chrome, Edge, Samsung Internet et la plupart des navigateurs Android. Sur iPhone et iPad, Safari n'a pas d'installation automatique ; le bouton affiche alors les trois gestes à faire. Une fois Alami installé, le bouton disparaît. La messagerie et la page du parcours font partie de la même application.

Le sigle en or flotte doucement et un reflet de lumière passe dessus, dans l'en-tête, dans le médaillon bleu nuit en haut de la colonne de gauche, et sur le bouton d'installation. Ces animations s'arrêtent si le visiteur a demandé à son appareil de réduire les animations.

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
- **Golf** : GOLF.com, Golf Monthly, ESPN Golf, BBC Golf, The Guardian Golf, National Club Golfer, Golf Planète, L'Équipe Golf, الغولف (Google Actualités).
- **Science** : BBC Science, Nature, ScienceDaily, NASA, The Guardian Science, Le Monde Sciences.
- **Tech** : The Verge, Ars Technica, BBC Tech, Wired, Le Monde Pixels.
- **Auto & Moto** : *Auto* : Autocar, Car and Driver, Motor1, Motor1 France, Auto Plus, Auto Journal, سيارات (Google Actualités). *Électrique* : InsideEVs, Electrek. *Moto* : RideApart, Le Repaire des Motards.
- **Bateau** : *Voile* : Tip & Shaft, Voile & Moteur, Yachting World, Yachting Monthly, Sail-World, Cruising World. *Plaisance* : Practical Boat Owner, Motor Boat & Yachting, Boating. *Maritime* : gCaptain, The Maritime Executive, Splash247, الملاحة البحرية (Google Actualités).
- **Voyage** : *Destinations* : Condé Nast Traveler, BBC Travel, NYT Travel, The Guardian Travel, Le Monde Voyage, Le Figaro Voyages, سياحة وسفر (Google Actualités). *Aérien et tourisme* : Skift, The Points Guy, Air Journal, TourMaG, L'Écho touristique.
- **Histoire** : *Histoire* : HistoryExtra (BBC History Magazine), Smithsonian History, Le Monde Histoire, Le Cours de l'histoire (France Culture). *Archéologie* : Archaeology Magazine, تاريخ وآثار (Google Actualités).
- **Culture & Arts** : NYT Arts, BBC Arts, The Guardian Culture, The Guardian Art, Le Monde Culture, France 24 Culture.
- **Documentaires** : des films complets et gratuits, lus directement dans le fil. Chaque langue a ses propres documentaires, et le visiteur ne voit que ceux de la langue qu'il a choisie. *العربية* : الجزيرة الوثائقية, DW وثائقية. *Français* : Documentaire Société, Imineo Documentaires, France 24 Reportages. *English* : DW Documentary, FRONTLINE (PBS), Free Documentary, CGTN Documentary. *中文* : CCTV纪录, DW 中文.
  Si une vidéo est refusée chez un visiteur (pays bloqué ou lecture intégrée interdite), un message s'affiche avec un lien vers YouTube. Après deux vidéos refusées sur une même chaîne, cette chaîne est masquée pour ce visiteur. ARTE a été retiré, car ses vidéos sont bloquées hors d'Europe.
- **Radio** : reprise de la rubrique radio de Qitari. On y trouve « إذاعتي », le poste rétro doré qui joue la playlist de Qitari, et « إذاعات العالم », toutes les radios du monde via Radio-Browser, avec les mêmes règles que dans Qitari (Tunisie en tête, choix du pays, recherche, Israël exclu). Lancer une radio coupe l'autre radio, la télé et les documentaires.
- **Télé** : une carte par chaîne (son rond, son nom, « En direct » et « Site officiel »), avec l'écran de la chaîne allumé en haut de la carte, sans le son. « En direct » agrandit la carte sur toute la largeur et met le son, en coupant les autres chaînes et la radio. Un second clic la remet en petit, sans le son. Seuls les écrans visibles tournent, et quitter l'onglet les met en pause. Les directs sont ouverts par leur identifiant YouTube exact (vérifié le 12/12/2026). Si une chaîne change de direct, Alami bascule sur le direct de sa chaîne. Les chaînes sans direct jouent leurs dernières vidéos.
  *العربية* : الجزيرة, العربية, الحدث, سكاي نيوز عربية, فرانس 24, DW عربية, BBC عربي, TRT عربي ; الجزيرة الوثائقية, DW وثائقية ; الوطنية الأولى et الثانية (site officiel). *Français* : France 24, franceinfo, euronews, BFM2, TV5MONDE Info, LCI ; TV5MONDE, Documentaire Société, Imineo. *English* : Al Jazeera English, DW News, France 24 English, Sky News, euronews, CGTN, ABC News, NBC News NOW ; DW Documentary, CGTN Documentary, FRONTLINE. *中文* : 凤凰卫视, TVBS新闻, 东森新闻, 寰宇新闻, CCTV中文国际, DW 中文 ; CCTV纪录.
  *Golf* (dans toutes les langues) : Golf Channel, PGA TOUR, DP World Tour, LPGA, Golf Digest, The Masters, Ryder Cup. 
  *Bateau* (dans toutes les langues) : SailGP, America's Cup, Vendée Globe, The Ocean Race, World Sailing TV, Golden Globe Race, Yachting World, Yachting Monthly.
  *Histoire* : الجزيرة الوثائقية, الدحيح, DW وثائقية (arabe) ; Nota Bene, Histony, Imineo Documentaires (français) ; HISTORY, Timeline, Kings and Generals, History Hit, The History Guy (anglais) ; CCTV纪录 (chinois).
  Les chaînes de golf, de bateau et d'histoire n'ont pas de direct permanent : leur écran joue leurs dernières vidéos, et « Site officiel » mène à leur site.
- **Santé** : BBC Health, NYT Health, Le Monde Santé.

Les posts des membres apparaissent dans « À la une ». La colonne de gauche propose trois filtres : « Tout le fil », « Posts des membres » et « Hors posts des membres » (toutes les actualités, sans les posts des membres). Une rubrique ne charge ses sources que quand on l'ouvre.

Pour ajouter ou retirer une source, il faut modifier les listes `FEEDS` (À la une) et `CATS` (les autres rubriques) dans `index.html`. Reuters, AP, AFP et CNN n'ont pas de flux RSS public à jour : leurs titres passent par Google News, ce qui est moins fiable (quota par jour). AFP en particulier n'a pas de flux à elle : sa ligne rassemble les articles qui citent l'AFP comme source.

## Actualités

Le navigateur lit les flux RSS des médias à travers des relais publics essayés l'un après l'autre : rss2json.com, puis allorigins.win. Chaque relais a 8 à 10 secondes pour répondre. Chaque visiteur garde une copie des flux pendant 10 minutes. Reuters n'a plus de flux RSS public : ses titres passent donc par Google News, limité à reuters.com. Les sources se changent dans `index.html`, dans la liste `FEEDS`.

## Données

Tout est enregistré dans la table `ala_store` de ta base Supabase, sous des rubriques qui commencent par `aa_` : membres, posts, j'aime, commentaires, et parcours de vie avec leurs lieux, proches, photos et vidéos. Le détail est en tête de `aalami-store.js`. Les vidéos des parcours sont limitées à 15 Mo.

Comme pour la messagerie, la clé publique de la base est visible dans les pages. Les règles du type « seul le propriétaire modifie ses lieux » sont donc appliquées par la page, pas par la base. Pour les rendre inviolables, il faut ajouter des règles d'accès (RLS) dans Supabase.
