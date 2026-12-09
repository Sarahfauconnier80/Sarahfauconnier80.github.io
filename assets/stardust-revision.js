/* La synthèse reprend les textes du chapitre. La fiche complète reste la référence. */
function texteCarteMentale(contenu){
  return typeof contenu==='string'?txt(contenu).trim():'';
}
function lignesCarteMentale(items){
  return (Array.isArray(items)?items:[]).map(function(item){
    if(!Array.isArray(item))return texteCarteMentale(item);
    return item.slice(0,2).map(texteCarteMentale).filter(Boolean).join(' · ');
  }).filter(Boolean);
}
function branchesCarteMentale(d){
  var personnalisees=Array.isArray(d.carteMentale)?d.carteMentale.map(function(b){
    return b&&{titre:texteCarteMentale(b.titre),lignes:lignesCarteMentale(b.items)};
  }).filter(function(b){return b&&b.titre&&b.lignes.length;}):[];
  if(personnalisees.length)return personnalisees;

  var carte=d.reperes.find(function(r){
    return Array.isArray(r)&&typeof r[0]==='string'&&/carte mentale/i.test(r[0])&&Array.isArray(r[1]);
  });
  if(carte){
    var lignes=lignesCarteMentale(carte[1]);
    if(lignes.length)return [{titre:texteCarteMentale(carte[0]),lignes:lignes}];
  }

  var branches=d.cours.slice(0,4).map(function(c){
    return c&&{titre:texteCarteMentale(c.titre),lignes:lignesCarteMentale(c.items).slice(0,2)};
  }).filter(function(c){return c&&c.titre&&c.lignes.length;});
  var mots=lignesCarteMentale(d.lexique).slice(0,4);
  if(mots.length)branches.push({titre:'Mots-clés',lignes:mots});
  var memos=lignesCarteMentale(d.memos).slice(0,2);
  if(memos.length)branches.push({titre:'Mémo',lignes:memos});
  if(!branches.length){
    branches=d.reperes.slice(0,3).map(function(r){
      return Array.isArray(r)&&{titre:texteCarteMentale(r[0]),lignes:lignesCarteMentale(Array.isArray(r[1])?r[1]:[r[1]]).slice(0,4)};
    }).filter(function(r){return r&&r.titre&&r.lignes.length;});
  }
  return branches;
}
function carteMentaleFiche(meta,d){
  var branches=branchesCarteMentale(d), essentiel=texteCarteMentale(d.essentiel);
  if(!branches.length&&!essentiel)return '';
  return '<section class="sd-mind-map" aria-labelledby="sdMindMapTitle" style="--sd-school-color:'+couleurMat(meta.matiere)+'">'
    +'<div class="sd-mind-heading"><h2 id="sdMindMapTitle">Carte mentale</h2>'+boutonLire()+'</div>'
    +'<div class="sd-mind-center"><strong>'+esc(d.titre)+'</strong>'
    +(essentiel?'<p>'+esc(essentiel)+'</p>':'')+'</div>'
    +(branches.length?'<div class="sd-mind-branches">'+branches.map(function(b){
      return '<div class="sd-mind-branch"><h3>'+esc(b.titre)+'</h3><ul>'
        +b.lignes.map(function(l){return '<li>'+esc(l)+'</li>';}).join('')+'</ul></div>';
    }).join('')+'</div>':'')
    +'<button type="button" class="mini" id="sdMindDetail">Fiche détaillée ↓</button></section>'
    +'<h2 id="sdFicheDetail" tabindex="-1">Fiche détaillée</h2>';
}

var PHRASES_FLOW={
  GAMER:{bon:['GG !','Mission réussie !'],essai:['Nouvel essai !','Change de stratégie.'],pause:['Point de sauvegarde.','On souffle un peu.']},
  VIBE:{bon:['Quel flow !','Joli rythme !'],essai:['Reprends le rythme.','Un pas à la fois.'],pause:['Petite pause.','À ton rythme.']},
  FIRE:{bon:['T’es un tigre !','Bel effort !'],essai:['Relance à ton rythme.','Essaie autrement.'],pause:['On reprend son souffle.','Pause bien méritée.']}
};
function encouragementFlow(moment,p){
  var commun={bon:['Bel effort !','Bravo, t’es un requin d’Espagne !','Bravo, t’es un béluga des îles !','Lama supersonique !','Cornichon cosmique !'],
    essai:['À ton rythme !','Essaie une autre piste.'],pause:['Un petit pas à la fois.','À ton rythme.']};
  var flow=PHRASES_FLOW[(p||lire()).sdFlow];
  return auHasard((flow?flow[moment]:[]).concat(commun[moment]));
}

function choixQuiz(q,reprise){
  if(q.t==='vf')return [['Vrai',0],['Faux',1]];
  var options=q.o.map(function(o,i){return [o,i];});
  var bonne=options.find(function(o){return o[1]===q.r;});
  if(!bonne)return melange(options);
  return melange([bonne].concat(melange(options.filter(function(o){return o!==bonne;})).slice(0,reprise?1:2)));
}
function questionReprise(item){
  var origine=item.origine||item;
  var original=origine.q||origine.d.qcm[origine.qi];
  var q=original.rattrapage;
  if(!q||typeof q.q!=='string')return origine;
  if(q.t==='saisie'&&Array.isArray(q.reponses)&&q.reponses.length)return Object.assign({},origine,{q:q,origine:origine});
  if(q.t==='qcm'&&Array.isArray(q.o)&&Number.isInteger(q.r)&&q.r>=0&&q.r<q.o.length)return Object.assign({},origine,{q:q,origine:origine});
  return origine;
}
function reponseCourte(s,tolerance){
  var texte=s.trim().toLocaleLowerCase('fr').replace(/\s+/g,' ');
  return tolerance?texte.normalize('NFD').replace(/\p{M}/gu,''):texte;
}

var PICTOS_CHAPITRES={
  'ang-vocabbox':'cartes','geo-c1':'globe','esp-s3-mexico':'globe','svt-c3-bilan':'molecule',
  'fr-invariables':'mots','fr-scapin':'scene','mus-habanera':'musique','fr-ponctuation':'dialogue',
  'esp-retrato':'profil','svt-methode':'experience','svt-c3':'muscle','hist-graphique':'graphique',
  'hist-h2':'histoire','emc-c1':'balance','pc-c1':'experience','math-c3':'calcul','math-symetrie':'symetrie',
  'fr-lc1':'livre','fr-lc2':'livre','esp-u2':'profil','ang-c1':'profil','ang-c2':'profil','ang-c3':'globe',
  'ang-c4':'mots','fr-theatre':'scene','math-axiale':'symetrie'
};
var TRACES_CHAPITRES={
  cartes:'M6 8h13v13H6z M10 5h13v13 M9 13h7m-7 4h5',
  globe:'M24 14a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM4 14h20M14 4c-6 6-6 14 0 20 6-6 6-14 0-20',
  molecule:'M7 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm14 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-7 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM10 8h8m-9 3 4 7m6-7-4 7',
  mots:'M4 20l5-12 5 12m-8-4h6m11 1v3m0-4c-5-3-7 6-2 4l2-1v-5',
  scene:'M4 5h20v18H4zM10 5c0 8-2 12-6 14M18 5c0 8 2 12 6 14M8 23h12',
  musique:'M11 19V7l11-3v12M11 19c0 4-7 5-7 1s7-5 7-1Zm11-3c0 4-7 5-7 1s7-5 7-1Z',
  dialogue:'M4 5h20v14H12l-6 5v-5H4zM9 10h10m-10 4h6',
  profil:'M18 9a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM5 23v-2a9 6 0 0 1 18 0v2',
  experience:'M11 4h6m-5 0v8l-7 10h18l-7-10V4M9 17h10',
  muscle:'M4 21c3-2 3-11 5-12l4-3 3 3-3 3-2-1-1 6c3-4 7-4 9-1 5-2 8 4 4 7-5 3-15 2-19-2Z',
  graphique:'M5 5v18h18M8 18l5-5 4 2 6-7',
  histoire:'M4 10l10-6 10 6zM4 23h20M7 12v8m7-8v8m7-8v8',
  balance:'M14 4v19M8 23h12M5 7h18M5 7l-3 8h6zm18 0-3 8h6z',
  calcul:'M5 9h8M9 5v8m8 3h7m-7 5h7M5 17l7 7m0-7-7 7',
  symetrie:'M14 4v20M4 7l7 3v9H4zm20 0-7 3v9h7z',
  livre:'M14 8c-3-3-6-4-10-3v16c4-1 8 0 10 3 2-3 6-4 10-3V5c-4-1-7 0-10 3v16'
};
function pictoChapitre(id){
  return '<svg class="sd-chapter-icon" viewBox="0 0 28 28" aria-hidden="true"><path d="'
    +(TRACES_CHAPITRES[PICTOS_CHAPITRES[id]]||TRACES_CHAPITRES.livre)+'"/></svg>';
}
