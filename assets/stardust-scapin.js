var cleScapin=function(){return CLE()+':theatre';};
function lireScapin(){
  try{return JSON.parse(localStorage.getItem(cleScapin()))||{};}catch(e){return {};}
}
function sauverScapin(etat){
  try{localStorage.setItem(cleScapin(),JSON.stringify(etat));}catch(e){}
}
var SCAPIN_TITRE='Les Fourberies de Scapin : apprendre mon rôle';
var SCAPIN_EVALUATION='2026-12-14';
function dateEvaluationScapin(){
  return '<time datetime="'+SCAPIN_EVALUATION+'">Évaluation : lundi 14 décembre 2026</time>';
}
function passageDuJourScapin(date){
  if(date<'2026-12-07'||date>SCAPIN_EVALUATION)return null;
  return Math.min(Number(date.slice(-2))-7,6);
}
function programmeScapin(date){
  date=date||jour();
  var partie=passageDuJourScapin(date);
  if(partie===null)return '';
  if(date===SCAPIN_EVALUATION)return 'Une répétition avant l’évaluation';
  if(partie===6)return 'Répéter l’extrait entier';
  return 'Partie '+(partie+1)+' sur 6'+(partie?' · rappel des passages travaillés':' · découverte');
}
function partiesTravailleesScapin(p,scene){
  var passages=p.sdScapinPassages||[], ids=[0,1,2,3,4,5];
  return passages.includes(scene+':6')?ids:ids.filter(function(i){return passages.includes(scene+':'+i);});
}
function texteProgressionScapin(p,scene){
  return partiesTravailleesScapin(p,scene).length+'/6 parties travaillées';
}
function carteScapin(p,classe,avecProgramme){
  var e=lireScapin(), programme=avecProgramme?programmeScapin():'';
  return '<a href="#scapin" class="sd-scapin-carte '+classe+'"><span aria-hidden="true">🎭</span><span><strong>'
    +esc(SCAPIN_TITRE)+'</strong><small>'+dateEvaluationScapin()+' · '+texteProgressionScapin(p,e.scene||0)+'</small>'
    +(programme?'<small>'+esc(programme)+'</small>':'')+'</span></a>';
}
function partiesScapin(scene){
  return Array.from({length:6},function(_,i){
    var n=scene.repliques.length;
    return scene.repliques.slice(Math.floor(i*n/6),Math.floor((i+1)*n/6));
  });
}
function vueScapin(){
  stopVoix();
  APP.innerHTML='<p>Chargement de la scène…</p>';
  fetch('data/scapin-scenes.json?v=2').then(function(r){
    if(!r.ok)throw Error('Scènes indisponibles');
    return r.json();
  }).then(function(scenes){
    if(location.hash==='#scapin')rendreScapin(scenes,lireScapin());
  }).catch(function(){
    if(location.hash==='#scapin')APP.innerHTML='<p>Scènes indisponibles.</p><a href="#">Retour</a>';
  });
}
/* Les repères historiques étaient relatifs à une partie. Retrouver la réplique
   avant de recalculer la partie, sans toucher aux passages déjà récompensés. */
function ajusterRepereScapin(e,scene,partie,rappels){
  if(e.versionExtrait===2)return;
  var ancienneTaille=e.scene===1?22:29;
  var taille=scene.repliques.length;
  if(Number.isInteger(e.replique)){
    var entier=(e.mode||'lire')==='lire'||partie===6;
    if(!entier&&rappels){
      e.replique=Math.min(e.replique,Math.floor(taille/2)-1);
    }else{
      var debut=entier?0:Math.floor(partie*ancienneTaille/6);
      var absolu=Math.min(debut+e.replique,taille-1);
      if(entier)e.replique=absolu;
      else{
        var nouvellePartie=partiesScapin(scene).findIndex(function(part){
          return part.includes(scene.repliques[absolu]);
        });
        e.partie=nouvellePartie;
        e.replique=absolu-Math.floor(nouvellePartie*taille/6);
      }
    }
  }
  e.versionExtrait=2;
  sauverScapin(e);
}
function rendreScapin(scenes,e){
  stopVoix();
  var scene=scenes[e.scene]||scenes[0];
  var roles=Array.from(new Set(scene.repliques.map(function(r){return r.role;})));
  var date=jour(), cible=passageDuJourScapin(date);
  var p=lire(), sceneId=e.scene||0, travaillees=partiesTravailleesScapin(p,sceneId);
  var mode=e.mode||'lire', partie=Number.isInteger(e.partie)?e.partie:(cible===null?0:cible);
  ajusterRepereScapin(e,scene,partie,e.rappels);
  if(Number.isInteger(e.partie))partie=e.partie;
  var parties=partiesScapin(scene), texte=mode==='lire'||partie===6?scene.repliques:parties[partie];
  var programme=programmeScapin();
  var rappels=mode!=='lire'&&e.rappels&&travaillees.length;
  if(rappels)texte=travaillees.flatMap(function(i){return parties[i];});
  var h='<main class="sd-learning sd-scapin">'+reglages()+'<a class="sd-back" href="#plan-jour">← Plan du jour</a>'
    +'<header><p>Français · Molière</p><h1>'+esc(SCAPIN_TITRE)+'</h1><p>'+dateEvaluationScapin()+'</p>'
    +'<p id="sdScapinProgression" role="status">'+texteProgressionScapin(p,sceneId)+'</p></header>'
    +(programme?'<p>'+esc(programme)+' · 5 à 10 min</p>':'')
    +'<div class="sd-learning-actions"><label>Scène <select id="sdScapinScene">'+scenes.map(function(s,i){
      return '<option value="'+i+'"'+(s===scene?' selected':'')+'>'+s.titre+'</option>';
    }).join('')+'</select></label><label>Mon rôle <select id="sdScapinRole"><option value="">Choisir</option>'+roles.map(function(r){
      return '<option'+(r===e.role?' selected':'')+'>'+esc(r)+'</option>';
    }).join('')+'</select></label></div>'
    +'<nav class="sd-learning-actions" aria-label="Modes">'+[['lire','Lire'],['apprendre','Apprendre'],['reciter','Réciter']].map(function(m){
      return '<button class="sd-back" type="button" data-mode-scapin="'+m[0]+'" aria-pressed="'+(mode===m[0])+'">'+m[1]+'</button>';
    }).join('')+'</nav>';
  if(mode!=='lire'){
    h+='<label>Passage <select id="sdScapinPartie">'+parties.map(function(_,i){
      return '<option value="'+i+'"'+(partie===i?' selected':'')+'>Partie '+(i+1)+' / 6</option>';
    }).join('')+'<option value="6"'+(partie===6?' selected':'')+'>Extrait entier</option></select></label>';
    if(!e.role)h+='<p>Choisis ton rôle pour afficher tes répliques en couleur.</p>';
  }
  if(mode!=='lire'&&(cible!==null||travaillees.length)){
    h+='<div class="sd-learning-actions">'
      +(travaillees.length?'<button class="sd-back" type="button" id="sdScapinRappel">Revoir les passages travaillés</button>':'')
      +(cible!==null?'<button class="sd-back" type="button" data-partie-jour="'+cible+'">Passage du jour</button>':'')
      +'</div>';
  }
  if(rappels)h+='<p>Rappel des passages déjà travaillés</p>';
  h+='<ol class="sd-scapin-repliques">'+texte.map(function(r,i){
    var perso=r.role===e.role;
    var groupes=[];
    for(var k=0;k<r.phrases.length;k+=r.phrases.length-k===4?2:3){
      var n=r.phrases.length-k===4?2:3;
      groupes.push('<p>'+esc(r.phrases.slice(k,k+n).join(' '))+'</p>');
    }
    var texte=r.phrases.join(' ');
    return '<li id="scapin-replique-'+i+'"'+(perso?' class="sd-scapin-moi"':'')+'><strong>'+esc(r.role)+'</strong>'
      +(mode!=='lire'&&perso?((mode==='reciter'?
        '<details><summary>Indice</summary><p>'+esc(texte.split(/\s+/).slice(0,3).join(' '))+'…</p>':'')
        +'<details'+(mode==='apprendre'?' open':'')+'><summary>'+(mode==='apprendre'?'Masquer ou vérifier':'Révéler la réplique')+'</summary>'
        +(mode==='apprendre'?groupes.map(function(g,j){return '<details'+(j===0?' open':'')+'><summary>Bloc '+(j+1)+'</summary>'+g+'</details>';}).join(''):groupes.join(''))
        +'</details>'+(mode==='reciter'?'</details>':''))
        :groupes.join(''))
      +(perso&&mode!=='reciter'?'<button type="button" class="sd-back" data-glow-audio hidden>Écouter</button>':'')
      +'<button type="button" class="sd-back" data-repere="'+i+'" aria-pressed="'+(e.replique===i)+'">Mon repère</button></li>';
  }).join('')+'</ol>'
    +(mode!=='lire'&&!rappels?'<button type="button" class="sd-back sd-learning-test" id="sdScapinTermine">J’ai terminé ce passage</button><p id="sdScapinStatut" role="status"></p>':'')
    +(mode==='reciter'?'<label>Comment ça s’est passé ? <select id="sdScapinAuto"><option value="">Choisir</option>'
      +['Avec une aide','Presque seul','Sans aide'].map(function(o){return '<option'+(e.auto===o?' selected':'')+'>'+o+'</option>';}).join('')+'</select></label>':'')
    +(cible===6?'<details><summary>Préparer la mise en scène</summary><p>Choisissez vos places et répétez une transition. Essayez l’extrait entier, puis reprenez un passage délicat.</p></details>':'')
    +'<footer><a class="sd-back" href="https://gallica.bnf.fr/ark:/12148/btv1b8610792g">Édition ancienne · BnF</a></footer></main>';
  APP.innerHTML=h;
  brancherReglages();
  function changer(props){
    Object.assign(e,props,{replique:null});
    sauverScapin(e);rendreScapin(scenes,e);window.scrollTo(0,0);
  }
  APP.querySelector('#sdScapinScene').onchange=function(){changer({scene:Number(this.value),role:'',partie:cible===null?0:cible,rappels:false});};
  APP.querySelector('#sdScapinRole').onchange=function(){changer({role:this.value});};
  var part=APP.querySelector('#sdScapinPartie');
  if(part)part.onchange=function(){changer({partie:Number(this.value),rappels:false});};
  var rappel=APP.querySelector('#sdScapinRappel'), jourActuel=APP.querySelector('[data-partie-jour]');
  if(rappel)rappel.onclick=function(){changer({rappels:true});};
  if(jourActuel)jourActuel.onclick=function(){changer({partie:cible,rappels:false});};
  APP.querySelectorAll('[data-mode-scapin]').forEach(function(b){b.onclick=function(){changer({mode:b.dataset.modeScapin});};});
  APP.querySelectorAll('[data-repere]').forEach(function(b){
    b.onclick=function(){
      e.replique=Number(b.dataset.repere);sauverScapin(e);
      APP.querySelectorAll('[data-repere]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
    };
  });
  APP.querySelectorAll('.sd-scapin-repliques > li').forEach(function(li,i){brancherAudioGlow(li,texte[i].phrases.join(' '));});
  var auto=APP.querySelector('#sdScapinAuto');
  if(auto)auto.onchange=function(){e.auto=this.value;sauverScapin(e);};
  var fin=APP.querySelector('#sdScapinTermine');
  if(fin)fin.onclick=function(){
    var p=lire(), passages=p.sdScapinPassages||(p.sdScapinPassages=[]);
    var id=(e.scene||0)+':'+partie, statut=document.getElementById('sdScapinStatut');
    if(!e.role){statut.textContent='Choisis ton rôle.';return;}
    if(passages.includes(id)){statut.textContent='Passage déjà travaillé.';return;}
    passages.push(id);
    var jeton=crediterEtoiles(p,2);
    ecrire(p);
    var position=window.scrollY;
    rendreScapin(scenes,e);
    window.scrollTo(0,position);
    document.getElementById('sdScapinStatut').innerHTML='Bel effort ! +2 étoiles'+annonceJetons(0,jeton,false);
  };
  if(Number.isInteger(e.replique)){
    var repere=APP.querySelector('#scapin-replique-'+e.replique);
    if(repere)repere.scrollIntoView();
  }else window.scrollTo(0,0);
}

function exerciceSemaineBrainer(d){
  var q=d.qcm[0], maths=d.titre.startsWith('Fractions');
  return {question:q.q,choix:q.o,correct:[q.r],explication:q.e,
    indice:maths?['Cherche un diviseur commun.','Essaie 6 au numérateur et au dénominateur.']
      :['Repère le mot qui suit CAN.','Le verbe garde sa forme de base.']};
}
function blocSemaineBrainer(d){
  return '<section class="sd-learning sd-learning-bloc sd-learning-memoire" id="sdSemaine"><h2>Cartes de rappel</h2>'
    +d.lexique.map(function(p){return '<details><summary>'+esc(p[0])+'</summary><p>'+esc(p[1])+'</p></details>';}).join('')
    +'<details><summary>Un exercice guidé</summary><div id="sdSemaineExercice"></div></details></section>';
}
function brancherSemaineBrainer(d){
  var zone=APP.querySelector('#sdSemaineExercice'), etat={}, ex=exerciceSemaineBrainer(d);
  zone.innerHTML=activiteLearning(ex,etat,{aide:true});
  brancherActiviteLearning(zone,ex,etat,{aide:true,reponse:function(){},choix:function(){}});
}
