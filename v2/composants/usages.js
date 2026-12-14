import {stabilo, carte, vignette} from './socle.js';
/* « On l'utilise pour... » : une situation par ligne, avec son image. */
export default {
  nom:'usages',
  rendre:function(b){
    var l=(b.items||[]).map(function(it){
      return '<li class="b-usage">'+vignette(it)
        +'<p>'+stabilo(it.texte)+'</p></li>';
    }).join('');
    return carte(b,'vert','<ul class="b-liste">'+l+'</ul>');
  }
};
