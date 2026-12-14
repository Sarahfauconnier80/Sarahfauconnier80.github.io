import {stabilo, carte} from './socle.js';
/* La formule a gauche, ce qu'elle donne a droite. */
export default {
  nom:'construction',
  rendre:function(b){
    var liste=(b.exemples||[]).map(function(e){
      return '<li>'+stabilo(e[0])+' <span class="b-fleche">&rarr;</span> '+stabilo(e[1])+'</li>';
    }).join('');
    return carte(b,'orange','<div class="b-construction">'
      +'<p class="b-formule">'+stabilo(b.formule)+'</p>'
      +(liste?'<ul class="b-transfo">'+liste+'</ul>':'')+'</div>');
  }
};
