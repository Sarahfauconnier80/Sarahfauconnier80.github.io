import {esc, carte} from './socle.js';
/* Une frise verticale : la date a gauche, l'evenement a droite. Sur un
   telephone, la frise couchee ne tient pas. */
export default {
  nom:'frise',
  rendre:function(b){
    var l=(b.items||[]).map(function(it){
      return '<li class="b-jalon"><b>'+esc(it[0])+'</b><span>'+esc(it[1])+'</span></li>';
    }).join('');
    return carte(b,'orange','<ol class="b-frise">'+l+'</ol>');
  }
};
