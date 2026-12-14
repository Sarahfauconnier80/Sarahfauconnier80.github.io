/* Le registre des composants. Une fiche est une liste de blocs types ; ce
   fichier dit quel composant rend quel type. Ajouter un composant = creer son
   module et l'inscrire ici. Rien d'autre a modifier. */
import essentiel from './essentiel.js';
import usages from './usages.js';
import exemples from './exemples.js';
import tableau from './tableau.js';
import construction from './construction.js';
import pieges from './pieges.js';
import memo from './memo.js';
import vocabulaire from './vocabulaire.js';
import schema from './schema.js';
import frise from './frise.js';
import carteMentale from './carte-mentale.js';
import masquable from './masquable.js';
import quiz from './quiz.js';
import entrainement from './entrainement.js';
import vocaBox from './voca-box.js';
import retenir from './retenir.js';
import oppose from './oppose.js';
import colonnes from './colonnes.js';
import motsCles from './mots-cles.js';
import barres from './barres.js';
import entete from './entete.js';
import echelle from './echelle.js';

var TOUS=[essentiel,usages,exemples,tableau,construction,pieges,memo,
          vocabulaire,schema,frise,carteMentale,masquable,quiz,entrainement,
          vocaBox,retenir,oppose,colonnes,motsCles,barres,entete,echelle];
var PAR_NOM={};
TOUS.forEach(function(c){PAR_NOM[c.nom]=c;});

export function composant(type){return PAR_NOM[type]||null;}
export function rendreBloc(b){
  var c=composant(b.t);
  if(!c)return '<section class="b-bloc b-inconnu"><div class="b-corps">'
    +'<p>Bloc inconnu : '+String(b.t)+'</p></div></section>';
  return c.rendre(b);
}
export function brancherBlocs(racine,blocs){
  (blocs||[]).forEach(function(b,i){
    var c=composant(b.t);
    if(c&&c.brancher){
      var el=racine.querySelectorAll('.b-bloc')[i];
      if(el)c.brancher(el,b);
    }
  });
}
export function listeDesComposants(){return TOUS.map(function(c){return c.nom;});}
