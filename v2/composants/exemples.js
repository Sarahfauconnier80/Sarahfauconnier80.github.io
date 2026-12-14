import {stabilo, carte, vignette} from './socle.js';
/* Un exemple = une phrase dans la langue, sa traduction, et une image.
   La phrase a apprendre est au-dessus, en grand ; la traduction en dessous,
   plus discrete : jamais l'inverse. */
export default {
  nom:'exemples',
  rendre:function(b){
    var l=(b.items||[]).map(function(it){
      return '<li class="b-exemple">'+vignette(it)
        +'<div><p class="b-phrase">'+stabilo(it.phrase)+'</p>'
        +(it.traduction?'<p class="b-trad">&rarr; '+stabilo(it.traduction)+'</p>':'')
        +'</div></li>';
    }).join('');
    return carte(b,'bleu','<ul class="b-liste">'+l+'</ul>');
  }
};
