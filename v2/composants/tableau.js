import {stabilo, carte} from './socle.js';
/* Un tableau de conjugaison ou de correspondances. En-tetes en haut, valeurs
   en dessous : on le lit en colonnes, comme au tableau. */
export default {
  nom:'tableau',
  rendre:function(b){
    var t='<div class="b-defile"><table class="b-table">';
    if(b.entetes)t+='<thead><tr>'+b.entetes.map(function(e){
      return '<th>'+stabilo(e)+'</th>';}).join('')+'</tr></thead>';
    t+='<tbody>'+(b.lignes||[]).map(function(li){
      return '<tr>'+li.map(function(c,i){
        return '<td'+(i===0&&b.premiereColonneTitre?' class="b-cle"':'')+'>'+stabilo(c)+'</td>';
      }).join('')+'</tr>';
    }).join('')+'</tbody></table></div>';
    return carte(b,'vert',t);
  }
};
