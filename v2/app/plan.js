/* Le Plan du jour en trois listes, au lieu d'un seul tas.
   A preparer : il y a une date, elle approche.
   A entretenir : ca ne s'oublie pas, on y repasse regulierement.
   Mes archives : c'est fait, c'est range, ca reste consultable. */
import {etatDe, natureDe, joursAvant} from './priorites.js';
import {lire} from './profil.js';

/* Espacement : 1, 3, 7, 16 puis 35 jours. On n'entretient que le cumulatif. */
var PALIERS=[1,3,7,16,35];
export function prochainRappel(suivi){
  var n=Math.min((suivi&&suivi.palier)||0,PALIERS.length-1);
  return PALIERS[n];
}
function duPourEntretien(p,id){
  var s=(p.fiches||{})[id];
  if(!s||!s.vu)return true;
  return joursAvant(s.vu)<=-prochainRappel(s);
}
export function planDuJour(manifeste,profil){
  var p=profil||lire();
  var r={preparer:[],entretenir:[],archives:[]};
  (manifeste.fiches||[]).forEach(function(f){
    var e=etatDe(f,manifeste);
    if(e==='a-preparer')r.preparer.push(f);
    else if(e==='a-entretenir'){ if(duPourEntretien(p,f.id))r.entretenir.push(f); }
    else r.archives.push(f);
  });
  r.preparer.sort(function(a,b){return joursAvant(a.eval)-joursAvant(b.eval);});
  r.entretenir.sort(function(a,b){return (a.titre||'').localeCompare(b.titre||'');});
  r.archives.sort(function(a,b){return String(b.eval||'').localeCompare(String(a.eval||''));});
  return r;
}
/* Appele quand un enfant vient de reviser un chapitre. */
export function marquerVu(id,reussi){
  var p=lire(), s=(p.fiches=p.fiches||{})[id]||{};
  var d=new Date();
  s.vu=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  s.palier=reussi?Math.min((s.palier||0)+1,PALIERS.length-1):0;
  p.fiches[id]=s;
  return p;
}
