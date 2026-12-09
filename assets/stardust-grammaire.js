var GRAMMAIRE_5E=[
  {
    id:'be',titre:'BE',usage:'Âge, caractère, nationalité',
    courte:'Yes, she <mark>is</mark>. / No, she <mark>isn’t</mark>.',aide:'Pour une question avec BE, place am, is ou are avant le sujet.'
  },
  {
    id:'have',titre:'HAVE',usage:'Possession, traits physiques',
    courte:'Yes, she <mark>does</mark>. / No, she <mark>doesn’t</mark>.',aide:'Utilise HAVE pour ce qu’on a, comme des yeux bleus. Utilise BE pour un adjectif : She is tall.'
  },
  {
    id:'there',titre:'THERE IS / ARE',usage:'Ce qui se trouve dans un lieu',
    courte:'Yes, there <mark>are</mark>. / No, there <mark>aren’t</mark>.',aide:'Regarde le nom juste après. Au singulier ou pour un nom indénombrable comme water, choisis is. Au pluriel, choisis are.'
  },
  {
    id:'present',titre:'Présent simple',usage:'Habitudes et faits généraux',
    courte:'Yes, she <mark>does</mark>. / No, she <mark>doesn’t</mark>.',aide:'Après do, does, don’t ou doesn’t, garde la base du verbe : play, have, study.'
  }
];
var ATELIER_5E=[
  {image:'age',alt:'Un gâteau d’anniversaire avec deux bougies',formes:['I <mark>am</mark> 12 years old.','I <mark>am not</mark> 12 years old.','<mark>Am</mark> I 12 years old?'],
    question:'My sister ___ 13.',choix:['is','has'],indice:'L’âge se dit avec BE.',solution:'My sister is 13.',
    rappel:'Sans regarder, quelles sont les trois formes de BE ?',reponse:'am, is, are'},
  {image:'sac',alt:'Un sac à dos violet',formes:['She <mark>has</mark> a backpack.','She <mark>doesn’t have</mark> a backpack.','<mark>Does</mark> she <mark>have</mark> a backpack?'],
    question:'Does she ___ blue eyes?',choix:['have','has'],indice:'Après does, le verbe reprend sa forme de base.',solution:'Does she have blue eyes?',
    rappel:'Avec he, she ou it, quelle forme de HAVE emploies-tu dans une affirmation ?',reponse:'has'},
  {image:'chats',alt:'Deux chats assis, un roux et un gris',formes:['<mark>There are</mark> two cats.','<mark>There aren’t</mark> two cats.','<mark>Are there</mark> two cats?'],
    question:'There ___ some water.',choix:['is','are'],indice:'Water est indénombrable : tu ne comptes pas des unités.',solution:'There is some water.',
    rappel:'Un chat, puis deux chats. Dis les deux phrases.',reponse:'There is a cat. There are two cats.'},
  {image:'tennis',alt:'Une raquette et une balle de tennis',formes:['She <mark>plays</mark> tennis.','She <mark>doesn’t play</mark> tennis.','<mark>Does</mark> she <mark>play</mark> tennis?'],
    question:'She ___ English every Tuesday.',choix:['studies','studys'],indice:'Après une consonne, le y final devient ies.',solution:'She studies English every Tuesday.',
    rappel:'Transforme « He watches TV » en question.',reponse:'Does he watch TV?'}
];
var SCHEMAS_5E=[
  [['Sujet','BE','Âge'],['Sujet','BE + not','Âge'],['BE','Sujet','Âge']],
  [['Sujet','have / has','Objet'],['Sujet','do / does + not','have + objet'],['Do / Does','Sujet','have + objet']],
  [['There','is / are','Nom'],['There','isn’t / aren’t','Nom'],['Is / Are','there','Nom']],
  [['Sujet','Verbe','Complément'],['Sujet','do / does + not','Verbe de base'],['Do / Does','Sujet','Verbe de base']]
];
function schemaGrammaire(notion,forme){
  return '<p lang="en">'+ATELIER_5E[notion].formes[forme]+'</p><ol aria-label="Ordre des éléments">'
    +SCHEMAS_5E[notion][forme].map(function(label){return '<li>'+label+'</li>';}).join('')+'</ol>';
}
function photoGrammaire(a){
  return '<img class="sd-grammar-photo" src="assets/learning-anglais/'+a.image+'.webp" width="160" height="160" alt="'+esc(a.alt)+'">';
}
function grammairePremium(d){
  return '<section class="sd-grammar sd-grammar-map" aria-labelledby="sdGrammarMap"><h2 id="sdGrammarMap">Ce que je dois retenir</h2>'
    +(etat(lire(),'ang-c4').code==='du'?'<p class="sd-grammar-relance">À revoir aujourd’hui</p>':'')
    +'<div class="sd-grammar-tree sd-grammar-study-tree"><span class="sd-grammar-root">Choisis une notion</span>'
    +GRAMMAIRE_5E.map(function(b,i){
      return '<button type="button" class="sd-grammar-branch sd-grammar-'+b.id+'" data-grammaire="'+i+'" aria-controls="sd-grammar-'+b.id+'">'
        +photoGrammaire(ATELIER_5E[i])+'<strong>'+b.titre+'</strong><span lang="en">'+ATELIER_5E[i].formes[0]+'</span></button>';
    }).join('')+'</div><div class="sd-grammar-test-entry"><button type="button" class="sd-back" id="testBas">Je me teste</button></div></section>'
    +'<section class="sd-grammar sd-grammar-rules"><h2>Je comprends</h2>'
    +GRAMMAIRE_5E.map(function(b,i){
      var a=ATELIER_5E[i];
      return '<details class="sd-grammar-'+b.id+'" id="sd-grammar-'+b.id+'"><summary>'+b.titre+'</summary>'
        +'<p>'+b.aide+'</p><ul class="sd-grammar-lecon">'+d.cours[i].items.map(function(it){
          return '<li>'+it.replace(/<b>/g,'<mark>').replace(/<\/b>/g,'</mark>')+'</li>';
        }).join('')+'</ul>'
        +'<p class="sd-grammar-reponse"><strong>Réponse courte</strong> <span lang="en">'+b.courte+'</span></p>'
        +'<button type="button" class="sd-back" data-glow-audio hidden>🔊 Écouter</button>'
        +'<div class="sd-grammar-atelier"><h3>Je manipule</h3><div class="sd-grammar-answers">'
        +['Affirmation','Négation','Question'].map(function(forme,n){
          return '<button type="button" class="sd-back" data-forme="'+n+'" aria-pressed="'+(n===0)+'">'+forme+'</button>';
        }).join('')+'</div><div class="sd-grammar-schema" aria-live="polite">'+schemaGrammaire(i,0)+'</div>'
        +'<p lang="en">'+a.question+'</p><div class="sd-grammar-answers">'+a.choix.map(function(o,n){
          return '<button type="button" class="sd-back" data-grammar-answer="'+n+'" lang="en">'+o+'</button>';
        }).join('')+'</div><p class="sd-grammar-feedback" role="status"></p><details><summary>Je bloque</summary><p>'+a.indice+'</p></details></div>'
        +'<section class="sd-grammar-rappel"><h3>Je retiens</h3><p>'+a.rappel+'</p><details><summary>Vérifier</summary><p lang="en">'+a.reponse+'</p></details></section></details>';
    }).join('')
    +'<details><summary>Pièges et mots de liaison</summary>'
    +'<ul><li>Âge : <span lang="en">I <mark>am</mark> 12.</span></li>'
    +'<li>Après <span lang="en">does</span> : <span lang="en">Does she <mark>like</mark> pizza?</span></li>'
    +'<li><span lang="en"><mark>and</mark></span> ajoute · <span lang="en"><mark>but</mark></span> oppose · <span lang="en"><mark>because</mark></span> donne la raison.</li></ul>'
    +'<p lang="en">I like football, <mark>but</mark> I prefer tennis.</p></details></section>';
}
function brancherGrammairePremium(){
  APP.querySelectorAll('[data-grammaire]').forEach(function(b){
    b.onclick=function(){
      var cle=GRAMMAIRE_5E[Number(b.dataset.grammaire)].id;
      var cible=document.getElementById('sd-grammar-'+cle);
      cible.open=true;
      cible.querySelector('summary').focus();
      cible.scrollIntoView({block:'start'});
    };
  });
  GRAMMAIRE_5E.forEach(function(b,i){
    var bloc=document.getElementById('sd-grammar-'+b.id), a=ATELIER_5E[i];
    brancherAudioGlow(bloc,b.usage+'. '+b.aide);
    bloc.addEventListener('toggle',function(){if(!bloc.open&&bloc.querySelector('[data-actif="1"]'))stopVoix();});
    var formes=bloc.querySelectorAll('[data-forme]');
    formes.forEach(function(bouton){
      bouton.onclick=function(){
        formes.forEach(function(x){x.setAttribute('aria-pressed',String(x===bouton));});
        bloc.querySelector('.sd-grammar-schema').innerHTML=schemaGrammaire(i,Number(bouton.dataset.forme));
      };
    });
    bloc.querySelectorAll('[data-grammar-answer]').forEach(function(bouton){
      bouton.onclick=function(){
        var bon=bouton.dataset.grammarAnswer==='0';
        bloc.querySelector('.sd-grammar-feedback').innerHTML=bon
          ?esc(encouragementFlow('bon'))+' <span lang="en">'+a.solution+'</span>'
          :esc(a.indice);
      };
    });
  });
}
function imageChapitreAnglais(id){
  if(!['ang-vocabbox','ang-c1','ang-c2','ang-c3','ang-c4'].includes(id))return pictoChapitre(id);
  return '<img class="sd-learning-art" src="assets/learning-anglais/'+id+'.svg" width="100" height="84" alt="">';
}

function aideQuizGrammaire(index){
  var indices=[0,1,0,0,0,1,0,1,1,2,2,2,2,3,3,3,3,3,3,3];
  var notions=[
    'Pour l’âge ou un adjectif, pense aux formes am, is et are.',
    'Pour dire ce qu’on possède, regarde le sujet. Après do ou does, garde la forme de base.',
    'Regarde le nom juste après : une chose ou un nom indénombrable, ou plusieurs choses ?',
    'Repère le sujet et l’auxiliaire. Après do ou does, utilise la forme de base.'
  ];
  return Number.isInteger(indices[index])?'<details class="sd-quiz-aide"><summary>Je bloque</summary><p>'+notions[indices[index]]+'</p></details>':'';
}
