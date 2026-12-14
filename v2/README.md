# Brainer 2.0

Reconstruction du coeur pedagogique. Cette branche ne touche pas au site
utilise par les enfants : la version 1 reste sur `main`, et une sauvegarde
integrale a ete figee sur la branche `v1-sauvegarde-20261214`.

## Ce qui change par rapport a la version 1

| Version 1 | Version 2 |
|---|---|
| un `index.html` de 208 Ko, impossible a republier | une coquille de 15 lignes et des modules separes |
| la fiche est devinee a partir de champs fixes | la fiche est une liste de **blocs types**, ecrite a la main |
| la pagination est calculee, parfois tronquee | les pages sont ecrites dans la fiche, rien n'est tronque |
| meme repetition espacee pour tout | lecons **cumulatives** et lecons **ponctuelles** |
| un seul Plan du jour | **A preparer**, **A entretenir**, **Mes archives** |
| en langue, le francais ressortait en gras | le mot a apprendre ressort, la traduction s'efface |

## Arborescence

```
v2/
  index.html            coquille : charge app/main.js
  app/
    main.js             point d'entree
    routeur.js          une route = une vue
    donnees.js          manifeste, fiches, illustrations
    profil.js           comptes et points (memes cles que la version 1)
    sync.js             couche de synchronisation + export/import
    priorites.js        cumulatif / ponctuel, et l'audit d'incoherences
    plan.js             les trois listes du Plan du jour
    vues.js             accueil et fiche
  composants/           un fichier par bloc pedagogique
  styles/               base.css (fond, nav) et composants.css (encadres)
  donnees/              manifeste.json, <fiche>.json, illustrations.json
  assets/               les illustrations (fichiers images)
```

## Ecrire une fiche

Une fiche est un JSON : un titre, et une liste de blocs. `{"t":"saut"}`
marque un changement de page.

```json
{
  "titre": "Mon chapitre",
  "blocs": [
    {"t":"entete","titre":"Mon chapitre","sous":"Chapitre 3","img":"@geo-entete"},
    {"t":"essentiel","titre":"L’essentiel","ico":"💡","texte":"Une phrase avec un ==mot surligne==."},
    {"t":"saut"},
    {"t":"retenir","titre":"À retenir","items":["Premiere idee.","Deuxieme idee."]}
  ]
}
```

Mise en forme dans les textes : `==surligne==`, `**gras**`, `__italique__`.
Les illustrations sont appelees par leur nom, `"@esp-avatar"`, et declarees
une seule fois dans `donnees/illustrations.json`.

## Blocs disponibles

`entete`, `essentiel`, `usages`, `exemples`, `tableau`, `construction`,
`pieges`, `memo`, `retenir`, `oppose`, `colonnes`, `mots-cles`, `vocabulaire`,
`voca-box`, `schema`, `echelle`, `frise`, `carte-mentale`, `barres`,
`masquable`, `quiz`, `entrainement`.

Un composant est un module qui exporte `nom`, `rendre(bloc)` qui renvoie du
HTML, et facultativement `brancher(element, bloc)` pour l'interactivite. Pour
en ajouter un : creer le fichier, l'inscrire dans `composants/registre.js`.
Rien d'autre.

## Priorites pedagogiques

`app/priorites.js` classe chaque chapitre :

- **cumulatif** : vocabulaire, grammaire, conjugaison, calcul, methodes. Reste
  actif apres l'evaluation, entretenu toute l'annee.
- **ponctuel** : fait pour une evaluation. Part aux archives une fois la date
  passee, sauf `relance` du professeur ou `lie` a un chapitre en cours.

Le manifeste peut forcer le classement avec `"nature": "cumulatif"`.
`auditer(manifeste)` liste les incoherences : un cumulatif archive, un
ponctuel qui remonte trois semaines apres son controle, une date mal formee.

## Ce qui n'est pas encore fait

- La synchronisation entre appareils : la couche existe (`app/sync.js`), le
  transport distant non. Export et import manuels disponibles.
- Les illustrations sont pour l'instant decoupees dans les maquettes.
- Les deux fiches presentes sont des **prototypes de style**, pas le cours
  reel des enfants.
