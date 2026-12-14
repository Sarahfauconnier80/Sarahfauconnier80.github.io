import {esc, carte} from './socle.js';
import {lire as lireProfil, ecrire} from '../app/profil.js';
import {lectureDisponible, lire as parler, quandLesVoixArrivent} from './audio.js';
/* La Voca Box : les mots d'anglais et d'espagnol, pour toute l'annee.
   Memorisation adaptative facon boites de Leitner : un mot su monte d'une
   boite et revient plus tard, un mot rate redescend en boite 1 et revient
   tout de suite. Rien ne disparait apres l'evaluation.
   La traduction est masquee : on cherche d'abord, on verifie ensuite. */
var ESPACEMENT=[0,1,3,7,16,35];
function jour(d){d=d||new Date();
  return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function ecart(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/86400000);}

export function motsDus(mots,profil){
  var p=profil||lireProfil(), v=p.voca||{}, h=jour();
  return (mots||[]).filter(function(m){
    var e=v[m[0]];
    if(!e||!e.vu)return true;
    return ecart(e.vu,h)>=ESPACEMENT[Math.min(e.b||1,ESPACEMENT.length-1)];
  });
}
export function noter(mot,su){
  var p=lireProfil(); p.voca=p.voca||{};
  var e=p.voca[mot]||{b:1};
  e.b=su?Math.min((e.b||1)+1,ESPACEMENT.length-1):1;
  e.vu=jour();
  p.voca[mot]=e; ecrire(p);
  return e;
}
export default {
  nom:'voca-box',
  rendre:function(b){
    var mots=motsDus(b.items).slice(0,b.parTour||10);
    if(!mots.length)return carte(b,'bleu','<p class="b-fini">Tous les mots sont revus pour aujourd\'hui.</p>');
    return carte(b,'bleu','<div class="b-voca" data-matiere="'+esc(b.matiere||'ANG')+'">'
      +'<p class="b-compteur"></p>'
      +'<p class="b-mot-source"></p>'
      +'<button type="button" class="b-ecouter" hidden>Écouter</button>'
      +'<p class="b-mot-cible" hidden></p>'
      +'<div class="b-voca-actions">'
      +'<button type="button" class="b-montrer">Voir la traduction</button>'
      +'<button type="button" class="b-rate" hidden>À revoir</button>'
      +'<button type="button" class="b-su" hidden>Je savais</button>'
      +'</div></div>');
  },
  brancher:function(racine,b){
    var z=racine.querySelector('.b-voca'); if(!z)return;
    var mots=motsDus(b.items).slice(0,b.parTour||10), i=0;
    var mat=z.dataset.matiere;
    var src=z.querySelector('.b-mot-source'), cib=z.querySelector('.b-mot-cible'),
        cpt=z.querySelector('.b-compteur'), ec=z.querySelector('.b-ecouter'),
        mo=z.querySelector('.b-montrer'), su=z.querySelector('.b-su'), ra=z.querySelector('.b-rate');
    function montrerAudio(){ec.hidden=!lectureDisponible(mat);}
    quandLesVoixArrivent(montrerAudio);
    function poser(){
      if(i>=mots.length){
        z.innerHTML='<p class="b-fini">Tour terminé. '+mots.length+' mots revus.</p>';
        return;
      }
      cpt.textContent='Mot '+(i+1)+' sur '+mots.length;
      src.textContent=mots[i][0];
      cib.textContent=mots[i][1];
      cib.hidden=true; mo.hidden=false; su.hidden=true; ra.hidden=true;
      montrerAudio();
    }
    ec.onclick=function(){parler(mots[i][0],mat);};
    mo.onclick=function(){cib.hidden=false;mo.hidden=true;su.hidden=false;ra.hidden=false;};
    su.onclick=function(){noter(mots[i][0],true);i++;poser();};
    ra.onclick=function(){noter(mots[i][0],false);i++;poser();};
    poser();
  }
};
