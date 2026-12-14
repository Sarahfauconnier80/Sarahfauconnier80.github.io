import {esc, stabilo} from './socle.js';
/* L'en-tete d'une fiche : le titre, son sous-titre et l'illustration du
   chapitre. L'illustration est posee a cote du texte, jamais derriere : le
   titre reste lisible et selectionnable. */
export default {
  nom:'entete',
  rendre:function(b){
    return '<section class="b-entete'+(b.large?' b-large':'')+'">'
      +'<div class="b-entete-txt"><h1>'+stabilo(b.titre)+'</h1>'
      +(b.sous?'<p class="b-sous">'+stabilo(b.sous)+'</p>':'')+'</div>'
      +(b.img?'<img class="b-entete-img" src="'+esc(b.img)+'" alt="" loading="lazy" onerror="this.remove()">':'')
      +'</section>';
  }
};
