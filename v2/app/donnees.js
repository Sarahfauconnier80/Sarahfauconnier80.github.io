/* Chargement des donnees : un manifeste, puis une fiche a la demande.
   Les fiches sont mises en cache en memoire pour la duree de la session. */
var MANIFESTE=null, CACHE={}, ILLUS=null;

/* Les illustrations sont declarees dans un seul fichier, et les fiches les
   appellent par leur nom : "img":"@esp-avatar". Une illustration n'est donc
   jamais copiee dans deux fiches, et on peut la remplacer sans toucher au
   contenu des lecons. */
function resoudre(x){
  if(typeof x==='string')return x.charAt(0)==='@'?(ILLUS&&ILLUS[x.slice(1)])||'':x;
  if(Array.isArray(x))return x.map(resoudre);
  if(x&&typeof x==='object'){for(var k in x)x[k]=resoudre(x[k]);return x;}
  return x;
}

export function chargerManifeste(){
  if(MANIFESTE)return Promise.resolve(MANIFESTE);
  return Promise.all([
    fetch('donnees/manifeste.json',{cache:'no-store'}).then(function(r){return r.json();}),
    fetch('donnees/illustrations.json').then(function(r){return r.json();}).catch(function(){return {};})
  ]).then(function(r){MANIFESTE=r[0];ILLUS=r[1];return MANIFESTE;});
}
export function manifeste(){return MANIFESTE;}
export function metaDe(id){
  return (MANIFESTE&&MANIFESTE.fiches||[]).filter(function(f){return f.id===id;})[0]||null;
}
export function chargerFiche(id){
  if(CACHE[id])return Promise.resolve(CACHE[id]);
  return fetch('donnees/'+id+'.json').then(function(r){
    if(!r.ok)throw new Error('fiche introuvable : '+id);
    return r.json();
  }).then(function(d){d=resoudre(d);CACHE[id]=d;return d;});
}
