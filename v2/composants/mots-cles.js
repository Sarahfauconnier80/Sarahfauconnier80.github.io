import {stabilo, carte} from './socle.js';
/* Les mots-cles : le terme surligne, sa definition a la suite. */
export default {
  nom:'mots-cles',
  rendre:function(b){
    var l=(b.items||[]).map(function(it){
      return '<li><mark class="b-stabilo">'+stabilo(it[0])+'</mark> : '+stabilo(it[1])+'</li>';
    }).join('');
    return carte(b,'bleu','<ul class="b-mots-cles">'+l+'</ul>');
  }
};
