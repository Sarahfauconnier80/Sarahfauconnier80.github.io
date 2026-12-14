import {stabilo, esc, carte} from './socle.js';
/* Reponses masquees : on lit la question, on cherche, puis on devoile.
   C'est le rappel actif, et c'est ce qui fait tenir une lecon. */
export default {
  nom:'masquable',
  rendre:function(b){
    var l=(b.items||[]).map(function(it,i){
      return '<li><button type="button" class="b-devoiler" data-i="'+i+'" aria-expanded="false">'
        +stabilo(it[0])+'<span class="b-oeil" aria-hidden="true">voir</span></button>'
        +'<p class="b-reponse" hidden>'+stabilo(it[1])+'</p></li>';
    }).join('');
    return carte(b,'violet','<ul class="b-masquable">'+l+'</ul>');
  },
  brancher:function(racine){
    racine.querySelectorAll('.b-devoiler').forEach(function(b){
      b.onclick=function(){
        var p=b.nextElementSibling, ouvert=!p.hidden;
        p.hidden=ouvert; b.setAttribute('aria-expanded',String(!ouvert));
        b.querySelector('.b-oeil').textContent=ouvert?'voir':'cacher';
      };
    });
  }
};
