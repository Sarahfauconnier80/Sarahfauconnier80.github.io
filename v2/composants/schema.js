import {esc, carte} from './socle.js';
/* Un schema legende : un dessin fourni par la fiche, plus ses legendes.
   Le dessin est une donnee, pas du code : on peut le remplacer sans toucher
   a l'application. */
export default {
  nom:'schema',
  rendre:function(b){
    var leg=(b.legendes||[]).map(function(l,i){
      return '<li><b>'+(i+1)+'</b> '+esc(l)+'</li>';
    }).join('');
    return carte(b,'violet','<figure class="b-schema">'
      +(b.svg||'')
      +(leg?'<ol class="b-legendes">'+leg+'</ol>':'')
      +(b.legende?'<figcaption>'+esc(b.legende)+'</figcaption>':'')+'</figure>');
  }
};
