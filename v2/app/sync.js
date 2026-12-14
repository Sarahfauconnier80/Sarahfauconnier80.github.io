/* Synchronisation entre appareils : la couche est posee, le transport ne
   l'est pas encore. Aujourd'hui tout vit dans le navigateur de l'enfant, donc
   ce qu'il gagne sur son telephone n'arrive nulle part.
   Ici on isole la lecture et l'ecriture derriere un adaptateur, et on fournit
   deja l'export et l'import manuels. Brancher un transport distant plus tard
   ne demandera que d'ecrire un second adaptateur, sans toucher au reste. */
import {lire, ecrire, qui} from './profil.js';

export var adaptateurLocal={
  nom:'local',
  charger:function(nom){return Promise.resolve(lire(nom));},
  enregistrer:function(p,nom){return Promise.resolve(ecrire(p,nom));}
};
var COURANT=adaptateurLocal;
export function choisirAdaptateur(a){COURANT=a;}
export function charger(nom){return COURANT.charger(nom||qui());}
export function enregistrer(p,nom){return COURANT.enregistrer(p,nom||qui());}

/* Export et import manuels : de quoi deplacer une progression d'un telephone
   a l'autre sans aucun service exterieur. */
export function exporter(nom){
  return btoa(unescape(encodeURIComponent(JSON.stringify({qui:nom||qui(),profil:lire(nom)}))));
}
export function importer(code){
  var d=JSON.parse(decodeURIComponent(escape(atob(code))));
  ecrire(d.profil,d.qui);
  return d.qui;
}
