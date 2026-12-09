function idQuiz(){
  return window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
}
function brouillonsQuiz(){
  try{
    var sauves=JSON.parse(localStorage.getItem(CLE()+':quiz'));
    return sauves&&typeof sauves==='object'&&!Array.isArray(sauves)?sauves:{};
  }catch(e){return {};}
}
function ecrireBrouillonsQuiz(brouillons){
  try{localStorage.setItem(CLE()+':quiz',JSON.stringify(brouillons));return true;}catch(e){return false;}
}
function sauvegarderQuiz(S,remplace){
  var questions=[], sources=[];
  function source(d){
    if(!d)return -1;
    if(!sources.includes(d))sources.push(d);
    return sources.indexOf(d);
  }
  function ref(item){
    if(!questions.includes(item)){
      questions.push(item);
      if(item.origine)ref(item.origine);
    }
    return questions.indexOf(item);
  }
  function refs(liste){return Array.from(liste,ref);}
  var brouillon=Object.assign({},S,{
    d:source(S.d),items:refs(S.items),erreurs:refs(S.erreurs),corrections:refs(S.corrections),
    reponses:Array.from(S.reponses),racine:Object.assign({},S.racine,{
      erreurs:refs(S.racine.erreurs),reprises:refs(S.racine.reprises),corrigees:refs(S.racine.corrigees)
    })
  });
  var items=questions.map(function(it){
    return Object.assign({},it,{d:source(it.d),origine:it.origine?questions.indexOf(it.origine):-1});
  });
  var brouillons=brouillonsQuiz();
  if(remplace)delete brouillons[remplace];
  brouillons[S.id]={session:brouillon,items:items,sources:sources};
  return ecrireBrouillonsQuiz(brouillons);
}
function retirerBrouillonQuiz(id){
  var brouillons=brouillonsQuiz();
  if(!Object.prototype.hasOwnProperty.call(brouillons,id))return;
  delete brouillons[id];
  ecrireBrouillonsQuiz(brouillons);
}
function restaurerQuiz(sauve){
  var S=sauve.session, sources=sauve.sources;
  function refs(ids){return ids.map(function(i){return sauve.items[i];});}
  sauve.items.forEach(function(it){
    it.d=sources[it.d];
    it.origine=it.origine<0?undefined:sauve.items[it.origine];
  });
  S.d=sources[S.d];
  S.items=refs(S.items);
  S.erreurs=refs(S.erreurs);
  S.corrections=refs(S.corrections);
  S.reponses=new Set(S.reponses);
  ['erreurs','reprises','corrigees'].forEach(function(k){S.racine[k]=new Set(refs(S.racine[k]));});
  return S;
}
function reprendreQuiz(id){
  var sauve=brouillonsQuiz()[id];
  if(!sauve)return vueReprendreQuiz();
  SESSION=restaurerQuiz(sauve);
  if(SESSION.reponses.has(SESSION.pos)&&!SESSION.brouillonLearning)SESSION.pos++;
  if(SESSION.pos>=SESSION.total)bilan();
  else afficherQuestion();
}
function vueReprendreQuiz(){
  stopVoix();
  var brouillons=brouillonsQuiz();
  APP.innerHTML='<main class="sd-learning"><a class="sd-back" href="#plan-jour">← Plan du jour</a><h1>Tests en pause</h1>'
    +Object.values(brouillons).map(function(b){
      var s=b.session;
      return '<p><a class="sd-back" href="#reprendre-quiz-'+esc(s.id)+'">'+esc(s.titre)
        +' · '+s.reponses.length+'/'+s.total+'</a></p>';
    }).join('')+(Object.keys(brouillons).length?'':'<p>Aucun test en pause.</p>')+'</main>';
  window.scrollTo(0,0);
}

function vueLeconQuiz(id){
  var brouillon=brouillonsQuiz()[id];
  if(!brouillon){go('#reprendre');return;}
  var s=brouillon.session;
  var item=brouillon.items[s.items[s.pos]];
  var meta=MAN.fiches.find(function(f){return item&&f.id===item.fid;});
  var route=location.hash, profil=QUI;
  APP.innerHTML='<p>Chargement de la leçon…</p>';
  var actions=document.createElement('nav');
  actions.id='retour-test-lecon';
  actions.className='wrap';
  actions.style.paddingBottom='0';
  actions.innerHTML='<a class="sd-back" href="#reprendre-quiz-'+esc(id)+'">Reprendre mon test</a> '
    +'<a class="sd-back" href="#">Accueil</a>';
  APP.before(actions);
  if(!meta){APP.innerHTML='<p>Leçon indisponible pour cette question.</p>';return;}
  charger(meta.id).then(function(d){
    if(location.hash!==route||QUI!==profil)return;
    if(meta.id==='ang-vocabbox')vueVocabBoxLearning(meta,d);
    else if(meta.id===PILOTE_LEARNING)vueLearningB(meta,d,1);
    else if(estLearningBChapitre(meta.id))vueRevisionSemaine(meta,d,'cours',true);
    else rendreFiche(meta,d,false);
  }).catch(function(){
    if(location.hash===route&&QUI===profil)APP.innerHTML='<p>Leçon indisponible.</p>';
  });
}
