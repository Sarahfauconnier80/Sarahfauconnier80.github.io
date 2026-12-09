var ETAPES_LEARNING=['Je découvre','Je comprends','Je m’entraîne','Je me teste','Je consolide'];
var PILOTE_LEARNING='svt-respiration';
var DELAI_CONSOLIDATION=3;

function progressionLearning(p){
  return p.sdRespiration||(p.sdRespiration={});
}
function modifierLearning(action){
  var p=lire(), etat=progressionLearning(p);
  action(etat);
  ecrire(p);
}
function memoriserEtapeLearning(etape,terminer){
  modifierLearning(function(etat){
    etat.etapes=etat.etapes||{};
    etat.etapes[etape]=Math.max(etat.etapes[etape]||0,terminer?2:1);
  });
}
function routeLearning(etape){
  return '#learning-respiration-'+etape;
}
function navigationLearning(etape){
  var etapes=progressionLearning(lire()).etapes||{};
  return '<nav class="sd-learning-nav" aria-label="Étapes du chapitre"><p>Étape '+(etape+1)+' sur 5 · Environ 12 min au total</p><ol>'
    +ETAPES_LEARNING.map(function(t,i){
      var statut=etapes[i]===2?' · Terminée':etapes[i]===1?' · Consultée':'';
      return '<li><a href="'+routeLearning(i)+'"'+(etape===i?' aria-current="step"':'')+'>'+esc(t)
        +(statut?'<span class="sd-visually-hidden">'+statut+'</span>':'')+(etapes[i]===2?'<span aria-hidden="true"> ✓</span>':'')+'</a></li>';
    }).join('')+'</ol></nav>';
}

function anatomieRespiration(){
  return '<figure class="sd-learning-schema"><svg viewBox="0 0 300 150" aria-hidden="true">'
    +'<path d="M92 138C69 138 60 128 60 108Q66 48 124 54Q138 56 136 89L131 129Q116 142 92 138ZM208 138C231 138 240 128 240 108Q234 48 176 54Q162 56 164 89L169 129Q184 142 208 138Z" fill="#fbe5df" stroke="#965959" stroke-width="2"/>'
    +'<path d="M150 31V73l-45 19m45-19 45 19M105 92l-16 20m16-20 13 12m77-12 16 20m-16-20-13 12" fill="none" stroke="#506582" stroke-width="4" stroke-linecap="round"/>'
    +'<g fill="#e1eff0" stroke="#506582"><circle cx="87" cy="116" r="7"/><circle cx="119" cy="109" r="6"/><circle cx="213" cy="116" r="7"/><circle cx="181" cy="109" r="6"/></g>'
    +'<g font-family="Lexend,sans-serif" font-size="12" fill="#292336"><text x="109" y="19">Nez et bouche</text><text x="160" y="51">Trachée</text><text x="28" y="83">Bronche</text><text x="207" y="97">Bronchiole</text><text x="218" y="137">Alvéoles</text></g></svg>'
    +'<figcaption>Trajet simplifié : nez ou bouche → trachée → bronches → bronchioles → alvéoles.</figcaption></figure>';
}

function texteMarqueLearning(texte,mots){
  var html=esc(texte);
  mots.forEach(function(m){html=html.replace(new RegExp(m,'gi'),function(v){return '<mark>'+v+'</mark>';});});
  return html;
}

function vueParcoursLearning(meta,d,etape){
  stopVoix();
  memoriserEtapeLearning(etape,false);
  var l=d.learning, p=progressionLearning(lire());
  var h='<main class="sd-learning sd-learning-parcours">'+reglages()+'<a class="sd-back" href="#m-SVT">← SVT</a>'
    +'<header><p>SVT · Collège</p><h1>'+esc(d.titre)+'</h1></header>'+navigationLearning(etape)
    +'<section id="sdLearningEcran"><h2 tabindex="-1">'+ETAPES_LEARNING[etape]+'</h2><div id="sdLearningActivite"></div></section></main>';
  APP.innerHTML=h;
  window.scrollTo(0,0);
  brancherReglages();
  document.querySelector('#sdLearningEcran h2').focus({preventScroll:true});
  var zone=document.querySelector('#sdLearningActivite');
  if(etape===0){
    zone.innerHTML='<p class="sd-learning-accroche">'+esc(l.accroche)+'</p>'
      +'<div class="sd-learning-actions"><button type="button" class="sd-back" data-hypothese>Les muscles travaillent davantage</button>'
      +'<button type="button" class="sd-back" data-hypothese>L’air va directement dans les jambes</button></div>'
      +'<p id="sdHypotheseRetour" role="status"></p><section id="sdLearningEssentiel" class="sd-learning-bloc sd-learning-essentiel"'
      +(p.etapes&&p.etapes[0]===2?'':' hidden')+'><h3>L’essentiel</h3>'+schemaRespiration()+'<p>'+esc(d.essentiel)+'</p>'
      +'<button type="button" class="sd-back" data-glow-audio hidden>Écouter</button></section>';
    zone.querySelectorAll('[data-hypothese]').forEach(function(b,i){
      b.onclick=function(){
        zone.querySelector('#sdHypotheseRetour').textContent=i?'L’air reste dans les poumons. Le sang fait le trajet jusqu’aux muscles.':'Oui, leurs besoins augmentent.';
        zone.querySelector('#sdLearningEssentiel').hidden=false;
        memoriserEtapeLearning(0,true);
        signalerEtapeLearning(0);
      };
    });
    brancherAudioGlow(zone,d.essentiel);
  }else if(etape===1){
    afficherNotionLearning(zone,l,p.notion||0);
  }else if(etape===2){
    afficherPratiqueLearning(zone,l,p.pratique||{index:0});
  }else if(etape===3){
    zone.innerHTML='<p>'+d.qcm.length+' questions. Une correction après chaque réponse.</p>'
      +'<a class="sd-back sd-learning-test" href="#q-'+meta.id+'">Lancer le test</a>'
      +(Object.keys(brouillonsQuiz()).length?' <a class="sd-back" href="#reprendre">Reprendre un test</a>':'')+'<div id="sdMasterclass"></div>';
    brancherMasterLearning(zone.querySelector('#sdMasterclass'),l);
  }else{
    afficherConsolidationLearning(zone,l,p);
  }
}

function signalerEtapeLearning(etape){
  var ancienne=APP.querySelector('.sd-learning-nav');
  if(ancienne)ancienne.outerHTML=navigationLearning(etape);
}

function afficherNotionLearning(zone,l,index){
  stopVoix();
  var n=l.notions[index];
  zone.innerHTML='<p class="sd-learning-note">Notion '+(index+1)+' / '+l.notions.length+'</p>'
    +blocLearning(n.type,n.titre,'<p>'+texteMarqueLearning(n.texte,l.mots[index])+'</p>'
      +(index===0?anatomieRespiration():index===1?schemaRespiration():'<p><b>Poumons</b> → sang → <b>muscles</b><br>Muscles → sang → poumons</p>')
      +'<button type="button" class="sd-back" data-glow-audio hidden>Écouter</button>'
      +'<details class="sd-learning-exemple"><summary>'+esc(n.accroche)+'</summary><p>'+esc(n.exemple)+'</p></details>'
      +'<details class="sd-learning-memoire"><summary>Me rappeler</summary><p>'+esc(n.rappel)+'</p>'+carteLearning(n)+'</details>')
    +'<div class="sd-learning-actions">'+(index?'<button type="button" class="sd-back" data-notion="-1">Précédente</button>':'')
    +(index+1<l.notions.length?'<button type="button" class="sd-back" data-notion="1">Notion suivante</button>'
      :'<a class="sd-back sd-learning-test" href="'+routeLearning(2)+'">Je m’entraîne</a>')+'</div>'
    +'<details><summary>Cours détaillé</summary>'+l.notions.map(function(x){
      return '<h3>'+esc(x.titre)+'</h3><p>'+esc(x.texte)+'</p><p>'+esc(x.exemple)+'</p>';
    }).join('')+'</details>';
  brancherAudioGlow(zone,n.texte);
  brancherCarteLearning(zone.querySelector('.sd-learning-carte'),n.carte);
  modifierLearning(function(etat){
    etat.notion=index;
    var vues=etat.notionsVues||(etat.notionsVues=[]);
    if(!vues.includes(index))vues.push(index);
  });
  var suite=zone.querySelector('a.sd-learning-test');
  if(suite)suite.onclick=function(){
    if((progressionLearning(lire()).notionsVues||[]).length===l.notions.length)memoriserEtapeLearning(1,true);
  };
  zone.querySelectorAll('[data-notion]').forEach(function(b){b.onclick=function(){
    afficherNotionLearning(zone,l,index+Number(b.dataset.notion));
    document.querySelector('#sdLearningEcran h2').focus();
  };});
}

function activiteLearning(exercice,etat,options){
  var multiple=exercice.correct.length>1;
  return '<form class="sd-learning-exercice"><fieldset'+(etat.fini?' disabled':'')+'><legend>'+esc(exercice.question)+'</legend>'
    +exercice.choix.map(function(o,i){
      return '<label><input type="'+(multiple?'checkbox':'radio')+'" name="choix" value="'+i+'"'
        +((etat.choix||[]).includes(i)?' checked':'')+'> '+esc(o)+'</label>';
    }).join('')+'</fieldset>'
    +(multiple||options.confirmer?'<button type="submit" class="sd-back"'+(etat.fini?' disabled':'')+'>Valider</button>':'')
    +(options.aide?'<div class="sd-learning-actions"><button type="button" class="sd-back" data-bloque>Je bloque</button>'
      +(exercice.variante?'<button type="button" class="sd-back" data-variante>Autre formulation</button>':'')+'</div>':'')
    +'<p role="status">'+esc(etat.retour||'')+'</p></form>';
}

function brancherActiviteLearning(zone,exercice,etat,options){
  var form=zone.querySelector('form'), statut=form.querySelector('[role=status]');
  var multiple=exercice.correct.length>1;
  function verifier(){
    if(etat.fini)return;
    etat.choix=Array.from(form.querySelectorAll('input:checked'),function(o){return Number(o.value);});
    if(!etat.choix.length){statut.textContent='Choisis une réponse.';return;}
    var bon=etat.choix.length===exercice.correct.length&&etat.choix.every(function(i){return exercice.correct.includes(i);});
    etat.fini=bon||!options.aide;
    etat.retour=options.aide&&!bon?'Réessaie, ou passe à la suite.':exercice.explication;
    if(options.aide&&bon)etat.retour=(etat.aide?'Réussi avec aide. ':'Réussi en autonomie. ')+etat.retour;
    if(!bon&&options.aide)etat.aide=true;
    options.reponse(bon);
    if(options.actualiser!==false){
      statut.textContent=etat.retour;
      if(etat.fini){
        form.querySelector('fieldset').disabled=true;
        var valider=form.querySelector('[type=submit]');
        if(valider)valider.disabled=true;
      }
    }
  }
  form.onsubmit=function(e){e.preventDefault();verifier();};
  form.onchange=function(){
    if(!multiple&&!options.confirmer)verifier();
    else if(options.choix){
      etat.choix=Array.from(form.querySelectorAll('input:checked'),function(o){return Number(o.value);});
      options.choix();
    }
  };
  var aide=form.querySelector('[data-bloque]');
  if(aide)aide.onclick=function(){
    var i=etat.indice||0;
    var aides=['Méthode : repère le mot-clé et ce que la question te demande.'].concat(exercice.indice,exercice.explication);
    etat.retour=aides[Math.min(i,aides.length-1)];
    etat.indice=i+1;etat.aide=true;
    statut.textContent=etat.retour;
    options.choix();
  };
  var variante=form.querySelector('[data-variante]');
  if(variante)variante.onclick=options.variante;
}

function afficherPratiqueLearning(zone,l,etat){
  if(etat.index>=l.entrainement.length){
    zone.innerHTML=blocLearning('repere','Avec mes mots',reformulationLearning(l.reformulation,l.modele))
      +'<p>Vérifie que tu as nommé les alvéoles, le passage de l’O₂ dans le sang et le muscle.</p>'
      +'<button type="button" class="sd-back" data-recommencer>Recommencer les exercices</button>';
    zone.querySelector('[data-recommencer]').onclick=function(){
      var nouveau={index:0};
      modifierLearning(function(p){p.pratique=nouveau;});
      afficherPratiqueLearning(zone,l,nouveau);
    };
    return;
  }
  var original=l.entrainement[etat.index], ex=etat.variante?original.variante:original;
  zone.innerHTML='<p class="sd-learning-note">'+(l.entrainement.length-etat.index)+' exercices à parcourir</p>'
    +(etat.index===0?'<p>Repère le trajet de l’air sur le schéma.</p>'+anatomieRespiration():etat.index===1&&(etat.aide||etat.soutien)?schemaRespiration():'')
    +activiteLearning(ex,etat,{aide:true})
    +'<button type="button" class="sd-back" data-suite-apprentissage>Exercice suivant</button>';
  function sauver(){
    modifierLearning(function(p){p.pratique=etat;});
  }
  if(etat.index===0||etat.index===1&&etat.soutien)etat.aide=true;
  brancherActiviteLearning(zone,ex,etat,{aide:true,reponse:sauver,choix:sauver,variante:function(){
    etat.variante=true;etat.fini=false;etat.choix=[];etat.retour='';etat.indice=0;etat.aide=true;
    sauver();afficherPratiqueLearning(zone,l,etat);
  }});
  zone.querySelector('[data-suite-apprentissage]').onclick=function(){
    etat={index:etat.index+1,soutien:!etat.fini,essayes:(etat.essayes||0)+(etat.choix&&etat.choix.length?1:0)};
    sauver();
    if(etat.index===l.entrainement.length&&etat.essayes===l.entrainement.length){memoriserEtapeLearning(2,true);signalerEtapeLearning(2);}
    afficherPratiqueLearning(zone,l,etat);
    document.querySelector('#sdLearningEcran h2').focus();
  };
}

function noterTestRespiration(p,S){
  var etat=progressionLearning(p);
  etat.etapes=etat.etapes||{};etat.etapes[3]=2;
  etat.test=S.id;
  var notions=S.d.learning.notionsTest;
  var fragiles=Array.from(new Set(S.erreurs.map(function(it){return notions[it.qi];})));
  if(!etat.consolidation)etat.consolidation={date:jour(DELAI_CONSOLIDATION),fragiles:fragiles,index:0,erreurs:[]};
  else if(!etat.consolidation.terminee&&!etat.consolidation.questions){
    etat.consolidation.fragiles=Array.from(new Set(etat.consolidation.fragiles.concat(fragiles)));
  }
}

function brancherMasterLearning(zone,l){
  var p=progressionLearning(lire());
  if(!p.test||p.masterReussi)return;
  if(p.masterEssai===p.test){
    zone.innerHTML='<p>Masterclass : '+esc(l.master.explication)+'</p>';
    return;
  }
  zone.innerHTML='<details><summary>Défi Masterclass · +50 étoiles</summary><div></div></details>';
  var bloc=zone.querySelector('details > div'), etat={};
  bloc.innerHTML=activiteLearning(l.master,etat,{confirmer:true});
  brancherActiviteLearning(bloc,l.master,etat,{confirmer:true,reponse:function(bon){
    var cle=CLE();
    function attribuer(){
      if(cle!==CLE()||!bloc.isConnected)return;
      var profil=lire(), trace=progressionLearning(profil);
      if(trace.test!==p.test||trace.masterReussi||trace.masterEssai===p.test)return;
      trace.masterEssai=p.test;
      var gain=0;
      if(bon){trace.masterReussi=true;gain=crediterEtoiles(profil,50);}
      ecrire(profil);
      var statut=bloc.querySelector('[role=status]');
      statut.innerHTML=(bon?'<strong>+50 étoiles</strong> ':'')+esc(l.master.explication);
      if(gain)statut.insertAdjacentHTML('afterend',annonceJetons(0,gain,false));
    }
    if(navigator.locks)navigator.locks.request(cle+':partie',attribuer);
    else setTimeout(attribuer,0);
  }});
}

function afficherConsolidationLearning(zone,l,p){
  var c=p.consolidation;
  var corrections=Object.values(brouillonsQuiz()).some(function(b){
    return b.session.mode==='reprise'&&b.session.meta&&b.session.meta.id===PILOTE_LEARNING;
  });
  zone.innerHTML=corrections?'<p><a class="sd-back" href="#reprendre">Reprendre mes corrections</a></p>':'';

  if(!c){zone.insertAdjacentHTML('beforeend','<p>Termine le test pour programmer une consolidation.</p>');return;}
  if(c.terminee){
    zone.insertAdjacentHTML('beforeend','<p>'+(!c.erreurs.length?'Consolidation réussie.':'Consolidation terminée. Un rappel pourra apparaître dans le Défi flash.')+'</p>');
    return;
  }
  if(c.date>jour()){zone.insertAdjacentHTML('beforeend','<p>Consolidation prévue le '+dateLearning(c.date)+'.</p>');return;}
  if(!c.questions){
    c.questions=l.consolidation.map(function(ex,i){return {i:i,prioritaire:c.fragiles.includes(ex.notion)};})
      .sort(function(a,b){return Number(b.prioritaire)-Number(a.prioritaire);})
      .slice(0,c.fragiles.length>1?5:3).map(function(x){return x.i;});
    modifierLearning(function(etat){etat.consolidation=c;});
  }
  var ex=l.consolidation[c.questions[c.index]], essai=c.essai||(c.essai={});
  zone.insertAdjacentHTML('beforeend','<p class="sd-learning-note">'+(c.questions.length-c.index)+' questions restantes</p>'
    +activiteLearning(ex,essai,{})+'<button type="button" class="sd-back" data-consolider'+(essai.fini?'':' disabled')+'>Continuer</button>');
  var suite=zone.querySelector('[data-consolider]');
  brancherActiviteLearning(zone,ex,essai,{reponse:function(bon){
    if(!bon&&!c.erreurs.includes(ex.notion))c.erreurs.push(ex.notion);
    modifierLearning(function(etat){etat.consolidation=c;});
    suite.disabled=false;
  }});
  suite.onclick=function(){
    c.index++;delete c.essai;
    if(c.index>=c.questions.length)c.terminee=true;
    modifierLearning(function(etat){etat.consolidation=c;});
    if(c.terminee){memoriserEtapeLearning(4,true);signalerEtapeLearning(4);}
    afficherConsolidationLearning(zone,l,progressionLearning(lire()));
    document.querySelector('#sdLearningEcran h2').focus();
  };
}

function ajouterRappelRespiration(items,p,limite){
  var c=progressionLearning(p).consolidation;
  if(!c||!c.terminee||!c.erreurs.length||c.rappelFait)return Promise.resolve(items);
  var meta=MAN.fiches.find(function(f){return f.id===PILOTE_LEARNING;});
  if(!meta)return Promise.resolve(items);
  return charger(meta.id).then(function(d){
    var qi=d.learning.notionsTest.indexOf(c.erreurs[0]);
    if(qi<0)return items;
    return items.slice(0,limite).concat({fid:meta.id,qi:qi,d:d,meta:meta,rappelRespiration:true});
  }).catch(function(){return items;});
}
