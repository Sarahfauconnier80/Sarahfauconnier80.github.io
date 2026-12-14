import {esc, carte} from './socle.js';
/* Les portes d'entrainement du bas de fiche. */
export default {
  nom:'entrainement',
  rendre:function(b){
    var l=(b.items||[]).map(function(it){
      return '<a class="b-porte b-'+esc(it.couleur||'violet')+'" href="'+esc(it.lien||'#')+'">'
        +'<span class="b-porte-ico" aria-hidden="true">'+esc(it.ico||'')+'</span>'
        +'<b>'+esc(it.titre)+'</b>'+(it.sous?'<small>'+esc(it.sous)+'</small>':'')+'</a>';
    }).join('');
    return carte(b,'violet','<div class="b-portes">'+l+'</div>');
  }
};
