import {stabilo, carte, vignette} from './socle.js';
/* Trois colonnes de meme niveau : avantages, defis, solutions. */
var TONS={vert:'b-c-vert',rouge:'b-c-rouge',bleu:'b-c-bleu'};
export default {
  nom:'colonnes',
  rendre:function(b){
    var l=(b.colonnes||[]).map(function(c){
      var items=(c.items||[]).map(function(t){
        return '<li><i aria-hidden="true">&#10004;</i><span>'+stabilo(t)+'</span></li>';
      }).join('');
      return '<div class="b-colonne '+(TONS[c.ton]||'b-c-vert')+'">'
        +'<h3>'+(c.ico?'<span aria-hidden="true">'+c.ico+'</span>':'')+stabilo(c.titre)+'</h3>'
        +vignette(c)+'<ul>'+items+'</ul></div>';
    }).join('');
    return carte(b,'violet','<div class="b-colonnes">'+l+'</div>');
  }
};
