import {esc, stabilo, carte} from './socle.js';
/* La legende d'une carte : une pastille de couleur, ce qu'elle represente. */
export default {
  nom:'echelle',
  rendre:function(b){
    var l=(b.items||[]).map(function(it){
      return '<li><i style="background:'+esc(it[0])+'" aria-hidden="true"></i>'+stabilo(it[1])+'</li>';
    }).join('');
    return carte(b,'bleu','<ul class="b-echelle">'+l+'</ul>');
  }
};
