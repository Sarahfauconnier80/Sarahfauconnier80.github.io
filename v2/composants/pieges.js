import {stabilo, carte} from './socle.js';
/* L'erreur a gauche, la forme juste a droite. Deux colonnes, jamais une
   phrase explicative : on doit voir la difference d'un coup d'oeil. */
export default {
  nom:'pieges',
  rendre:function(b){
    var l=(b.items||[]).map(function(it){
      return '<li class="b-piege">'
        +'<span class="b-faux"><i aria-hidden="true">&#10006;</i>'+stabilo(it[0])+'</span>'
        +'<span class="b-fleche" aria-hidden="true">&rarr;</span>'
        +'<span class="b-juste"><i aria-hidden="true">&#10004;</i>'+stabilo(it[1])+'</span></li>';
    }).join('');
    return carte(b,'rouge','<ul class="b-liste">'+l+'</ul>');
  }
};
