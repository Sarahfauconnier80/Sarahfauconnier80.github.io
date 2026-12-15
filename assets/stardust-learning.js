function dateLearning(date){
  return new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long'}).format(new Date(date+'T12:00:00'));
}

function blocLearning(type,titre,contenu){
  return '<section class="sd-learning-bloc sd-learning-'+type+'"><h2>'+esc(titre)+'</h2>'+contenu+'</section>';
}

function schemaRespiration(){
  return '<figure class="sd-learning-schema"><svg viewBox="0 0 360 142" aria-hidden="true">'
    +'<path d="M56 31H18V54H56C70 105 145 116 165 61S80-10 56 31Z" fill="#e5eef9" stroke="#506582" stroke-width="2"/>'
    +'<path d="M191 20H294Q323 20 323 48V91Q323 120 294 120H191Z" fill="#fbe5df" stroke="#965959" stroke-width="2"/>'
    +'<path d="M113 53H236m-9-7 9 7-9 7M236 89H113m9-7-9 7 9 7" fill="none" stroke="#443951" stroke-width="2.5"/>'
    +'<g font-family="Lexend, sans-serif" font-size="12" fill="#2a2034" text-anchor="middle"><text x="106" y="34">Air alvéolaire</text><text x="268" y="34">Sang</text>'
    +'<text x="178" y="45">O₂</text><text x="178" y="82">CO₂</text></g></svg>'
    +'<figcaption>Dioxygène (O₂) : air → sang.<br>Dioxyde de carbone (CO₂) : sang → air.</figcaption></figure>';
}

var SCHEMAS_LEARNING={respiration:schemaRespiration};

function reformulationLearning(texte,modele){
  return '<p>'+esc(texte)+'</p><p>Dis-le à voix haute ou écris ici.</p>'
    +'<label><span class="sd-visually-hidden">Ma reformulation facultative</span><textarea rows="2" maxlength="400" autocomplete="off" spellcheck="false" placeholder="Mes mots"></textarea></label>'
    +'<p class="sd-learning-note">Ta réponse reste sur cet écran.</p>'
    +'<details><summary>Comparer avec un exemple</summary><p>'+esc(modele)+'</p></details>';
}

function carteLearning(notion){
  return '<div class="sd-learning-carte"><p data-carte-question>'+esc(notion.carte[0])+'</p>'
    +'<button type="button" class="sd-back" data-carte-voir aria-expanded="false">Révéler</button>'
    +'<p data-carte-reponse aria-live="polite"></p>'
    +(notion.type==='definition'?'<button type="button" class="sd-back" data-carte-inverser>Inverser</button>':'')+'</div>';
}

function exerciceLearning(exercice,index){
  var multiple=exercice.correct.length>1;
  return '<form class="sd-learning-exercice" data-entrainement="'+index+'"><fieldset><legend>'+esc(exercice.question)+'</legend>'
    +exercice.choix.map(function(o,i){
      return '<label><input type="'+(multiple?'checkbox':'radio')+'" name="choix" value="'+i+'"> '+esc(o)+'</label>';
    }).join('')+'</fieldset>'
    +'<div class="sd-learning-actions"><button type="submit" class="sd-back">Vérifier</button>'
    +'<button type="button" class="sd-back" data-indice>Indice</button>'
    +'<button type="button" class="sd-back" data-solution>Voir l’explication</button></div>'
    +'<p class="sd-learning-feedback" role="status"></p></form>';
}

function vueLearning(meta,d){
  var l=d.learning, suivi=etat(lire(),meta.id);
  var h='<main class="sd-learning">'+reglages()+'<a class="sd-back" href="#m-'+meta.matiere+'">← '+esc(nomMat(meta.matiere))+'</a>'
    +'<header><p>'+esc(d.sous)+'</p><h1>'+esc(d.titre)+'</h1></header>'
    +blocLearning('essentiel','L’essentiel','<p>'+esc(d.essentiel)+'</p>'
      +'<button type="button" class="sd-back" data-glow-audio hidden>Écouter</button>'
      +(suivi.code==='du'?'<p>À revoir aujourd’hui</p>':suivi.dans?'<p>À revoir le '+dateLearning(jour(suivi.dans))+'</p>':''))
    +'<p class="sd-learning-accroche">'+esc(l.accroche)+'</p>'
    +'<nav class="sd-learning-actions" aria-label="Dans cette fiche"><button type="button" class="sd-back" data-learning-jump="sdLearnCours">Comprendre</button>'
    +'<button type="button" class="sd-back" data-learning-jump="sdLearnPratique">S’entraîner</button>'
    +'<a class="sd-back sd-learning-test" href="#q-'+meta.id+'">Je me teste</a></nav>'
    +'<section id="sdLearnCours"><h2 tabindex="-1">Je comprends</h2>'+(SCHEMAS_LEARNING[l.schema]?SCHEMAS_LEARNING[l.schema]():'')
    +l.notions.map(function(n){
      return blocLearning(n.type,n.titre,'<p>'+esc(n.texte)+'</p>'
        +'<details class="sd-learning-exemple"><summary>'+esc(n.accroche)+'</summary><p>'+esc(n.exemple)+'</p></details>'
        +'<details class="sd-learning-memoire"><summary>Me rappeler</summary><p>'+esc(n.rappel)+'</p>'+carteLearning(n)+'</details>');
    }).join('')+'</section>'
    +'<section id="sdLearnPratique"><h2 tabindex="-1">Je m’entraîne</h2>'
    +blocLearning('repere','Avec mes mots',reformulationLearning(l.reformulation,l.modele))
    +l.entrainement.map(exerciceLearning).join('')+'</section></main>';
  APP.innerHTML=h;
  window.scrollTo(0,0);
  brancherReglages();
  brancherAudioGlow(APP,d.essentiel);
  APP.querySelectorAll('[data-learning-jump]').forEach(function(b){
    b.onclick=function(){
      var cible=document.querySelector('#'+b.dataset.learningJump+' > h2');
      cible.focus({preventScroll:true});
      cible.scrollIntoView();
    };
  });
  APP.querySelectorAll('.sd-learning-carte').forEach(function(carte,i){brancherCarteLearning(carte,l.notions[i].carte);});
  APP.querySelectorAll('[data-entrainement]').forEach(function(form,i){brancherExerciceLearning(form,l.entrainement[i]);});
}

function brancherCarteLearning(carte,faces){
  var sens=0, voir=carte.querySelector('[data-carte-voir]'), inverser=carte.querySelector('[data-carte-inverser]');
  var question=carte.querySelector('[data-carte-question]'), reponse=carte.querySelector('[data-carte-reponse]');
  function afficher(ouverte){
    voir.setAttribute('aria-expanded',String(ouverte));
    voir.textContent=ouverte?'Masquer':'Révéler';
    question.textContent=faces[sens];
    reponse.textContent=ouverte?faces[1-sens]:'';
  }
  voir.onclick=function(){afficher(voir.getAttribute('aria-expanded')!=='true');};
  if(inverser)inverser.onclick=function(){sens=1-sens;afficher(false);};
}

function brancherExerciceLearning(form,exercice){
  var statut=form.querySelector('[role=status]'), indice=form.querySelector('[data-indice]');
  var niveau=0, aide=false;
  form.onsubmit=function(e){
    e.preventDefault();
    var selections=Array.from(form.querySelectorAll('input:checked'),function(o){return Number(o.value);});
    if(!selections.length){statut.textContent='Choisis une réponse.';return;}
    var bon=selections.length===exercice.correct.length&&selections.every(function(i){return exercice.correct.includes(i);});
    if(bon){
      statut.textContent=(aide?'Réussi avec aide. ':'Réussi en autonomie. ')+exercice.explication;
    }else{
      statut.textContent='Réessaie. '+exercice.indice[0];
      aide=true;
      niveau=Math.max(niveau,1);
    }
  };
  indice.onclick=function(){
    aide=true;
    statut.textContent=exercice.indice[Math.min(niveau,exercice.indice.length-1)];
    niveau++;
  };
  form.querySelector('[data-solution]').onclick=function(){aide=true;statut.textContent=exercice.explication;};
}

function bilanLearning(S){
  var l=S.d.learning;
  function ligne(c){
    var q=c.q;
    var reponse=q.t==='assoc'?q.g.map(function(pa){return pa.join(' → ');}).join(' · '):q.t==='vf'?(q.r===0?'Vrai':'Faux'):q.t==='trou'?q.sel.map(function(s){return s.o[s.r];}).join(' · '):(q.t==='multi'?q.r.map(function(i){return q.o[i];}).join(' · '):(q.o?q.o[q.r]:''));
    return '<li><strong>'+esc(q.q)+'</strong><p>'+(c.bon?'Réponse juste. ':'À reprendre. ')+esc(q.e)+'</p>'
      +(!c.bon&&reponse?'<p>Réponse attendue : '+esc(reponse)+'</p>':'')+'</li>';
  }
  var corrections=S.correctionsLearning;
  var groupes='';
  if(S.meta&&estPiloteGeo(S.meta.id)){
    var erreurs=new Map();
    corrections.filter(function(c){return !c.bon;}).forEach(function(c){
      var notion=c.q.notionEvaluation||'Autres repères';
      if(!erreurs.has(notion))erreurs.set(notion,[]);
      erreurs.get(notion).push(c);
    });
    groupes=Array.from(erreurs,function(g){
      return '<h3>'+esc(g[0])+'</h3><ul>'+g[1].map(ligne).join('')+'</ul>';
    }).join('');
    corrections=corrections.filter(function(c){return c.bon;});
  }
  return blocLearning('methode','Correction de mon test',
    groupes+(corrections.length?'<details><summary>Voir les explications</summary><ol>'+corrections.map(ligne).join('')+'</ol></details>':''))
    +(l?blocLearning('repere','Avec mes mots (facultatif)',reformulationLearning(l.reformulation,l.modele)):'');
}

function memoriserReponseLearning(S,cq){
  S.brouillonLearning={
    pos:S.pos,
    choix:Array.from(cq.querySelectorAll('input[name=rep]:checked'),function(o){return o.value;}),
    menus:Array.from(cq.querySelectorAll('select[data-s]'),function(o){return o.value;}),
    mots:Array.from(cq.querySelectorAll('#zo button[data-src]'),function(b){return b.dataset.src;}),
    saisie:cq.querySelector('#sdRetryAnswer')?.value||''
  };
}
function restaurerReponseLearning(cq,brouillon){
  cq.querySelectorAll('input[name=rep]').forEach(function(o){o.checked=brouillon.choix.includes(o.value);});
  cq.querySelectorAll('select[data-s]').forEach(function(o,i){o.value=brouillon.menus[i]||'-1';});
  (brouillon.mots||[]).forEach(function(id){
    var mot=cq.querySelector('#zj button[data-j="'+id+'"]');
    if(mot)mot.click();
  });
  var saisie=cq.querySelector('#sdRetryAnswer');
  if(saisie)saisie.value=brouillon.saisie;
}
