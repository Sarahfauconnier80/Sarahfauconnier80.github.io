var IMAGES_LEARNING_B={
  lungs:'assets/learning-svt/voies-respiratoires.webp',
  alveoli:'assets/learning-svt/alveoles.webp'
};
function bLearning(label,action,classe){
  return '<button type="button" class="'+(classe||'primary')+'" data-lb="'+action+'">'+label+'</button>';
}
function panneauLearningB(classe,titre,contenu){
  return '<section class="panel '+classe+'"><h2>'+titre+'</h2>'+contenu+'</section>';
}
function imageLearningB(cle,classe,alt){
  return '<img class="'+classe+'" src="'+IMAGES_LEARNING_B[cle]+'" alt="'+esc(alt)+'">';
}
function enteteLearningB(retour,audio,titre){
  return '<header class="row between"><button type="button" class="icon" data-lb="'+retour+'" aria-label="Retour">‹</button>'
    +'<div class="grow"><small>'+esc(titre||'SVT · La respiration')+'</small></div>'+reglages()
    +(audio?'<button type="button" class="icon dis" data-glow-audio hidden aria-label="Écouter">🔊</button>':'')+'</header>';
}
function progressionLearningB(n,total){
  return '<div class="row"><div class="progress grow" role="progressbar" aria-label="Progression" aria-valuenow="'+n+'" aria-valuemax="'+total
    +'" aria-valuemin="0"><span style="width:'+100*n/total+'%"></span></div><small>'+n+'/'+total+'</small></div>';
}
function fluxLearningB(elements){
  return '<div class="flow">'+elements.map(function(x,i){return (i?'<span aria-hidden="true">↓</span>':'')+'<b>'+x+'</b>';}).join('')+'</div>';
}
function contenuFicheLearningB(index){
  if(index===0)return '<h1>Où va l’air quand tu respires ?</h1>'
    +imageLearningB('lungs','image','Poumons et arbre bronchique, de la trachée aux petites bronches')
    +panneauLearningB('essential','💡 À retenir',fluxLearningB(['Nez ou bouche','Trachée','Bronches','Bronchioles','Alvéoles']))
    +'<section class="panel definition"><div class="row">'+imageLearningB('alveoli','mini-image','Grappe alvéolaire entourée de capillaires')
    +'<div><h2>Alvéoles</h2><p>Lieu des échanges entre l’air et ton sang.</p></div></div></section>';
  if(index===1)return '<h1>Que se passe-t-il dans tes alvéoles ?</h1>'
    +imageLearningB('alveoli','image','Alvéoles entourées de capillaires sanguins')
    +panneauLearningB('essential','💡 À retenir','<div class="diagram"><div style="background:var(--blue)">Air dans tes alvéoles</div>'
      +'<div class="gas"><span aria-label="Dioxygène : de l’air vers le sang">O₂ ↓</span><span aria-label="Dioxyde de carbone : du sang vers l’air">↑ CO₂</span></div>'
      +'<div style="background:var(--coral)">Ton sang</div></div>')
    +panneauLearningB('warning','À ne pas confondre','<p>L’air et le sang restent séparés.</p>');
  return '<h1>Pourquoi respires-tu plus vite ?</h1>'
    +panneauLearningB('essential','💡 À retenir',fluxLearningB(['Poumons','Sang','Muscles : O₂']))
    +panneauLearningB('definition','Le trajet inverse',fluxLearningB(['Muscles : CO₂','Sang','Poumons']))
    +panneauLearningB('example','Quand tu cours…','<p>Tes muscles utilisent plus d’O₂ et rejettent plus de CO₂.</p>');
}
function ouvrirDialogueLearningB(contenu,actions){
  var modal=document.createElement('dialog');
  modal.className='lb-modal';
  modal.setAttribute('aria-labelledby','lb-modal-title');
  modal.innerHTML=contenu;
  APP.appendChild(modal);
  modal.addEventListener('close',function(){modal.remove();});
  modal.onclick=function(e){
    var b=e.target.closest('[data-lb]');
    if(b&&actions[b.dataset.lb])actions[b.dataset.lb](modal,b);
  };
  modal.showModal();
}
function miniatureFlashLearningB(f,suite){
  var choix=f.choix.map(function(o,i){return bLearning(esc(o),'answer'+i,'choice');}).join('');
  var actions={passer:function(modal){modal.close();suite();}};
  f.choix.forEach(function(_,i){
    actions['answer'+i]=function(modal,b){
      modal.querySelectorAll('.choice').forEach(function(o,j){
        o.disabled=true;
        if(f.correct.includes(j))o.classList.add('correct');
        else if(o===b)o.classList.add('wrong');
      });
      modal.querySelector('[role=status]').innerHTML='<div class="feedback '+(f.correct.includes(i)?'good':'bad')+'">'
        +(f.correct.includes(i)?'✓ Bonne réponse !':'× Pas tout à fait.')+' '+esc(f.explication)+'</div>';
      var bouton=modal.querySelector('[data-lb=passer]');
      bouton.textContent='Continuer';bouton.className='primary';bouton.focus();
    };
  });
  ouvrirDialogueLearningB('<div class="stack"><h2 id="lb-modal-title">⚡ Petit défi mémoire</h2><h1>'+esc(f.question)+'</h1>'
    +choix+'<div role="status"></div>'+bLearning('Passer','passer','quiet')+'</div>',actions);
}
function choisirBrouillonChapitre(id,autonome){
  return Object.values(brouillonsQuiz()).filter(function(b){
    /* autonome précisé : un test autonome ne reprend pas un entraînement, et inversement */
    return b.session.meta&&b.session.meta.id===id&&(autonome===undefined||Boolean(b.session.autonome)===autonome);
  }).sort(function(a,b){
    function part(x){return x.session.reponses.length/x.session.total;}
    return Number(b.session.mode==='reprise')-Number(a.session.mode==='reprise')||part(b)-part(a);
  })[0];
}
function choisirBrouillonRespiration(){return choisirBrouillonChapitre(PILOTE_LEARNING);}
function reprendreRespiration(){
  var b=choisirBrouillonRespiration();
  if(b)reprendreQuiz(b.session.id);
  else go('#q-'+PILOTE_LEARNING);
}
function ouvrirTestRespiration(){
  var reprendre=document.querySelector('#retour-test-lecon a');
  go(reprendre?reprendre.hash:'#q-'+PILOTE_LEARNING);
}
function pauseLearningB(S,cq){
  memoriserReponseLearning(S,cq);
  if(!sauvegarderQuiz(S)){
    var b=APP.querySelector('#pauseQuiz');
    if(b)b.textContent='Sauvegarde indisponible';
    return;
  }
  var eligible=S.mode!=='reprise'||S.racine.eligible&&!S.racine.piece;
  ouvrirDialogueLearningB('<div class="stack center"><div class="big" aria-hidden="true">Ⅱ</div><h1 id="lb-modal-title">À ton rythme !</h1>'
    +'<small>Ta progression est conservée.</small>'
    +(eligible?panneauLearningB('essential','🪙 Un jeton à gagner','<p>Termine ton test et corrige tes éventuelles erreurs.</p>'):'')
    +bLearning('Je continue','continuer')+bLearning('Je reprends plus tard','plus-tard','secondary')+'</div>',{
      continuer:function(modal){modal.close();},'plus-tard':function(modal){modal.close();go('#je-revise');}
    });
}
function cartesRepriseLearning(){
  var brouillons=Object.values(brouillonsQuiz());
  if(!brouillons.length)return '';
  function echeance(b){
    var meta=b.session.meta, k=meta&&quandInterro(meta.eval);
    return k?k.n:Infinity;
  }
  function part(b){return b.session.reponses.length/b.session.total;}
  brouillons.sort(function(a,b){
    var jours=echeance(a)-echeance(b);
    return jours||part(b)-part(a);
  });
  function carte(b){
    var s=b.session, reprise=s.mode==='reprise', faits=s.reponses.length;
    var restant=reprise?s.racine.erreurs.length-s.racine.corrigees.length:s.total-faits;
    var eligible=!reprise||s.racine.eligible&&!s.racine.piece;
    return '<div class="panel resume"><small>'+esc(s.meta?nomMat(s.meta.matiere):'Révision')+'</small><h2>'+esc(s.titre)+'</h2>'
      +progressionLearningB(faits,s.total)+'<p>'+(restant?'Encore '+restant+' '+(reprise?'correction':'question')+(restant>1?'s':''):'Test terminé')+'</p>'
      +(eligible?'<small>🪙 Un jeton à gagner</small>':'')+'<a class="primary lb-resume-link" href="#reprendre-quiz-'+esc(s.id)+'">Je continue →</a>'
      +'<button type="button" class="quiet" data-lb-abandon="'+esc(s.id)+'">Abandonner</button></div>';
  }
  return '<section class="lb-resume panel"><h2>Je reprends</h2>'+carte(brouillons[0])
    +(brouillons.length>1?'<details><summary>Autres reprises</summary>'+brouillons.slice(1).map(carte).join('')+'</details>':'')+'</section>';
}
function brancherAbandonRespiration(){
  APP.querySelectorAll('[data-lb-abandon]').forEach(function(b){
    b.onclick=function(){
      ouvrirDialogueLearningB('<div class="stack"><h1 id="lb-modal-title">Abandonner cette reprise ?</h1><p>Tes acquis et gains enregistrés restent disponibles.</p>'
        +bLearning('Garder ma reprise','garder')+bLearning('Abandonner','abandonner','secondary')+'</div>',{
          garder:function(modal){modal.close();},abandonner:function(modal){
            retirerBrouillonQuiz(b.dataset.lbAbandon);
            modal.close();router();
          }
        });
    };
  });
}
function vueLearningB(meta,d,etape){
  stopVoix();
  var l=d.learning, p=progressionLearning(lire()), index=Math.min(2,p.carteB||0);
  var actions={retour:function(){go(etape===0?retourChapitre(meta):'#f-'+meta.id);},
    revise:function(){go(routeLearning(1));},test:ouvrirTestRespiration,consolide:function(){go(routeLearning(4));}};
  var h=enteteLearningB('retour',etape===1), titre;
  if(etape===0){
    h+='<h1>La respiration</h1><p class="muted">Révision · Environ 12 min au total (indicatif)</p>'
      +bLearning('<span class="symbol" aria-hidden="true">📖</span><span class="grow"><strong>Je révise</strong><small>3 fiches visuelles</small></span>›','revise','action-card definition')
      +bLearning('<span class="symbol" aria-hidden="true">🎯</span><span class="grow"><strong>Je me teste</strong><small>'+d.qcm.length+' questions essentielles</small></span>›','test','action-card example')
      +bLearning('<span class="symbol" aria-hidden="true">🧠</span><span class="grow"><strong>Je consolide</strong><small>Mes notions à revoir</small></span>›','consolide','action-card method');
  }else if(etape===1){
    h+='<div class="row"><div class="bar" aria-hidden="true">'+[0,1,2].map(function(i){return '<span'+(i<=index?' class="active"':'')+'></span>';}).join('')
      +'</div><small>Fiche '+(index+1)+'/3</small></div>'+contenuFicheLearningB(index)
      +bLearning(index===2?'Je me teste →':'Fiche suivante →','next')
      +(index?bLearning('Fiche précédente','prev','quiet'):'')
      +'<details><summary>Cours détaillé</summary>'+l.notions.map(function(n){
        return '<p><strong>'+esc(n.titre)+'</strong><br>'+esc(n.texte)+'</p><p>'+esc(n.exemple)+'</p>';
      }).join('')+bLearning('Je m’entraîne','pratique','secondary')+'</details>';
    function ouvrirCarte(n){
      modifierLearning(function(etat){etat.carteB=n;});
      vueLearningB(meta,d,1);
    }
    actions.next=function(){
      if(index===2){ouvrirTestRespiration();return;}
      if(index===0&&!p.flashB){
        miniatureFlashLearningB(d.learning.entrainement[0],function(){
          modifierLearning(function(etat){etat.flashB=true;});
          ouvrirCarte(1);
        });
      }else ouvrirCarte(index+1);
    };
    actions.prev=function(){ouvrirCarte(index-1);};
    actions.pratique=function(){go(routeLearning(2));};
  }else if(etape===2){
    titre='Je m’entraîne';
    h+='<h1>'+titre+'</h1><section class="sd-learning" id="sdLearningEcran"><h2 class="sd-visually-hidden" tabindex="-1">'+titre+'</h2><div id="lbActivite"></div></section>';
  }else if(etape===3){
    h+='<h1>Défi Masterclass</h1><small>+50 étoiles · Facultatif</small><section class="sd-learning" id="lbMaster"></section>'
      +bLearning('Terminer','accueil');
    actions.accueil=function(){go('');};
  }else{
    h+='<h1>Je consolide</h1><section class="sd-learning panel memory" id="sdLearningEcran"><h2 tabindex="-1">Un rappel ciblé</h2>'
      +'<div id="lbActivite"></div></section>'+bLearning('Retour au chapitre','retour');
  }
  APP.innerHTML='<main class="lb-main">'+h+'</main>';
  window.scrollTo(0,0);
  brancherReglages();
  var main=APP.querySelector('.lb-main');
  main.querySelectorAll('[data-lb]').forEach(function(b){b.onclick=actions[b.dataset.lb];});
  if(etape===1)brancherAudioGlow(main,l.notions[index].texte);
  if(etape===2)afficherPratiqueLearning(main.querySelector('#lbActivite'),l,p.pratique||{index:0});
  if(etape===3)brancherMasterLearning(main.querySelector('#lbMaster'),l);
  if(etape===4)afficherConsolidationLearning(main.querySelector('#lbActivite'),l,p);
}

function afficherResultatLearningB(S,arret,n,gain,reste,reprise){
  var respiration=S.meta.id===PILOTE_LEARNING, geo=estPiloteGeo(S.meta.id), correctionGeo=geo&&S.mode==='reprise';
  var h=enteteLearningB('fiche',false,respiration?undefined:titreRevisionSemaine(S.meta))+'<section class="center stack lb-resultat sd-resultat-b">'
    +(gain.jeton?'<img class="lb-coin" src="assets/stardust-piece.svg" alt="" width="56" height="56">':'<div class="big" aria-hidden="true">⭐</div>')
    +'<h1>'+(correctionGeo?'Mes corrections':S.justes+'/'+n)+'</h1><h2 role="status">'+(gain.jeton?'+1 jeton !':esc(encouragementFlow(arret?'pause':S.justes?'bon':'essai')))+'</h2>'
    /* Les étoiles gagnées se voient tout de suite. Cachées dans « Détails du
       résultat », tout le système de récompense passait inaperçu. */
    +(gain.gagne?'<p class="lb-gain-etoiles"><strong>+'+gain.gagne+' étoile'+(gain.gagne>1?'s':'')+'</strong>'
       +(gain.bonusSerie?' · dont '+gain.bonusSerie+' de série':'')+'</p>':'')
    +'</section>'
    +annonceJetons(0,gain.regularite,false);
  if(reprise&&!gain.deja){
    h+=panneauLearningB('essential',S.racine.eligible?'Un jeton à gagner !':'Mes corrections','<p>'+esc(reste)+'.</p>')
      +bLearning('Je corrige mes erreurs','corriger')+bLearning('Plus tard','accueil','quiet');
  }else{
    var p=progressionLearning(lire());
    if(respiration&&p.test&&!p.masterReussi&&p.masterEssai!==p.test)h+=bLearning('Défi Masterclass · facultatif','master','secondary');
    h+=bLearning('Terminer','accueil');
  }
  if(gain.gagne||gain.neufs.length)h+='<details><summary>Détails du résultat</summary><p>+'+gain.gagne+' étoiles</p>'
    +gain.neufs.map(function(b){return '<p>'+b.em+' '+esc(b.nom)+'</p>';}).join('')+'</details>';
  if(S.aideConsultee)h+='<p>Test avec consultation de la leçon.</p>';
  if(S.autonome)h+='<details'+(S.correctionsAuBilan?' open':'')+'><summary>'+(S.d&&S.d.learning?'Corrections et reformulation':'La correction de mon test')+'</summary><div class="lb-reformulation">'+(S.correctionsAuBilan?bilanLearning(S).replace('<details>','<details open>'):bilanLearning(S))+'</div></details>';
  var experts=[];
  if(!geo&&!respiration&&!arret&&S.d&&S.mode!=='champion'&&S.mode!=='reprise'&&S.justes/n>=0.6){
    experts=questionsExpertes(S.d);
  }
  if(experts.length>=2)h+='<details><summary>Manche d’approfondissement</summary><p>'+experts.length+' questions. Points doublés.</p>'
    +bLearning('Je tente','experts','secondary')+'</details>';
  if(!correctionGeo)h+=bLearning('Revoir la fiche','fiche','secondary');
  if(!geo&&S.meta.id!=='ang-c4')h+=bLearning('Je consolide','consolide','quiet');
  if(geo&&!arret&&reprise&&!gain.deja)h+=bLearning('Me le rappeler demain','rappel-geo','quiet')+'<p class="geo-rappel-statut" role="status"></p>';
  APP.innerHTML='<main class="lb-main">'+h+'</main>';
  window.scrollTo(0,0);brancherReglages();
  var actions={fiche:function(){go('#f-'+S.meta.id);},accueil:function(){go(geo?(S.retour||retourChapitre(S.meta)):'#plan-jour');},'rappel-geo':function(){programmerRappelGeo();},master:function(){go(routeLearning(3));},consolide:function(){go(respiration?routeLearning(4):'#rappel-'+S.meta.id);},
    corriger:function(){SESSION=reprise;afficherQuestion();},
    experts:function(){
      lancer({titre:'Manche d’approfondissement',items:experts.map(function(q){
        return {fid:S.meta.id,d:S.d,qi:-1,meta:S.meta,q:q};
      }),mode:'champion',meta:S.meta,d:S.d,retour:S.retour});
    }};
  APP.querySelectorAll('[data-lb]').forEach(function(b){b.onclick=actions[b.dataset.lb];});
}
