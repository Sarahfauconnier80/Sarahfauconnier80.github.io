import {esc, stabilo, carte} from './socle.js';
/* Un petit graphique a barres, dessine en HTML : le texte reste selectionnable
   et grossit avec les reglages du telephone, contrairement a une image. */
export default {
  nom:'barres',
  rendre:function(b){
    var max=Math.max.apply(null,(b.items||[]).map(function(i){return Number(i[1])||0;}))||1;
    var l=(b.items||[]).map(function(it,i){
      var h=Math.max(10,Math.round(Number(it[1])/max*100));
      var c=it[2]||(i%2?'var(--orange)':'var(--violet)');
      return '<div class="b-barre"><b>'+esc(it[1])+(b.unite||'')+'</b>'
        +'<i style="height:'+h+'%;background:'+esc(c)+'"></i>'
        +'<small>'+esc(it[0])+'</small></div>';
    }).join('');
    return carte(b,'vert','<div class="b-barres">'+l+'</div>'
      +(b.legende?'<p class="b-trad">'+stabilo(b.legende)+'</p>':''));
  }
};
