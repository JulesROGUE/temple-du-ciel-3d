<p align="center">
  <img src="docs/banner.png" alt="Temple du Ciel 3D — le Temple du Ciel de Pékin reconstruit en 3D uniquement avec du code" width="100%">
</p>

<p align="center">
  <a href="https://github.com/JulesROGUE/temple-du-ciel-3d/releases/latest"><img src="https://img.shields.io/github/v/release/JulesROGUE/temple-du-ciel-3d?label=version&color=6750A4" alt="Version"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux-application%20de%20bureau-2c5ea2" alt="Windows · Linux">
  <img src="https://img.shields.io/badge/Three.js%20%2B%20Electron-r187%20%C2%B7%2045-111111?logo=threedotjs" alt="Three.js + Electron">
  <img src="https://img.shields.io/badge/licence-MIT-2e927e" alt="Licence MIT">
</p>

<p align="center"><strong>La salle des prières pour de bonnes moissons du Temple du Ciel de Pékin, reconstruite en 3D uniquement avec du code : aucun modèle 3D, aucune texture téléchargée.</strong></p>

<p align="center">
  <a href="https://github.com/JulesROGUE/temple-du-ciel-3d/releases/latest"><strong>⬇️ Télécharger (Windows / Linux)</strong></a>
</p>

---

## L'idée

Le défi : reproduire un monument reconnaissable au premier coup d'œil **uniquement avec du code**, avec l'aide de l'IA, et le caler sur de **vraies images de référence**.

Le Temple du Ciel (天坛) est le grand sanctuaire où les empereurs Ming et Qing priaient pour les récoltes. Sa salle ronde, construite en 1420 puis reconstruite à l'identique après l'incendie causé par la foudre en 1889, se reconnaît à ses **trois toits coniques de tuiles bleues** posés sur une **terrasse de marbre blanc à trois niveaux**.

Tout est modélisé avec des géométries Three.js (`LatheGeometry`, `CylinderGeometry`, `BoxGeometry`, `BufferGeometry` sur mesure) et des textures dessinées dans des `canvas` : tuiles, frises peintes, consoles, portes à treillis, plaque, pavés. Les proportions viennent des sources écrites et de mesures faites sur des photos de Wikimedia Commons (rapports de diamètres et de hauteurs des toits, nombre de travées, position des bâtiments de la cour).

C'est une **reproduction stylisée**, pas un relevé architectural.

## Aperçu

<p align="center">
  <img src="docs/screenshots/facade.png" alt="Vue de face depuis la cour" width="49%">
  <img src="docs/screenshots/detail.png" alt="Les trois toits au téléobjectif" width="49%">
  <img src="docs/screenshots/troisquarts.png" alt="Vue de trois-quarts depuis le sud-est" width="49%">
  <img src="docs/screenshots/aerien.png" alt="Vue aérienne de la cour, des salles annexes et de la porte" width="49%">
</p>

<p align="center">
  <img src="docs/screenshots/facade-nuit.png" alt="La salle éclairée de nuit" width="70%">
</p>

## Références visuelles

Ces photos de Wikimedia Commons ont servi **uniquement à mesurer et à comparer** les captures. Elles ne sont ni incluses dans l'application ni redistribuées dans ce dépôt.

| Image (Wikimedia Commons) | Ce qu'on en a tiré |
| --- | --- |
| [Hall of Prayer for Good Harvest.JPG](https://commons.wikimedia.org/wiki/File:Hall_of_Prayer_for_Good_Harvest.JPG) | Vue de face depuis la cour : rapport hauteur / largeur (≈ 0,95), lanternes rouges, pavage, cadrage du point de vue « Façade » |
| [TempleofHeaven-HallofPrayer.jpg](https://commons.wikimedia.org/wiki/File:TempleofHeaven-HallofPrayer.jpg) | Téléobjectif : diamètres relatifs (mur 0,845, tambours 0,68 et 0,46, toits 0,85 et 0,63) et hauteurs des rives (0,18 / 0,39 / 0,61 de la hauteur) |
| [Beijing China Hall-of-Prayer-for-Good-Harvests-01.jpg](https://commons.wikimedia.org/wiki/File:Beijing_China_Hall-of-Prayer-for-Good-Harvests-01.jpg) | Frises en panneaux bleus et verts cernés d'or, consoles, filet rouge sous la rive, portes, plaque, forme du fleuron |
| [Beijing, Tiantan, Hall of Prayer for Good Harvest (6170169554).jpg](https://commons.wikimedia.org/wiki/File:Beijing,_Tiantan,_Hall_of_Prayer_for_Good_Harvest_(6170169554).jpg) | Escalier sud : rampe sculptée centrale encadrée de deux volées, mesures croisées des proportions |
| [Temple of Heaven - Hall of Prayer for Good Harvests.jpg](https://commons.wikimedia.org/wiki/File:Temple_of_Heaven_-_Hall_of_Prayer_for_Good_Harvests.jpg) | Vue de trois-quarts : balustrades, gargouilles, escaliers ; point de vue « Trois-quarts » |
| [Temple of Heaven 20160323 01.jpg](https://commons.wikimedia.org/wiki/File:Temple_of_Heaven_20160323_01.jpg) | Couleurs réelles : bleu indigo des tuiles, vermillon des portes, marbre |
| [Temple of Heaven, Beijing, China - 010.jpg](https://commons.wikimedia.org/wiki/File:Temple_of_Heaven,_Beijing,_China_-_010.jpg) et [TempleHeaven5.jpg](https://commons.wikimedia.org/wiki/File:TempleHeaven5.jpg) | Panoramas de la cour : salles annexes est et ouest au sud de la terrasse, rapport terrasse / salle |
| [Prayer hall near Hall of Prayer for Good Harvest….jpg](https://commons.wikimedia.org/wiki/File:Prayer_hall_near_Hall_of_Prayer_for_Good_Harvest_at_Temple_of_Heaven,_Beijing.jpg) | Salle annexe : 9 travées, toit à demi-croupe bleu, colonnes rouges, socle de pierre |
| [Temple of Heaven-Beijing--es.png](https://commons.wikimedia.org/wiki/File:Temple_of_Heaven-Beijing--es.png) | Plan : disposition de la cour, de la porte et des salles annexes |

## Ce qui est modélisé

| Élément | Construction | Dimensions retenues |
| --- | --- | --- |
| Terrasse (autel Qigu) | 3 `CylinderGeometry`, flancs en panneaux de marbre (canvas) | Ø 91 / 80 / 68 m, 5,6 m de haut |
| Balustrades | `InstancedMesh` : poteaux, panneaux, gargouilles | 326 poteaux, un tous les 2 m |
| Escaliers | marches fusionnées (`mergeGeometries`), rampe sculptée au sud, balustrades rampantes | 11 marches par niveau, 4 directions |
| Salle ronde | socle + mur de 12 travées de portes à treillis, 12 colonnes | Ø du mur 28 m, hauteur totale 38 m depuis la cour |
| Trois toits | `LatheGeometry` à profil concave, tuiles en `CanvasTexture`, rive sombre et filet rouge | Ø 33,4 / 28,4 / 21 m, rives à 5,6 / 12,3 / 19,4 m au-dessus du mur |
| Tambours | cylindres : frise peinte + bande de consoles | Ø 22,7 et 15,3 m |
| Fleuron et plaque | `LatheGeometry` dorée sur col bleu ; plaque bleue à cadre doré | plaque 3 × 3,7 m au sud |
| Cour | pavage, chaussée centrale, murs rouges à chaperon bleu, lampadaires | 168 × 188 m (estimée d'après le plan) |
| Salles annexes et porte | toit à demi-croupe en polygones plans (`BufferGeometry`), portes à treillis | salles de 9 travées (42 m), porte de 5 travées |
| Parc | cyprès en `InstancedMesh`, chaussée Danbi vers le sud | 1 585 arbres, chaussée de 30 m de large |

Rendu : `WebGLRenderer` avec ombres (carte de 2048), ciel en dégradé, brouillard léger, **rendu à la demande** (aucune boucle permanente) et moins de 140 draw calls par image. La nuit, les portes, les lanternes et les frises s'allument.

## Commandes

| Action | Souris / clavier |
| --- | --- |
| Tourner autour | glisser avec le bouton gauche |
| Zoomer | molette |
| Déplacer | glisser avec le bouton droit |
| Points de vue | boutons ou touches `1` Façade, `2` Détail, `3` Trois-quarts, `4` Vue aérienne |
| Jour / nuit | bouton « Nuit » / « Jour » |
| Visite guidée | bouton « Visite » (rotation lente, arrêtée au moindre geste) |

Les points de vue s'ouvrent aussi par l'adresse : `#facade`, `#detail`, `#troisquarts`, `#aerien`.

## Installation

Téléchargez la dernière version sur la page [Releases](https://github.com/JulesROGUE/temple-du-ciel-3d/releases/latest).

**Windows** : téléchargez l'exécutable portable `Temple.du.Ciel.3D-<version>-portable.exe` et lancez-le directement, sans installation. L'exécutable n'est pas signé : si SmartScreen affiche « Windows a protégé votre ordinateur », cliquez sur **Informations complémentaires** puis **Exécuter quand même**.

**Linux** :

- AppImage : `chmod +x Temple.du.Ciel.3D-*-linux-x86_64.AppImage` puis lancez le fichier ;
- Debian / Ubuntu : `sudo apt install ./Temple.du.Ciel.3D-*-linux-amd64.deb`.

## Développement

```bash
npm install
npm start        # lance l'application en mode développement
npm run dist     # construit les exécutables avec electron-builder
```

| Outil | Rôle |
| --- | --- |
| [Three.js](https://threejs.org/) 0.187.0 | rendu 3D WebGL, géométries, OrbitControls |
| Electron | application de bureau |
| React + Vite | surcouche et compilation |
| electron-builder + GitHub Actions | exécutable portable Windows, AppImage et .deb |

Organisation du code :

```
src/
  scene/      renderer, caméra, lumières, ciel, sol, textures générées
  model/      dimensions.js (sources), terrasse, salle, cour, salles annexes
  ui/         surcouche (carte, barre de commandes)
  viewpoints.js
```

## Sources

- [visitbeijing.com.cn — 天坛公园：建筑独特 古迹众多](https://www.visitbeijing.com.cn/article/48BMl7OxIpo) : terrasse à 3 niveaux de 5,6 m (Ø 91 / 80 / 68 m), salle de 38 m, 28 piliers, piliers centraux de 19,2 m
- [Wikipédia (EN) — Temple of Heaven](https://en.wikipedia.org/wiki/Hall_of_Prayer_for_Good_Harvests) : 4 + 12 + 12 piliers, bois sans clou, incendie de 1889, chaussée de 360 m, UNESCO 1998
- [Wikipédia (FR) — Temple du Ciel](https://fr.wikipedia.org/wiki/Temple_du_Ciel) : construction en 1420, trois cercles de marbre
- [Beijing.gov.cn — Hall of Prayer for Good Harvests](https://english.beijing.gov.cn/specials/parktours/guidevisitors/templeofheaven/mustsee/202301/t20230112_2897330.html)
- [Travel China Guide — Hall of Prayer for Good Harvests](https://www.travelchinaguide.com/attraction/beijing/temple-of-heaven/hall-of-prayer-for-good-harvests.htm) : tuiles bleues, fleuron doré, terrasses de marbre

## Licence

Code sous licence [MIT](LICENSE) © Jules ROGUE. Police Roboto sous licence SIL Open Font License.

Il s'agit d'une reproduction 3D stylisée et non officielle, réalisée avec l'aide de l'IA, sans lien avec le parc du Temple du Ciel ni avec son gestionnaire.
