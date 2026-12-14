/* Les comptes, les points, les flammes et les badges de la version 1.
   On lit et on ecrit EXACTEMENT les memes cles localStorage que l'ancienne
   application : classeur5e:<prenom> pour le profil, classeur5e:qui pour
   l'enfant en cours. Rien n'est perdu, rien n'est a remigrer.
   On repart toujours de l'objet enregistre, jamais d'un modele vide : une cle
   ecrite par l'ancienne version et inconnue d'ici doit survivre. */
var MODELE={pts:0,flamme:0,flammes:0,jour:'',defi:'',qcm:0,parfaits:0,
            badges:[],fiches:{},ech:1,sem:'',joursSem:0,
            /* version 2 */ voca:{}, vus:{}};

export function qui(){
  var p=new URLSearchParams(location.search).get('moi');
  if(p){try{localStorage.setItem('classeur5e:qui',p);}catch(e){}return p;}
  try{return localStorage.getItem('classeur5e:qui')||'moi';}catch(e){return 'moi';}
}
export function cle(nom){return 'classeur5e:'+(nom||qui());}
export function lire(nom){
  var p={};
  try{p=JSON.parse(localStorage.getItem(cle(nom))||'{}')||{};}catch(e){p={};}
  if(typeof p!=='object'||Array.isArray(p))p={};
  for(var k in MODELE){
    var m=MODELE[k], bon=(p[k]!==null&&typeof p[k]===typeof m&&Array.isArray(p[k])===Array.isArray(m));
    if(!bon)p[k]=(Array.isArray(m)?m.slice():(typeof m==='object'?{}:m));
  }
  return p;
}
export function ecrire(p,nom){
  try{localStorage.setItem(cle(nom),JSON.stringify(p));}catch(e){}
  return p;
}
export function modifier(f,nom){var p=lire(nom);f(p);return ecrire(p,nom);}
