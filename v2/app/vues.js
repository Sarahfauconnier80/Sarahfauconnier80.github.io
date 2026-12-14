/* Les ecrans. Chaque vue remplit #app et ne connait que des composants. */
import {manifeste, metaDe, chargerFiche} from './donnees.js';
import {lire, qui} from './profil.js';
import {planDuJour, marquerVu} from './plan.js';
import {joursAvant, natureDe} from './priorites.js';
import {rendreBloc, brancherBlocs} from '../composants/registre.js';
import {esc} from '../composants/socle.js';

var APP=document.getElementById('app');

function barreHaut(titre,retour,matiere){
  var p=lire();
  return '<header class="b-haut">'
    +(retour?'<a class="b-rond" href="'+esc(retour)+'" aria-label="Retour">&larr;</a>':'<span class="b-rond b-logo">B</span>')
    +'<span class="b-marque">Brainer <b>2.0</b></span>'
    +(matiere?'<span class="b-chip">'+esc(matiere)+'</span>':'')
    +'<span class="b-chip b-or">&#9733; '+(p.pts||0)+'</span>'
    +'<span class="b-chip b-feu">&#128293; '+(p.flammes||0)+'</span></header>';
}
function barreBas(actif){
  var l=[['','Accueil','&#127968;'],['#plan','Plan du jour','&#128197;'],
         ['#revisions','Révisions','&#128214;'],['#defis','Défis','&#127942;'],
         ['#bulle','Ma Bulle','&#127807;'],['#progres','Mes progrès','&#128202;']];
  return '<nav class="b-bas" aria-label="Navigation">'+l.map(function(x){
    return '<a href="'+(x[0]||'#')+'"'+(x[1]===actif?' class="on" aria-current="page"':'')+'>'
      +'<span aria-hidden="true">'+x[2]+'</span>'+x[1]+'</a>';
  }).join('')+'</nav>';
}
function carteChapitre(f){
  var n=joursAvant(f.eval);
  var quand=n===0?'Aujourd\'hui':n===1?'Demain':n>1?'Dans '+n+' jours':'';
  return '<a class="b-chapitre" href="#fiche-'+esc(f.id)+'">'
    +'<b>'+esc(f.titre)+'</b>'
    +'<small>'+esc(f.matiere||'')+(quand?' · '+quand:'')+'</small></a>';
}
function section(titre,sous,liste,vide){
  return '<section class="b-section"><h2>'+esc(titre)+'<small>'+esc(sous)+'</small></h2>'
    +(liste.length?liste.map(carteChapitre).join(''):'<p class="b-vide">'+esc(vide)+'</p>')
    +'</section>';
}
export function vueAccueil(){
  var m=manifeste(), plan=planDuJour(m);
  APP.innerHTML=barreHaut()
    +'<main class="b-page"><h1 class="b-bonjour">Bonjour, '+esc(qui())+'</h1>'
    +section('À préparer','une date approche',plan.preparer,'Rien à préparer pour le moment.')
    +section('À entretenir','ça ne s\'oublie pas',plan.entretenir.slice(0,6),'Tout est à jour.')
    +'<details class="b-archives"><summary>Mes archives ('+plan.archives.length+')</summary>'
    +plan.archives.map(carteChapitre).join('')+'</details>'
    +'</main>'+barreBas('Accueil');
  window.scrollTo(0,0);
}
/* Une fiche : des blocs, decoupes en pages par les blocs {t:'saut'}.
   Les pages sont ecrites dans la fiche, pas calculees : rien n'est tronque,
   rien ne deborde, et l'auteur decide ce qui va ensemble. */
function pagesDe(blocs){
  var pages=[[]];
  (blocs||[]).forEach(function(b){
    if(b.t==='saut')pages.push([]);
    else pages[pages.length-1].push(b);
  });
  return pages.filter(function(p){return p.length;});
}
export function vueFiche(id){
  var meta=metaDe(id)||{id:id,titre:id};
  APP.innerHTML=barreHaut('','#',meta.matiere)+'<main class="b-page"><p class="b-vide">Chargement…</p></main>'+barreBas('Révisions');
  chargerFiche(id).then(function(d){
    var pages=pagesDe(d.blocs), i=0;
    function dessiner(){
      APP.innerHTML=barreHaut('','#',meta.matiere)
        +'<main class="b-page b-fiche">'
        +(i===0?'':'<h1 class="b-titre b-rappel">'+esc(d.titre)+'</h1>')
        +'<div class="b-pages">'+pages[i].map(rendreBloc).join('')+'</div>'
        +(pages.length>1?'<nav class="b-pager"><button type="button" class="b-prec" aria-label="Page précédente">&lsaquo;</button>'
          +'<span>'+(i+1)+' / '+pages.length+'</span>'
          +'<button type="button" class="b-suiv" aria-label="Page suivante">&rsaquo;</button></nav>':'')
        +'</main>'+barreBas('Révisions');
      brancherBlocs(APP.querySelector('.b-pages'),pages[i]);
      var pr=APP.querySelector('.b-prec'), su=APP.querySelector('.b-suiv');
      if(pr){pr.disabled=i===0;pr.onclick=function(){i--;dessiner();};}
      if(su){su.disabled=i===pages.length-1;su.onclick=function(){i++;dessiner();};}
      window.scrollTo(0,0);
    }
    dessiner();
    marquerVu(id,false);
  }).catch(function(e){
    APP.innerHTML=barreHaut('','#')+'<main class="b-page"><p class="b-vide">Cette fiche n\'est pas encore disponible.</p></main>'+barreBas();
    console.error(e);
  });
}
