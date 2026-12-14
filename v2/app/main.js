/* Brainer 2.0 - point d'entree.
   Le fichier HTML ne contient plus de logique : il charge ce module, qui
   branche le routeur. Tout le reste vit dans des modules separes. */
import {demarrerRouteur} from './routeur.js';
import {chargerManifeste} from './donnees.js';

chargerManifeste().then(demarrerRouteur).catch(function(e){
  document.getElementById('app').innerHTML =
    '<p class="b-erreur">Le classeur n\'a pas pu s\'ouvrir. Reessaie dans un instant.</p>';
  console.error(e);
});
