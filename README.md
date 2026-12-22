# Suivi du projet

Appli web de suivi à plusieurs : réunions, démarches, rendez-vous, questions, infos et liens, outils, fichiers.
La page est hébergée par GitHub Pages. Les comptes, les données et les fichiers sont dans Firebase (offre gratuite Spark).

**Ce dépôt est public : n'y mettre ni données du projet, ni adresse mail, ni copie de secours.**

## Mise en route

1. Firebase (https://console.firebase.google.com) : créer un projet réservé à cette appli.
2. Databases & Storage > Firestore : créer la base, région en Europe, mode **production**.
3. Security > Authentication > Sign-in method : activer **E-mail/Mot de passe**.
4. Paramètres du projet > Vos applications > Web : ajouter une appli, puis recopier `firebaseConfig` dans `config.js`.
5. Firestore > Règles : coller `firestore.rules`, remplacer l'adresse d'exemple par celle du créateur (en minuscules), publier.
6. GitHub : Settings > Pages > Deploy from a branch > `main`, dossier `/ (root)`.
7. Ouvrir l'appli, créer le compte du créateur, confirmer l'adresse, importer `donnees-suivi.json`, inviter l'équipe (bouton rond en haut à droite).

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html`, `app.css`, `app.js` | l'appli |
| `base.js` | lien avec Firebase |
| `config.js` | identité du projet Firebase (pas secrète) |
| `firestore.rules` | qui a le droit de lire et d'écrire (à publier dans la console) |
| `lib/` | bibliothèque Firebase 13.5.1 |
| `lib/jspdf.umd.min.js` | jsPDF 4.2.1 (licence MIT), chargé seulement à l'export d'un tableau en PDF |
| `lib/pdfjs-4.10.38/` | pdf.js 4.10.38, version « legacy » (licence Apache 2.0), chargé seulement pour voir un PDF |
| `outils/` | aperçu en un seul fichier, sans compte |
| `outils/version.py` | à lancer avant chaque envoi : oblige les navigateurs à prendre les nouveaux fichiers |
| `tests/essai.py` | essai complet avec une imitation de Firebase (Playwright) |

## Réunions

On écrit le résumé, une idée par ligne. `trierPhrase` (dans `app.js`) propose des fiches avec des règles simples : mots-clés, prénoms connus, dates.
Ce n'est pas une intelligence artificielle : la personne vérifie et corrige avant que les fiches soient créées.
Les réunions sont rangées dans la collection `reglages` (identifiant `reunion-…`), déjà couverte par les règles publiées.

Une fiche n'affiche pas qui l'a écrite : celui qui tape n'est pas toujours celui qui a eu l'idée. `majPar` sert à « Ce qui a changé » et aux nouveautés, qui disent qui a fait quoi.

## Nouveautés à l'ouverture

À l'ouverture, une fenêtre « Les nouveautés » liste ce que les autres ont fait depuis la dernière visite : fiches, fichiers, réunions, idées dans les outils, cases cochées dans les étapes de la création. Ce qui est au nom de la personne (champ « Qui ») vient en premier, sous « Pour vous ». La fenêtre s'affiche à chaque ouverture, pour tout le monde : s'il n'y a rien, elle dit « Rien de nouveau : personne n'a rien fait depuis votre dernière visite ». Si la dernière visite n'est pas connue (première ouverture), elle montre les 7 derniers jours. Les messages non lus viennent en tête.
Comme l'appareil garde une copie des données, les premières reçues peuvent être anciennes : la fenêtre attend celles du serveur (8 secondes au plus ; sans réseau, elle montre ce qu'elle a). La dernière visite est le moment où la fenêtre s'est affichée.
Sur téléphone, l'appli reste souvent ouverte en arrière-plan : y revenir après plus de 5 minutes compte comme une nouvelle ouverture.
La date de la dernière visite est gardée dans `reglages/vus` (un champ `v_<adresse>` par personne), pour valoir sur tous ses appareils.
Chaque avis « D'accord » ou « Pas d'accord » dans un outil garde sa date (`vt_<adresse>` à côté de `v_<adresse>`) : les nouveautés le montrent, en « Pour vous » si l'idée est la vôtre (`auteur`). Les avis donnés avant cet ajout n'ont pas de date et n'y apparaissent pas.
Appli ouverte : quand quelqu'un met une démarche, une question… au nom de la personne, un message le dit, avec « Voir ».
Une réponse écrite dans les étapes de la création n'a pas de date à elle : elle apparaît comme « Réponse écrite ou changée », sans dire laquelle.

## Barre d'onglets

Dans la barre : Accueil, Étapes, Outils et Fichiers. Le menu « Plus » (`BARRE` et `PLUS` dans app.js) contient Réunions, Rendez-vous, Clients, Infos et liens et Mes notes. Les messages s'ouvrent par la bulle du haut, entre le titre et la bulle du compte, avec le nombre de messages non lus. Toutes les adresses (`#reunions`, `#fichiers`, `#brouillons`, `#creation`…) marchent comme avant. Sur une page du menu, « Plus » est allumé et la page a son titre.

Le menu s'ouvre au doigt, à la souris ou au clavier (Entrée, flèches haut et bas, Début, Fin), et se ferme avec Échap, en touchant ailleurs ou en le quittant au clavier. Le bouton a `aria-expanded` et `aria-controls`.

Un point jaune sur « Plus » (et un point sur la ligne du menu) dit que quelqu'un d'autre a changé quelque chose dans une de ces pages depuis votre dernière visite de cette page. Ce qui est « vu » est retenu sur l'appareil (`suivi_vu_<page>` dans le stockage du navigateur), pas dans Firebase.

## Mes notes (`#notes`, dans « Plus »)

Chacun écrit ses propres notes. Elles sont rangées sous `perso/<adresse>/notes/<id>` (`texte`, `le`, `modifLe`). Les règles ne laissent que la personne elle-même les lire et les écrire : les autres membres ne les voient pas dans l'appli. Le propriétaire du projet Firebase peut techniquement tout voir depuis la console Firebase. Les notes ne vont pas dans la copie de secours. Tant que la nouvelle règle n'est pas publiée, la page le dit.

## Clients (onglet Clients)

Une fiche par entreprise (collection `clients`) : ville, taille ou secteur, où on en est (Piste, Contactée, Rendez-vous, Proposition envoyée, Pilote, Client, Pas intéressée), personne à contacter et comment la joindre (coordonnées professionnelles seulement), prochaine action avec sa date et qui s'en occupe, historique des échanges.
« Noter un échange » ajoute en haut de l'historique une ligne « date – prénom : texte ». Les fiches sont rangées par statut. Elles sont dans la copie de secours et dans les nouveautés, comme les autres onglets.

## Messages (onglet Messages)

Une conversation pour toute l'équipe (collection `discussion`) et une conversation à deux par paire de personnes (`prives/<adresse1>,<adresse2>/messages`, adresses en minuscules et triées). Les règles ne laissent lire une conversation à deux qu'aux deux personnes de la paire.
Un message : `{ texte, de, par, le }`. On écrit seulement à son nom, on ne modifie pas un message, on ne supprime que les siens.
Ce qui a été lu est gardé dans `reglages/lus` (`l_<adresse>__<conversation>` = date du dernier message vu), pour valoir sur tous ses appareils. Le nombre de messages non lus s'affiche sur l'onglet ; les non lus arrivent en tête des nouveautés à l'ouverture ; appli ouverte, un message qui arrive s'affiche en bas de l'écran avec « Voir ».
Les messages ne sont pas dans la copie de secours.
Tant que les nouvelles règles ne sont pas publiées dans la console, les onglets Clients et Messages l'écrivent, et le reste de l'appli marche.

## Les étapes de la création (`#creation`)

Sous chaque point : « Réponses de chacun » (`p_<point>_<adresse>`, avec sa date `pt_…` ; repliées sauf pour les points personnels ou si quelqu'un a répondu), puis « Notre réponse commune » (`r_<point>`), à écrire ensemble en réunion. Le PDF ne montre que la réponse commune : ce sur quoi toute l'équipe est d'accord (pour la banque, la CCI…).

C'est l'onglet « Étapes », juste après Accueil. Il remplace les onglets Démarches et Questions : chaque étape montre ses points, ses démarches et ses questions. En haut : quatre liens discrets (« Ajouter une démarche », « Ajouter une question », « Toutes les démarches » et « Toutes les questions », les listes complètes `#demarches` et `#questions`), une phrase courte, et le reste de l'explication dans « Comment ça marche ? », replié. « Exporter toutes les étapes en PDF » est en bas de la page. Dans l'en-tête de chaque étape, « 3 sur 5 » (points faits sur points qui comptent) est le chiffre principal. Ce qui n'est rangé dans aucune étape apparaît en bas, sous « Pas encore rangé dans une étape ».

L'accueil commence par « Votre prochaine étape » : la première étape pas finie, « 3 sur 5 » en grand avec une barre, sa question, et un seul bouton « Continuer l'étape N » qui ouvre l'onglet Étapes sur cette étape, dépliée. Dessous, en petit : « Au total : 3 sur 78 points », et un lien pour déplier les 7 étapes de la création d'entreprise, puis « Après : démarrer » (79 cases), d'après le guide de décembre 2026. Chaque étape commence par sa question (« La question : … »). Chaque étape ouvre la page `#creation`, où l'on coche les cases. « Pas pour nous » retire une case du compte (par exemple les cases « Pour une société » en micro-entreprise). Ce qui est coché est rangé dans `reglages/creation` : `c_<id>` vaut `fait` ou `non`, `q_<id>` dit qui, `t_<id>` quand. La liste est dans `CREATION` (app.js) ; chaque case a un identifiant fixe, à ne jamais réutiliser.

Le BMC n'est plus une étape : ses 9 cases (`bm1` à `bm9`) sont dans l'étude de marché, comme outil. Elles se cochent et se remplissent, mais ne comptent pas dans l'avancement (troisième élément `'outil'`). L'ancienne clé d'étape `bmc` est lue comme `marche` (`ALIAS_CREA`), dans les fiches, les fichiers, les outils et les réunions (`syn_bmc` s'affiche avec l'étude de marché). Les points retirés du guide sont dans `ANCIENS` : leur réponse reste affichée en bas de leur étape, et dans le PDF.

Certains points demandent une réponse par personne (`CHACUN` : le bilan personnel, les rôles et objectifs de chacun, ce que chacun peut apporter, l'ACRE, le chômage). Chacun y écrit sa propre réponse, que toute l'équipe voit : `p_<id>_<adresse>` (texte) et `pt_<id>_<adresse>` (quand), avec l'adresse écrite comme pour les avis. Une réponse écrite avant dans la case commune (`r_<id>`) reste affichée et modifiable. Le point « tester l'activité sans créer d'entreprise » (`av8`) est dans l'étude de marché, juste après « Tester l'offre en vrai », avec le même identifiant.

Les documents de `reglages` s'enregistrent en fusion (`BASE.fusionne`, `set` avec `merge`) : à l'ouverture, l'appli peut afficher une copie ancienne gardée sur l'appareil avant celle du serveur, et écrire le document entier effacerait alors ce qu'il contient.

« Votre prochaine étape » (accueil) prend la première étape pas finie et propose aussi : cocher les points qui ont déjà une réponse, les prochains points à travailler, les questions ouvertes et les démarches pas finies de l'étape. Ce sont des règles simples, pas un avis.

Les listes Démarches et Questions sont rangées par étape de la création (une ligne dans deux étapes apparaît dans les deux ; sans étape : « Général »). Les anciens champs `etape` (démarches) et `theme` (questions) restent dans les données mais ne sont plus affichés.

Une réunion a ses « Étapes abordées » (`etapes`) et une partie de synthèse par étape (`syn_<étape>`) ; `synthese` reste la partie « Général ». Au tri, une fiche venue de la partie d'une étape prend cette étape, les autres prennent l'étape abordée s'il n'y en a qu'une (sinon aucune : on choisit au tri). `avancement` (`[[étape, faites, total]]`) et `avancementLe` photographient où on en est, à la création de la réunion et à chaque enregistrement le jour même : c'est la partie 5 du compte rendu. Chaque étape de `#creation` montre les réunions qui en ont parlé.

Sous les cases 1 à 9 du BMC, l'étape montre les idées de l'outil BMC (bloc b1 à b9), et sous « stratégie commerciale » (`em7`) celles du SONCASE (`SOURCES`). Une idée est « retenue » si au moins une personne est d'accord et personne n'est pas d'accord ; « Mettre les idées retenues dans notre réponse » les ajoute sans doublon. Dans le PDF, une case sans réponse écrite montre ses idées retenues.

Sous chaque case, « Notre réponse » (`r_<id>`, et `w_<id>` : qui l'a écrite) s'enregistre 1,5 s après la dernière touche et quand on quitte la case ; la page n'est pas redessinée pendant qu'on écrit. « Exporter en PDF » (une étape ou tout) imprime les réponses, les décisions, les démarches et les questions ouvertes, sans les cases « Pas pour nous ».

Ranger d'un coup : dans Équipe, « Importer » accepte aussi un fichier `{"appli": "suivi-projet", "rangement": [{"coll": "demarches", "id": "…", "crea": "marche bp"}]}` (`coll` : demarches, questions, bibliotheque, brouillons, fichiers avec `reunion` en plus, ou outils). Seuls `crea` (et `reunion`) des éléments qui existent changent ; une étape inconnue est refusée. Ce fichier contient des identifiants réels : il ne va jamais dans le dépôt.

Les démarches, les questions, les infos et liens, les idées d'outils et les fichiers ont un champ `crea` (« Étapes de la création ») : zéro, une ou plusieurs clés d'étape séparées par une espace (dans l'ordre : `avant`, `marche`, `previsionnel`, `bp`, `financement`, `statut`, `formalites`, `apres` ; `bmc` = `marche`). Rien : général. Les outils de l'onglet Outils gardent leurs étapes dans `reglages/outils` (`e_<outil>`, par défaut `ETAPES_OUTILS`). Un fichier peut aussi être relié à une réunion (`reunion` : l'identifiant `reunion-…`) ; il reste dans l'onglet Fichiers. Chaque étape de `#creation` montre tout ce qui y est rangé ; chaque réunion montre les étapes de ses fiches et ses fichiers. Les listes ont un filtre par étape ; le tri d'une réunion propose aussi les étapes.

## Outils à ouvrir (onglet Outils)

L'onglet garde l'identifiant `brouillons` (collection et adresse `#brouillons`) : les données ne changent pas. En haut « Nos outils », en dessous « Idées d'outils ». Chaque outil a une phrase qui dit à quoi il sert (`PHRASES` dans app.js), sur sa carte et en haut de sa page.

- **Tableaux d'idées** (`#bmc`, `#soncase`, `#tableau-…`) : chacun ajoute ses idées et dit « D'accord » ou « Pas d'accord ». Le BMC suit la numérotation et la disposition de la CCI Savoie, à l'écran (large) et dans le PDF. Tout éditeur peut créer un tableau, sans toucher au code. Une idée = un document `reglages/idee-…`.
- **Ébauche du site** (`#site`) : l'aperçu d'une page dont on écrit les textes. Visible par l'équipe seulement.
- **Essai de créneaux** (`#creneaux`) : horaires et nombre d'inscrits. Jamais de noms de salariés.
- « Supprimer » un outil fourni le cache pour toute l'équipe (`reglages/outils`, champs `x_…`) et garde son contenu. Un tableau créé par l'équipe est vraiment supprimé.
- « Changer d'étape » (sur la carte de l'outil, ou en haut de sa page, ligne « Rangé dans ») choisit les étapes de la création où l'outil apparaît (`reglages/outils`, champs `e_…`).
- Trois outils chiffrés, qui calculent tout seuls à partir de ce que l'équipe écrit (montants en euros HT, rien d'inventé) :
  - **Prévisionnel simple** (`#prevision`, `reglages/prevision`) : ventes (prix, coût direct, quantité par mois, mois de départ, hausse par an), charges fixes, rémunérations, achats de départ (amortis). Il calcule le résultat sur 3 ans, la trésorerie mois par mois (avec le délai de paiement des clients, l'argent et les prêts du plan de financement) et le seuil de rentabilité. Impôts, TVA et cotisations ne sont pas calculés.
  - **Plan de financement** (`#planfi`, `reglages/planfi`) : les besoins (achats de départ et trésorerie de départ, venus du prévisionnel, plus d'autres besoins) face aux ressources (apports, prêts, aides). Mensualité d'un prêt à taux fixe calculée ; apports de chacun en pourcentage.
  - **Comparatif des statuts** (`#statuts`, `reglages/statuts`) : SAS et SARL, avec des repères généraux à faire confirmer par un professionnel. Pour chaque point, l'équipe dit avantage ou inconvénient (`v_<point>_<statut>`) et son importance (`i_<point>`) : l'appli fait le total.
  - Les lignes sont rangées à plat : `l_<id>` = `{type, ordre}` (null quand elle est supprimée), `f_<id>_<champ>` = valeur, `p_<réglage>`. Tout s'enregistre en fusion.

## Limites

- Fichiers : 10 Mo maximum chacun, 1 Go en tout avec les données. Ils sont rangés dans Firestore, car Firebase Storage demande une carte bancaire.
- Pas de notification quand l'appli est fermée, ni pour les messages (il faudrait un serveur payant). Les nouveautés s'affichent à l'ouverture, et un message apparaît si l'appli est ouverte.
- Fichiers supprimés : ils restent 30 jours dans la corbeille de l'onglet Fichiers.
- Visionner un fichier sans le télécharger (bouton « Visionner ») : PDF, images (PNG, JPG, GIF, WebP…) et textes (TXT, CSV). Un clic sur le nom l'ouvre dans l'appli. Word, Excel et les autres se téléchargent : les afficher demanderait d'envoyer le fichier à un service extérieur. Dans cette fenêtre, on lit et on écrit les notes du fichier sans le quitter. Chacun ajoute les siennes, avec son prénom et la date (`n_<id>` = `{ texte, par, cle, le, modifLe }`), et ne modifie ou ne supprime que les siennes. Une note tapée mais pas ajoutée est gardée à la fermeture. L'ancienne note unique (`note`) reste affichée et modifiable par tous. Les nouveautés disent qui a écrit une note. Un fichier qui ne s'affiche pas (Word, Excel…) s'ouvre dans cette fenêtre pour ses notes seulement.
- Copie de secours : réservée au créateur. La copie automatique marche sur ordinateur avec Chrome ou Edge, seulement quand l'appli est ouverte ; le dossier choisi est retenu par le navigateur de cet ordinateur.
- L'appli n'envoie pas l'invitation elle-même : elle prépare le message.
- Les règles d'accès ont été vérifiées pour leur écriture, pas encore sur un vrai projet Firebase.
