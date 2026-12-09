function groupesVocabBox(d){
  var mois=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  function cle(g){
    if(typeof g[3]==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(g[3]))return g[3];
    var rang=mois.indexOf(g[0].split(' ')[0].toLocaleLowerCase('fr'));
    return '2026-'+String(rang+1).padStart(2,'0')+'-00';
  }
  return (d.vocab||[]).slice().sort(function(a,b){return cle(b).localeCompare(cle(a));});
}

function listeVocabLearning(groupes,sens){
  return groupes.map(function(g){
    return '<details class="panel memory"><summary>'+esc(g[0])+'</summary><p>'+esc(g[1])+'</p><ul>'
      +g[2].map(function(x){
        var en=esc(x[0]),fr=esc(x[1]);
        var audio=boutonVoixAnglaise(x[0]);
        return '<li><details><summary>'+(sens==='fr'?fr:'<span lang="en">'+en+'</span>')+'</summary><p>'
          +(sens==='fr'?'<span lang="en">'+en+'</span>':fr)+audio+'</p></details></li>';
      }).join('')+'</ul></details>';
  }).join('');
}
function boutonVoixAnglaise(texte){
  var valeur=esc(texte).replace(/"/g,'&quot;');
  return '<button type="button" class="sd-back" data-anglais-voix="'+valeur+'" hidden aria-label="Écouter : '+valeur+'">Écouter</button>';
}
function brancherVoixAnglaise(root){
  if(!VOIX)return;
  function voix(){
    return speechSynthesis.getVoices().find(function(v){return v.localService&&/^en(?:-|$)/i.test(v.lang);});
  }
  function actualiser(){
    var disponible=Boolean(voix());
    root.querySelectorAll('[data-anglais-voix]').forEach(function(b){b.hidden=!disponible;});
  }
  if(!root.dataset.voixAnglaise){
    root.dataset.voixAnglaise='1';
    suivreVoixLocales(root,actualiser);
    root.addEventListener('click',function(ev){
      var b=ev.target.closest('[data-anglais-voix]'), v=b&&voix();
      if(!v)return;
      stopVoix();
      var u=new SpeechSynthesisUtterance(b.dataset.anglaisVoix);
      u.voice=v;u.lang=v.lang;u.rate=reglagesVoix().debit;
      speechSynthesis.speak(u);
    });
  }else actualiser();
}
function vueVocabBoxLearning(meta,d){
  stopVoix();
  var p=lire(),f=p.fiches[meta.id]||(p.fiches[meta.id]={meilleur:0,fois:0});
  if(!f.vues){f.vues=1;ecrire(p);}
  var sens='en';
  function afficher(){
    APP.innerHTML='<main class="lb-main">'+enteteLearningB('retour',false,'Anglais · Vocabulaire')
      +'<h1>Ma Vocab Box</h1><p>Ouvre une liste, puis retourne les mots.</p>'
      +'<button type="button" class="secondary" id="vocabSens">'+(sens==='en'?'Anglais → Français':'Français → Anglais')+'</button>'
      +listeVocabLearning(groupesVocabBox(d),sens)
      +'<a class="primary lb-resume-link" href="#e-'+meta.id+'">Me tester sur mes mots</a>'
      +'<a href="#x2">Défi flash</a><a href="#dico-ANG">Dictionnaire</a>'
      +'<a href="#cours-complet-'+meta.id+'">Repères et ressources du cours</a></main>';
    APP.querySelector('[data-lb=retour]').onclick=function(){go(retourChapitre(meta));};
    document.getElementById('vocabSens').onclick=function(){
      sens=sens==='en'?'fr':'en';afficher();document.getElementById('vocabSens').focus();
    };
    brancherReglages();brancherVoixAnglaise(APP);
  }
  afficher();window.scrollTo(0,0);
}

function exempleCan(morceaux,traduction){
  return '<p lang="en">'+morceaux.map(function(x){return '<strong class="can-'+x[0]+'">'+esc(x[1])+'</strong>';}).join(' ')
    +'</p><p>'+esc(traduction)+'</p>';
}

function parcoursChristmas(d,box){
  var groupes=groupesVocabBox(box||{}).filter(function(g){return /^Décembre\b/i.test(g[0])||g[0].startsWith('Décembre');});
  var images=groupes.filter(function(g){return g[0].includes('picture')||g[0].includes('semaine');});
  var activites=groupes.filter(function(g){return !images.includes(g);});
  return {
    titre:'Anglais · Christmas',
    fiches:[
      {titre:'Christmas dans deux hémisphères',definitions:[
        ['Canada','Dans l’hémisphère Nord, décembre correspond à l’hiver météorologique. Dans certaines régions, on peut patiner ou jouer dans la neige.'],
        ['Australia','Dans l’hémisphère Sud, décembre correspond à l’été météorologique. Selon le lieu et la météo, on peut aller nager ou faire un barbecue.'],
        ['Les traditions varient','Une activité est un exemple possible, jamais une habitude de toutes les familles.']
      ],exemple:'In some parts of Canada, we can go skating. · Dans certaines régions du Canada, on peut faire du patin à glace.',
      complement:listeVocabLearning([['Activités du chapitre','Canada et Australie',d.lexique]].concat(activites),'en')},
      {titre:'Construire une phrase avec CAN',definitions:[
        ['Affirmation','Sujet + CAN + base verbale. CAN garde la même forme pour tous les sujets.'],
        ['Négation','Sujet + CAN’T + base verbale. CAN’T est la forme courte de cannot.'],
        ['Question','CAN + sujet + base verbale ? Pour répondre brièvement : Yes, I can. / No, I can’t.'],
        ['Base verbale','Le verbe sans to et sans -s : she can swim, même à la troisième personne.']
      ],exemple:'Dans les exemples, les trois couleurs gardent toujours le même rôle.',
      complement:panneauLearningB('example','Construire une phrase',
        '<p><span class="can-sujet">Sujet</span> <span class="can-modal">Modal CAN/CAN’T</span> <span class="can-verbe">Base verbale</span></p>'
        +exempleCan([['sujet','We'],['modal','can'],['verbe','go'],['suite','skating.']],'On peut faire du patin à glace.')
        +exempleCan([['sujet','We'],['modal','can’t'],['verbe','go'],['suite','swimming.']],'On ne peut pas aller nager.')
        +exempleCan([['modal','Can'],['sujet','you'],['verbe','decorate'],['suite','a tree?']],'Peux-tu décorer un sapin ?')
        +'<p>La base verbale peut être suivie d’un complément : <span lang="en">go skating</span>, <span lang="en">go swimming</span>, <span lang="en">decorate a tree</span>.</p><details><summary>À toi : transforme « She can swim. » en question</summary><p lang="en">Can she swim?</p><p>Le modal prend la première place. Le verbe swim garde sa forme.</p></details>')},
      {titre:'Décrire une image',definitions:[
        ['Situer','In the foreground : au premier plan. In the background : en arrière-plan. On the left / on the right : à gauche / à droite.'],
        ['Présenter','There is avec un élément au singulier ; there are avec plusieurs éléments.'],
        ['Décrire une action','Une action en cours dans l’image peut se décrire avec BE + verbe en -ing.']
      ],exemple:'Exemple inventé : In the foreground, there are two children. They are swimming. · Au premier plan, il y a deux enfants. Ils nagent.',
      complement:listeVocabLearning(images,'en')},
      {titre:'Comparer et répondre au devoir',definitions:[
        ['Australia / France','Le devoir de la Vocab Box compare l’Australie à la France. La fiche de révision compare aussi l’Australie au Canada.'],
        ['Restituer à l’oral ou à l’écrit','Sans regarder le modèle, dis ou écris une activité pour chaque pays. Relis et vérifie l’ordre des mots.'],
        ['Relier les idées','Because donne une raison. Whereas marque un contraste.'],
        ['Noms de pays','France, Australia et Canada s’emploient sans the. Certains noms en prennent un : the United Kingdom, the United States.']
      ],exemple:'Modèle pédagogique, à adapter à la consigne et au lieu.',
      complement:panneauLearningB('example','Réponse modèle · Australia / France','<p lang="en">In December, it is summer in Australia because Australia is in the Southern Hemisphere. In some places, we can swim, surf or have a barbecue. In France, it is winter. In some regions, we can skate, ski or build a snowman. We can’t build a snowman on a warm beach.</p>'
      +'<p>En décembre, c’est l’été en Australie car elle est dans l’hémisphère Sud. Par endroits, on peut nager, surfer ou faire un barbecue. En France, c’est l’hiver. Dans certaines régions, on peut patiner, skier ou faire un bonhomme de neige. On ne peut pas faire de bonhomme de neige sur une plage chaude.</p>')}
    ],
    rappels:[
      {sources:[2],question:'En décembre, quelle saison fait-il en Australie ?',choix:['L’hiver','L’été','Le printemps'],correct:[1],indice:['L’Australie est dans l’hémisphère Sud.'],explication:'Les saisons sont inversées entre les deux hémisphères.'},
      {sources:[0,3],question:'Comment dire « Elle peut nager » ?',choix:['She can swims.','She can to swim.','She can swim.'],correct:[2],indice:['Garde le verbe seul, sans to ni -s.'],explication:'Sujet + can + swim.'},
      {sources:[1,4],question:'Quelle phrase est interrogative ?',choix:['Can you skate?','You can skate.','You can’t skate.'],correct:[0],indice:['Dans une question, le modal vient avant le sujet.'],explication:'Can + you + skate?'},
      {sources:[5,6],question:'How do you say « Au premier plan, il y a deux enfants »?',choix:['In the background, there is two children.','In the foreground, there are two children.','On the right, there is two children.'],correct:[1],indice:['Foreground pour le premier plan. Two children est pluriel.'],explication:'In the foreground + there are + two children.'}
    ]
  };
}

function vueChristmasLearning(meta,d,partie){
  var route=location.hash, profil=QUI;
  charger('ang-vocabbox').catch(function(){return null;}).then(function(box){
    if(route!==location.hash||profil!==QUI)return;
    vueFichesLearning(meta,partie,parcoursChristmas(d,box),d);
  });
}
