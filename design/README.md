# Référence design Brainer 2.0

Les maquettes validées le 14 décembre 2026 sont la référence graphique
officielle : univers spatial violet, cartes blanches arrondies, étiquettes
colorées en haut à gauche, surlignage Stabilo jaune, illustrations pédagogiques,
navigation horizontale en deux pages, barre de navigation en bas.

Trois maquettes font foi :

1. Anglais, BE + ING, pages 1 et 2.
2. Espagnol, Vocabulaire · La ciudad, pages 1 et 2.
3. Géographie, L’urbanisation dans le monde, pages 1 et 2.

**Les fichiers images ne sont pas encore dans ce dossier.** Ils ne peuvent pas
être poussés depuis l’outil qui a créé cette branche, qui n’envoie que du
texte. Pour les déposer : ouvrir ce dossier sur github.com, bouton
« Add file » puis « Upload files », et glisser les trois images.

Les illustrations utilisées par l’application sont découpées dans ces
maquettes et rangées dans `v2/assets/`. Elles sont appelées par leur nom
depuis `v2/donnees/illustrations.json`, jamais copiées dans une fiche.

## Ce qui est reproduit en code, et pourquoi

Tout le texte des maquettes est du vrai texte, jamais une image : il reste
sélectionnable, traduisible, et il grossit avec les réglages du téléphone.
Les graphiques simples (barres, frises, schémas légendés, cartes mentales)
sont dessinés en HTML ou en SVG pour la même raison. Seules les illustrations
d’ambiance et les cartes géographiques sont des images.
