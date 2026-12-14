import {stabilo, carte} from './socle.js';
/* L'essentiel : la phrase du professeur, en une seule phrase. */
export default {
  nom:'essentiel',
  rendre:function(b){
    return carte(b,'rouge','<p class="b-essentiel">'+stabilo(b.texte)+'</p>');
  }
};
