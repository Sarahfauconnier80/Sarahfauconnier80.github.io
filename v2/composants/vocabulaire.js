import {stabilo, esc, carte, vignette} from './socle.js';
import {lectureDisponible, lire as parler, quandLesVoixArrivent} from './audio.js';
/* Le mot a apprendre est en gras et colore, la traduction en gris.
   En version 1 c'etait l'inverse : le francais ressortait et l'espagnol
   s'effacait. Le bouton d'ecoute n'apparait que si le telephone a une vraie
   voix de la langue. */
export default {
  nom:'vocabulaire',
  rendre:function(b){
    var l=(b.items||[]).map(function(it,i){
      return '<li class="b-mot">'+vignette(it[2] && /^(?:assets\/)/.test(it[2]) ? {img:it[2]} : {emoji:it[2]})
        +'<b class="b-source">'+stabilo(it[0])+'</b>'
        +'<span class="b-cible">'+stabilo(it[1])+'</span>'
        +'<button type="button" class="b-son" data-i="'+i+'" hidden aria-label="Écouter '+esc(it[0])+'">&#128266;</button></li>';
    }).join('');
    return carte(b,'bleu','<ul class="b-vocab" data-matiere="'+esc(b.matiere||'ANG')+'">'+l+'</ul>');
  },
  brancher:function(racine,b){
    var ul=racine.querySelector('.b-vocab'); if(!ul)return;
    var mat=ul.dataset.matiere;
    function montrer(){
      var ok=lectureDisponible(mat);
      ul.querySelectorAll('.b-son').forEach(function(x){x.hidden=!ok;});
    }
    quandLesVoixArrivent(montrer); montrer();
    ul.querySelectorAll('.b-son').forEach(function(bt){
      bt.onclick=function(){parler((b.items[Number(bt.dataset.i)]||[])[0],mat);};
    });
  }
};
