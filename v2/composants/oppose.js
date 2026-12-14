import {stabilo, carte} from './socle.js';
/* Deux formes face a face : ce qui se dit, ce qui ne se dit pas. */
export default {
  nom:'oppose',
  rendre:function(b){
    var l=(b.items||[]).map(function(it){
      var oui=it.forme!=='non';
      return '<div class="'+(oui?'b-oui':'b-non')+'">'
        +'<i aria-hidden="true">'+(oui?'&#10004;':'&#10006;')+'</i>'
        +'<span>'+stabilo(it.texte)+(it.sous?'<br><small>'+stabilo(it.sous)+'</small>':'')+'</span></div>';
    }).join('');
    return carte(b,'violet','<div class="b-oppose">'+l+'</div>');
  }
};
