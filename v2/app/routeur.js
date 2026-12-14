/* Routage par ancre. Une vue = une fonction qui remplit #app.
   Ajouter un ecran = ajouter une entree ici, rien d'autre. */
import {vueAccueil, vueFiche} from './vues.js';

var ROUTES=[
  [/^$/,                vueAccueil],
  [/^fiche-([\w-]+)$/,  vueFiche]
];

function router(){
  var h=location.hash.replace(/^#/,'');
  for(var i=0;i<ROUTES.length;i++){
    var m=h.match(ROUTES[i][0]);
    if(m){ROUTES[i][1].apply(null,m.slice(1));return;}
  }
  vueAccueil();
}
export function demarrerRouteur(){
  window.addEventListener('hashchange',router);
  router();
}
export function aller(route){location.hash=route;}
