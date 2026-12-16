# Journey

Journey est le projet de Blip, une créature artificielle en forme de cercle lumineux (clique sur son nom en haut de la fenêtre pour la renommer). Blip naît sans savoir parler, avec seulement des besoins : faim, sommeil, compagnie, réconfort, stimulation. Elle apprend comme un bébé, en imitant ce qu'elle te voit taper, en reliant les mots à ce qu'elle ressent et à ce que tu dessines, et en rêvant la nuit.

Rien ne la force à interagir : elle a des penchants, et ce qu'elle vit les renforce ou les éteint.

## Installer (une seule fois)

Il te faut **Node.js** (version LTS, https://nodejs.org) et **Git** (https://git-scm.com).

```
git clone https://github.com/LeSeptembre/journey.git
```

Puis double-clique sur **Lancer.bat** dans le dossier `journey`. Le premier lancement installe Electron, en une ou deux minutes.

## La faire vivre

- Fermer la fenêtre ne l'arrête pas : elle continue de vivre dans la barre des tâches (l'icône en forme de cercle, parfois derrière la flèche ^). Un clic la rouvre.
- Clic droit sur l'icône :
  - **Chercher une mise à jour** : récupère la dernière version depuis GitHub ;
  - **Lancer Journey au démarrage de Windows** : elle démarre avec ton PC, fenêtre cachée ;
  - **Ouvrir le dossier de sa mémoire** ;
  - **Quitter** : elle s'endort. À ton retour, son absence est rejouée (elle a eu faim, a fait des siestes, a rêvé).

## Les mises à jour

Le dépôt est privé : l'appli passe par ton `git`, qui connaît déjà tes identifiants GitHub. `Lancer.bat` cherche une mise à jour à chaque lancement, et le menu de l'icône le fait à la demande.

**La mémoire de Blip n'est jamais dans le dépôt** et les mises à jour n'y touchent pas. Elle est dans `%APPDATA%\Journey\memoire.json`, avec une copie de sécurité par jour (les 14 dernières) dans `%APPDATA%\Journey\sauvegardes`.

Tu peux aussi exporter ou restaurer sa mémoire depuis la carte « Sa mémoire », dans la page. Le fichier exporté marche avec la version en ligne et avec l'appli.

## Son cerveau

Tout est dans `app/index.html`, en JavaScript, sans bibliothèque. Les régions :

| Région | Rôle | Réglée par |
|---|---|---|
| Cortex visuel (voie ventrale) | voit chaque trait comme une petite image (rétine 24×24). Ses 32 filtres (V1) ne sont pas donnés : ils se forment avant la naissance sur des traits au hasard (comme les ondes rétiniennes), puis en regardant tout ce qu'elle voit. Leurs réponses, regroupées sur l'image et par région, forment ce qu'elle reconnaît. Les filtres sont visibles dans le panneau Mémoire | Néophiline |
| Mémoire associative (cortex temporal) | un seul réseau de liens : chaque chose qu'elle connaît est un nœud (mot, forme, objet, émotion, besoin, toi). Deux choses vécues ensemble renforcent leur lien, en compétition avec les liens voisins ; l'activation se propage de proche en proche (un mot réveille une forme, une envie, une émotion). Visible et cliquable dans Mémoire, onglet Liens | Mnémotropine |
| Mots et émotions (amygdale) | un mot entendu juste avant ou après une émotion que tu envoies prend sa couleur, en compétition avec les autres émotions ; des clics à la suite comptent de moins en moins. Plus tard, entendre ce mot seul la touche un peu | Rhéocortine, dopamine |
| Frustration (Agacine) | monte quand elle échoue après un effort (un jouet qu'elle n'atteint pas, la vitre, un jouet que tu lui prends, une demande sans réponse) et retombe avec le temps, une réussite ou ton aide. Agacée, elle stresse, ses gestes deviennent brusques et désordonnés, elle abandonne plus tôt. Ce qu'elle en fait ensuite (insister, laisser tomber, t'appeler) s'apprend : c'est une entrée de ses ganglions de la base et du réseau « vouloir dire », sans penchant de naissance | Agacine, Rhéocortine |
| Cortex inférotemporal | regroupe des traits faits à la suite en un objet, décrit par ses parties et leurs places | |
| Cortex préfrontal | planifie un dessin en plusieurs traits | |
| Cortex du langage | réservoir récurrent qui prédit la prochaine touche : 240 neurones à la naissance, jusqu'à 960 par neurogenèse quand sa prédiction plafonne pendant le sommeil (les nouveaux neurones écoutent les anciens sans les modifier, et sont plus lents pour retenir plus loin) | Néophiline, Mnémotropine |
| Système miroir | relie l'image d'une touche au geste qui la produit, appris en se voyant taper | Thermocytine |
| Cortex moteur | tape, dessine, avec une adaptation qui évite de répéter en boucle | Acédine, besoins |
| Cervelet | corrige les biais de ses gestes en comparant le trait fait au trait voulu | |
| Ganglions de la base | choisissent quoi faire, apprennent de la dopamine | Dopamine |
| Hippocampe | garde les épisodes marquants, les rejoue la nuit | Mnémotropine, Rhéocortine, Léthase |
| Zone de jeu (cortex moteur, cervelet, préfrontal) | un petit monde physique avec une balle, un cube, un anneau et un bâton ; elle y dirige un corps qui part de travers à la naissance, que le cervelet corrige, choisit les jouets qu'elle ne comprend pas encore, apprend lesquels roulent et rebondissent, et découvre qu'elle peut les attraper | Acédine (l'ennui retombe quand elle joue), Dopamine (la surprise) |
| Permanence de l'objet | un écran dans la zone de jeu : un jouet caché n'existe pour elle que le temps que dure son souvenir (1,7 s à la naissance). Chaque réapparition et chaque jouet retrouvé allongent ce souvenir, jusqu'à ce qu'elle cherche derrière l'écran | Dopamine (réapparition, jouet pas là où elle le croyait) |
| Toi, comme quelqu'un | les mots dits quand tu t'occupes d'elle (câlin, repas, émotion, retour après une absence) se lient à toi, en compétition. Ce lien n'est qu'une association : t'appeler quand tu reviens, c'est le réseau « vouloir dire » qui doit l'apprendre | Thermocytine |
| Vouloir dire (préfrontal) | quand elle se met à parler, un petit réseau choisit un mot à essayer, ou de babiller, selon son état (besoins pressants, ton retour, ta présence). Il apprend seulement de ce qui suit : un besoin soulagé, ta réponse, ton émotion (gradient de politique avec un critique). Inné : une douzaine de mots lui viennent à l'esprit, les plus familiers et ceux que la situation rappelle (mot entendu avant un repas, mot qui va avec toi) ; à quel point se fier à ces rappels, il l'apprend aussi | Dopamine, besoins |
| Cortex moteur du dessin | un réseau récurrent de 600 neurones reçoit ce qu'elle veut dessiner et une horloge interne, et produit le tracé point par point. Il apprend en te regardant dessiner, en se regardant elle-même, et la nuit en rejouant les formes vues (lectures apprises par moindres carrés récursifs, règle de type FORCE). Un geste peu connu explore beaucoup, un geste connu tremble à peine | Mnémotropine |
| Cortex moteur du jeu | un réseau (15 entrées, 40 neurones cachés) sort le déplacement voulu et « serrer / relâcher ». Il apprend par renforcement : la dopamine (s'approcher de ce qu'elle veut, le toucher, le soulever, être surprise) renforce les variations de geste qui l'ont précédée (perturbation de nœuds), avec un critique qui prédit la récompense. Instinct de départ : ne presque jamais serrer | Dopamine |
| Préfrontal du jeu | un petit réseau note chaque jouet d'après ce qu'elle en perçoit et en sait (surprise, nouveauté, le mot que tu viens de dire, s'il est caché, dans la vitrine, loin) et elle en choisit un. À la naissance, des penchants légers ; ensuite il apprend de ce que rapportent les parties et de ta réaction | Dopamine |
| Ton visage | un visage simple, comme un emoji, à côté de la conversation ; il change avec les émotions que tu envoies. Pas de détecteur de visage inné : elle le voit comme un objet, apprend quelle émotion va avec quelle expression, puis ton visage seul la touche un peu | Amygdale |
| Vitrine (zone de jeu) | elle voit les jouets dedans mais ne peut pas les atteindre ; quand tu en sors un près d'elle, tu le lui donnes | Thermocytine, dopamine |
| Consolidation (pendant le sommeil) | fusionne les formes et les objets qui se ressemblent (jamais deux que tu as nommés différemment), efface lentement les liens mot-image qui ne servent plus, recycle les places les moins vivantes quand une mémoire est pleine | Amygdale (un lien appris dans l'émotion résiste mieux) |
| Amygdale | repère ce qui compte, la surprise, le stress | Rhéocortine |
| Hypothalamus | besoins et hormones | |
| Espace de travail global | un seul contenu gagne et se diffuse à tout le cerveau | Somnogénine |
| Modèle de soi | distingue ses gestes des tiens, prévoit sa propre attention, sait quand elle sait | |

Sa propre voix est atténuée quand elle apprend (décharge corollaire), comme chez nous.

## Les fichiers

- `app/index.html` : Blip elle-même (cerveau, corps, interface). C'est ce fichier qu'on améliore.
- `main.js` : l'appli de bureau (fenêtre, barre des tâches, mémoire, mises à jour).
- `preload.js` : ce que la page peut demander à l'appli, c'est-à-dire lire et écrire sa mémoire.
- `Lancer.bat` : mise à jour, installation et lancement.
