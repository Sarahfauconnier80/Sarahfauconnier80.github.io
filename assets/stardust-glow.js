var ESPACES_GLOW=[
  {id:'mood',titre:'Mon Mood',action:'Je ressens',picto:'mood.webp'},
  {id:'cerveau',titre:'Mon cerveau',action:'Je me comprends',picto:'cerveau-glow.svg'},
  {id:'pepites',titre:'Mes pépites',action:'Je savoure',picto:'pepites.webp'},
  {id:'pouvoirs',titre:'Mes super-pouvoirs',action:'Je me découvre',picto:'pouvoirs.webp'},
  {id:'bulle',titre:'Ma bulle',action:'Je souffle',picto:'bulle.webp'},
  {id:'energie',titre:'Mon énergie',action:'Je me recharge',picto:'energie.webp'},
  {id:'victoires',titre:'Mes victoires',action:'Je suis fier de moi',picto:'victoires.webp'}
];
var ACCROCHES_GLOW=[
  'Ici, zéro note, zéro pression, 100 % toi.',
  'Même les tigres ont besoin de recharger leurs batteries.',
  'Aujourd’hui, on prend soin du boss : TOI.'
];
function imageGlow(espace){
  return '<img src="assets/stardust-art/'+espace.picto+'" width="160" height="160" alt="">';
}
function vueGlow(id){
  stopVoix();
  var espace=ESPACES_GLOW.find(function(e){return e.id===id;});
  if(!espace){
    APP.innerHTML='<main class="sd-glow"><a class="sd-back" href="#">← Accueil</a>'
      +'<header class="sd-glow-intro">'+imageGlow({picto:'cristal-glow.svg'})+'<h1>Ma bulle</h1>'
      +'<p class="sd-glow-signature">Ton cerveau, ton énergie, ton univers.</p>'
      +'<p>Pas besoin d’être parfait pour être incroyable. Découvre tes forces, apprivoise tes émotions et recharge tes batteries. Même les super-héros ont besoin d’une pause !</p>'
      +'<p class="sd-glow-line">'+auHasard(ACCROCHES_GLOW)+'</p></header>'
      +'<a class="sd-back" href="#jeux">Salle de jeux</a><div class="sd-glow-grid">'
      +ESPACES_GLOW.map(function(e){
        return '<a href="#glow-'+e.id+'">'+imageGlow(e)+'<span><strong>'+esc(e.titre)+'</strong><small>'+esc(e.action)+'</small></span></a>';
      }).join('')+'</div></main>';
    window.scrollTo(0,0);
    return;
  }
  if(espace.id==='bulle'){vueBulle(espace);return;}
  if(espace.id==='pepites'){vuePepites(espace);return;}
  if(espace.id==='energie'){vueEnergie(espace);return;}
  if(espace.id==='cerveau'){cadreActiviteGlow(espace,'<div id="sdCerveau"></div>');brancherDecouvertesGlow();return;}
  var contenu;
  if(espace.id==='mood'){
    contenu='<p>Comment tu te sens ?</p><div class="sd-glow-choices">'
      +['Plutôt bien','Mitigé','Difficile'].map(function(m,i){
        return '<button type="button" class="sd-back" aria-pressed="false" data-mood="'+i+'">'+m+'</button>';
      }).join('')+'</div><p class="sd-glow-status" role="status"></p><div class="sd-glow-choices" id="sdMoodSuite"></div>';
  }else if(espace.id==='pouvoirs'){
    contenu='<fieldset class="sd-glow-qualities"><legend>Quelles qualités te parlent ?</legend><div class="sd-glow-choices">'
      +['Curiosité','Patience','Créativité','Courage','Écoute','Entraide'].map(function(q){
        return '<label><input type="checkbox"> '+q+'</label>';
      }).join('')+'</div></fieldset>';
  }else{
    contenu='<p>Quel effort veux-tu retenir ?</p><div class="sd-glow-choices">'
      +['Recommencer','Participer','Demander de l’aide','Aider','Dire stop','Essayer','Faire seul'].map(function(q){
        return '<button type="button" class="sd-back" aria-pressed="false" data-victoire>'+q+'</button>';
      }).join('')+'</div><p class="sd-glow-status" role="status"></p>'
      +'<details><summary>Ma constellation</summary><div id="sdConstellation"></div></details>'
      +'<details><summary>Un petit geste gentil</summary><div id="sdGentillesse"></div></details>';
  }
  cadreActiviteGlow(espace,contenu);
  var statut=APP.querySelector('[role=status]');
  APP.querySelectorAll('[data-mood]').forEach(function(b){
    b.onclick=function(){
      APP.querySelectorAll('[data-mood]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
      var i=Number(b.dataset.mood);
      statut.textContent=['Prends ce moment pour toi.','Prends ton temps.','Tu peux faire une pause.'][i];
      APP.querySelector('#sdMoodSuite').innerHTML=i===2
        ?'<details><summary>En parler</summary><p>Tu peux en parler à un adulte de confiance.</p></details><a class="sd-back" href="#glow-bulle">Ma bulle</a>'
        :'<a class="sd-back" href="#glow-'+(i===0?'pepites">Mes pépites':'bulle">Ma bulle')+'</a>';
    };
  });
  APP.querySelectorAll('[data-victoire]').forEach(function(b){
    b.onclick=function(){
      APP.querySelectorAll('[data-victoire]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
      statut.textContent=encouragementFlow('pause');
    };
  });
  if(espace.id==='victoires')brancherVictoiresGlow();
}
function cadreActiviteGlow(espace,contenu){
  APP.innerHTML='<main class="sd-glow"><a class="sd-back" href="#glow">← Ma bulle</a>'
    +'<div class="sd-glow-activity">'+imageGlow(espace)+'<h1>'+esc(espace.titre)+'</h1>'+contenu+'</div></main>';
  window.scrollTo(0,0);
}

var DECOUVERTES_GLOW=[
  ['Attention','◉','Éloigne une distraction. Choisis une seule chose à regarder ou à écouter.'],
  ['Mémoire','✦','Ferme ta fiche. Essaie de retrouver une idée. Vérifie, puis réessaie un autre jour.'],
  ['Apprentissage','↗','Une erreur peut te montrer quoi revoir. Essaie une autre façon, puis vérifie.'],
  ['Sommeil','☾','Dormir aide la mémoire. Une routine calme peut préparer au sommeil.'],
  ['Stratégies','◇','Une tâche paraît longue ? Choisis un premier petit pas.'],
  ['Dialogue intérieur','♥','Parle-toi comme à un ami : « Je peux prendre mon temps et réessayer. »'],
  ['Émotions','♥','Les émotions peuvent changer au fil de la journée. Essaie de nommer ce que tu ressens, si tu en as envie.'],
  ['DYS et TDAH','◇','Les difficultés et les aides utiles varient d’une personne à l’autre. Essaie par exemple une consigne à la fois ou l’écoute d’un texte.'],
  ['Plasticité','↗','Le cerveau peut changer avec l’expérience et l’entraînement. Apprendre prend du temps et chacun avance à son rythme.']
];
var ESSAIS_CERVEAU={
  'Attention':'Choisis un objet. Repère trois détails avant de regarder ailleurs.',
  'Mémoire':'Lis ces mots : lune, clé, vélo. Détourne les yeux. Dis ceux dont tu te souviens, puis vérifie.',
  'Plasticité':'Essaie de réciter les mois de janvier à juin à l’envers. Refais un essai à ton rythme.'
};
function brancherDecouvertesGlow(){
  var bloc=APP.querySelector('#sdCerveau');
  bloc.innerHTML='<div class="sd-glow-choices">'+DECOUVERTES_GLOW.map(function(d,i){
    return '<button type="button" class="sd-back" data-decouverte="'+i+'" aria-pressed="false">'+d[0]+'</button>';
  }).join('')+'</div><div class="sd-glow-reveal"></div>';
  var boutons=bloc.querySelectorAll('[data-decouverte]');
  boutons.forEach(function(b){
    b.onclick=function(){
      stopVoix();
      boutons.forEach(function(x){x.setAttribute('aria-pressed',String(b===x));});
      var d=DECOUVERTES_GLOW[Number(b.dataset.decouverte)], panneau=bloc.querySelector('.sd-glow-reveal');
      panneau.innerHTML='<h3 tabindex="-1"><span aria-hidden="true">'+d[1]+'</span> '+d[0]+'</h3><p>'+d[2]+'</p>'+BOUTON_AUDIO_GLOW
        +(ESSAIS_CERVEAU[d[0]]?'<details><summary>J’essaie</summary><p>'+ESSAIS_CERVEAU[d[0]]+'</p></details>':'');
      brancherAudioGlow(panneau,d[2]);
      panneau.querySelector('h3').focus();
    };
  });
}

var GESTES_GLOW=['Remercie quelqu’un.','Propose ton aide si tu en as envie.','Dis à quelqu’un ce que tu apprécies chez lui.','Laisse quelqu’un choisir une activité.'];
function brancherVictoiresGlow(){
  var bloc=APP.querySelector('#sdConstellation'), gestes=APP.querySelector('#sdGentillesse');
  var cle=CLE()+':constellation', etoiles='';
  try{etoiles=localStorage.getItem(cle)||'';}catch(e){}
  bloc.innerHTML='<p>Allume les étoiles que tu veux.</p><div class="sd-glow-constellation">'
    +Array.from({length:7},function(_,i){
      return '<button type="button" aria-label="Étoile '+(i+1)+'" aria-pressed="'+etoiles.includes(String(i))+'">✦</button>';
    }).join('')+'</div><button type="button" class="sd-back" data-effacer>Effacer</button><p role="status"></p>';
  var boutons=Array.from(bloc.querySelectorAll('[aria-pressed]'));
  function memoriserGlow(){
    var choix=boutons.map(function(b,i){return b.getAttribute('aria-pressed')==='true'?String(i):'';}).join('');
    try{
      if(choix)localStorage.setItem(cle,choix);
      else localStorage.removeItem(cle);
      bloc.querySelector('[role=status]').textContent='';
    }catch(e){bloc.querySelector('[role=status]').textContent='Ce choix ne peut pas être gardé ici.';}
  }
  boutons.forEach(function(b){
    b.onclick=function(){b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));memoriserGlow();};
  });
  bloc.querySelector('[data-effacer]').onclick=function(){
    boutons.forEach(function(b){b.setAttribute('aria-pressed','false');});
    memoriserGlow();
  };
  gestes.innerHTML='<p aria-live="polite">'+GESTES_GLOW[0]+'</p><button class="sd-back" type="button">Autre idée</button>';
  var idee=0;
  gestes.querySelector('button').onclick=function(){
    idee=(idee+1)%GESTES_GLOW.length;
    gestes.querySelector('p').textContent=GESTES_GLOW[idee];
  };
}

var BOUTON_AUDIO_GLOW='<button type="button" class="sd-back" data-glow-audio hidden>🔊 Écouter</button>';
var PAUSES_ENERGIE=[
  ['Dance break','Bouge les épaules ou les mains au rythme de ton choix. Même assis.', 'M26 27l-12-8m12 8 15-12M32 43l-13 12m13-12 11 13'],
  ['En garde','Lève les poings sans serrer. Tends un bras puis l’autre, dans le vide. Même assis.', 'M26 27l-9-6-4-10m13 16 11-2 10-10M32 43l-8 13m8-13 10 13'],
  ['Réveil du tigre','Ouvre les bras, étire-toi doucement et relâche. Même assis.', 'M26 27L9 22m17 5 23-5M32 43l-9 13m9-13 10 13'],
  ['Chat élastique','Assis ou debout, incline-toi un peu sur le côté. Change de côté.', 'M26 27L15 17l3-10m8 20 16 4M32 43l-7 13m7-13 10 13'],
  ['Freeze dance','Fais trois petits gestes, puis reste immobile un instant. Même assis.', 'M26 27l-12 7m12-7 14 4M32 43l-10 12m10-12 12 11'],
  ['Recharge express','Tourne les épaules doucement. Ouvre puis ferme les mains. Même assis.', 'M26 27L15 31l-4-9m15 5 15 4 5-9M32 43l-8 13m8-13 8 13']
];
function vueEnergie(espace){
  cadreActiviteGlow(espace,'<div class="sd-bulle-choices">'+PAUSES_ENERGIE.map(function(p,i){
    return '<button type="button" class="sd-back" data-energie="'+i+'" aria-pressed="false">'+p[0]+'</button>';
  }).join('')+'</div><div class="sd-bulle-session"></div>');
  var panneau=APP.querySelector('.sd-bulle-session'), boutons=APP.querySelectorAll('[data-energie]');
  boutons.forEach(function(b){
    b.onclick=function(){
      boutons.forEach(function(x){x.setAttribute('aria-pressed',String(b===x));});
      var p=PAUSES_ENERGIE[Number(b.dataset.energie)];
      ouvrirMinuteurGlow(panneau,{titre:p[0],consigne:p[1],secondes:30},null,p[2]);
    };
  });
}

var PICTOS_PEPITES=[['sourire','☺','Un sourire'],['entraide','♥','Un geste gentil'],['idee','✦','Une découverte'],['pause','☁','Un moment calme']];

function vuePepites(espace,iso){
  iso=datePlanning(iso)&&iso<=jour()?iso:jour();
  var cle=CLE()+':pepites';
  var journal={};
  try{
    var memorise=JSON.parse(localStorage.getItem(cle));
    if(memorise&&typeof memorise==='object'&&!Array.isArray(memorise))journal=memorise;
  }catch(e){}
  var souvenir=journal[iso]||{};
  var dates=Object.keys(journal).filter(function(d){return datePlanning(d)&&d<=jour();}).sort().reverse();
  APP.innerHTML='<main class="sd-glow"><a class="sd-back" href="#glow">← Ma bulle</a>'
    +'<div class="sd-glow-activity">'+imageGlow(espace)+'<h1>Mes pépites</h1>'
    +'<p>Quel petit moment veux-tu garder ?</p>'
    +'<form class="sd-pepites-form" aria-describedby="sdPepitesConfidentialite">'
    +'<label>Date <input name="date" type="date" value="'+iso+'" max="'+jour()+'"></label>'
    +'<fieldset><legend>Un picto, si tu veux</legend><div class="sd-glow-choices">'
    +PICTOS_PEPITES.map(function(o){
      return '<label class="sd-pepite-choice"><input type="radio" name="picto" value="'+o[0]+'"'
        +(souvenir.picto===o[0]?' checked':'')+'><span aria-hidden="true">'+o[1]+'</span><span class="sd-visually-hidden">'+o[2]+'</span></label>';
    }).join('')
    +'</div></fieldset><label>Quelques mots (facultatif)<textarea name="note" maxlength="160" rows="2"></textarea></label>'
    +'<p id="sdPepitesConfidentialite">Tes notes restent ici. Quelqu’un qui ouvre ton profil peut les lire. Tu peux utiliser le micro de ton clavier s’il est disponible.</p>'
    +'<div class="sd-glow-choices"><button type="submit" class="sd-back">Enregistrer</button>'
    +(journal[iso]?'<button type="button" class="sd-back" id="sdGlowEffacer">Supprimer cette pépite</button>':'')
    +'</div><p class="sd-glow-status" role="status"></p></form>'
    +(dates.length?'<h2>Mes souvenirs</h2><ul class="sd-pepites-dates">'+dates.map(function(d){
      return '<li><button type="button" class="sd-back" data-pepite-date="'+d+'"'
        +(d===iso?' aria-current="date"':'')+'>'+dateCourtePlanning(d)+'</button></li>';
    }).join('')+'</ul>':'')
    +'</div></main>';
  var formulaire=APP.querySelector('form'), champs=formulaire.elements, statut=formulaire.querySelector('[role=status]');
  champs.note.value=typeof souvenir.note==='string'?souvenir.note:'';
  champs.date.onchange=function(){if(datePlanning(this.value))vuePepites(espace,this.value);};
  function enregistrer(message,copie){
    try{
      if(Object.keys(copie).length)localStorage.setItem(cle,JSON.stringify(copie));
      else localStorage.removeItem(cle);
      vuePepites(espace,iso);
      APP.querySelector('[role=status]').textContent=message;
    }catch(e){if(statut.isConnected)statut.textContent='Impossible d’enregistrer sur cet appareil.';}
  }
  formulaire.onsubmit=function(e){
    e.preventDefault();
    var note=champs.note.value.trim(), picto=champs.picto.value;
    if(!note&&!picto){statut.textContent='Choisis un picto ou écris quelques mots.';return;}
    var copie=Object.assign({},journal);
    copie[iso]={picto:picto,note:note};
    enregistrer('Pépite enregistrée.',copie);
  };
  var effacer=document.getElementById('sdGlowEffacer');
  if(effacer)effacer.onclick=function(){
    var copie=Object.assign({},journal);
    delete copie[iso];
    enregistrer('Pépite supprimée.',copie);
  };
  APP.querySelectorAll('[data-pepite-date]').forEach(function(b){
    b.onclick=function(){vuePepites(espace,b.dataset.pepiteDate);};
  });
}

var ACTIVITES_BULLE=[
  {titre:'Je respire',secondes:60,consigne:'Inspire puis expire doucement, à ton rythme.'},
  {titre:'Je relâche la pression',secondes:120,consigne:'Relâche les épaules, les mains et la mâchoire, une zone à la fois.'},
  {titre:'Mon voyage intérieur',secondes:180,consigne:'Imagine un endroit agréable. Pense à un détail qui te plaît.'},
  {titre:'Mon instant calme',secondes:120,consigne:'Écoute les sons autour de toi. Tu peux garder les yeux ouverts.'}
];
function vueBulle(espace){
  APP.innerHTML='<main class="sd-glow"><a class="sd-back" href="#glow">← Ma bulle</a>'
    +'<div class="sd-glow-activity"><div class="sd-orbe" aria-hidden="true"></div><h1>'+espace.titre+'</h1>'
    +'<div class="sd-bulle-choices">'+ACTIVITES_BULLE.map(function(a,i){
      return '<button type="button" class="sd-back" data-bulle="'+i+'">'+a.titre+' · '+a.secondes/60+' min</button>';
    }).join('')+'</div><div class="sd-bulle-session"></div></div></main>';
  window.scrollTo(0,0);
  APP.querySelectorAll('[data-bulle]').forEach(function(b){
    b.onclick=function(){ouvrirActiviteBulle(ACTIVITES_BULLE[Number(b.dataset.bulle)]);};
  });
}
function ouvrirActiviteBulle(activite){
  ouvrirMinuteurGlow(APP.querySelector('.sd-bulle-session'),activite,APP.querySelector('.sd-orbe'));
}
function ouvrirMinuteurGlow(panneau,activite,orbe,pose){
  if(typeof panneau.arreter==='function')panneau.arreter();
  stopVoix();
  panneau.innerHTML='<h2>'+activite.titre+'</h2>'
    +(pose?'<svg class="sd-glow-pose" aria-hidden="true" viewBox="0 0 64 64"><circle cx="27" cy="15" r="6"/><path d="M26 24l6 19 '+pose+'"/></svg>':'')
    +'<p>'+activite.consigne+'</p><p class="sd-bulle-chrono"></p><p class="sd-glow-status" role="status"></p><div class="sd-glow-choices">'
    +'<button type="button" class="sd-back" id="sdBulleStart">Démarrer'+(pose?' · 30 s':'')+'</button>'+BOUTON_AUDIO_GLOW+'</div>';
  var bouton=panneau.querySelector('#sdBulleStart'), chrono=panneau.querySelector('.sd-bulle-chrono');
  var statut=panneau.querySelector('[role=status]'), minuterie, fin;
  function afficher(secondes){
    chrono.textContent=Math.floor(secondes/60)+':'+String(secondes%60).padStart(2,'0');
  }
  panneau.arreter=function(){
    clearInterval(minuterie);
    if(panneau.isConnected)stopVoix();
    minuterie=null;
    if(orbe)orbe.classList.remove('en-cours');
    bouton.textContent=pose?'Démarrer · 30 s':'Démarrer';
  };
  afficher(activite.secondes);
  bouton.onclick=function(){
    if(minuterie){
      panneau.arreter();afficher(activite.secondes);statut.textContent='Pause terminée.';return;
    }
    fin=performance.now()+activite.secondes*1000;
    statut.textContent='';
    bouton.textContent='Arrêter';
    if(orbe)orbe.classList.add('en-cours');
    minuterie=setInterval(function(){
      if(!panneau.isConnected){panneau.arreter();return;}
      var reste=Math.max(0,Math.ceil((fin-performance.now())/1000));
      afficher(reste);
      if(!reste){panneau.arreter();statut.textContent=encouragementFlow('pause');}
    },250);
  };
  brancherAudioGlow(panneau,activite.consigne);
  bouton.focus();
}
