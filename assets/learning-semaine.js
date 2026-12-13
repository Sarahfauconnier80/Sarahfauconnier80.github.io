var CHAPITRES_SEMAINE=['math-fractions','math-c3','math-symetrie','fr-theatre','ang-christmas'];
function estRevisionSemaine(id){return CHAPITRES_SEMAINE.includes(id);}
function titreRevisionSemaine(meta){return nomMat(meta.matiere)+(estRevisionSemaine(meta.id)?' · 5e':'');}

function ideesRevisionSemaine(id){
  return {
    'math-fractions':['Même nombre de parts égales : compare les parts prises.','Simplifier : même division en haut et en bas.'],
    'math-c3':['Un nombre premier possède exactement deux diviseurs positifs.','1 n’est pas premier ; 2 est le seul nombre premier pair.'],
    'math-symetrie':['O est le milieu du segment qui relie un point et son image.','Pense à un demi-tour autour de O.'],
    'ang-christmas':['Canada : décembre en hiver. Australia : décembre en été.','CAN + base verbale : We can swim. We can’t swim. Can you swim?']
  }[id];
}
function estLearningBChapitre(id){
  return id!==PILOTE_LEARNING&&id!=='ang-c4'&&MAN.fiches.some(function(f){return f.id===id;});
}
/* Une consigne de devoir n'est pas une leçon. « Pour vendredi, finir l'exercice 1
   p. 51 » n'apprend rien : si on la met dans « À retenir », l'enfant ouvre sa
   révision et ne trouve aucun cours. On la reconnaît et on l'écarte. */
function estConsigneDevoir(t){
  return /^\s*(pour\s+(le\s+)?(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|demain)|devoir|travail\s+à\s+faire|à\s+faire\s+pour)\b/i.test(t)
      || /(exercice|ex\.)\s*\d|p\.\s*\d|page\s*\d|manuel|workbook|cahier/i.test(t);
}
function lignesCourtes(liste,combien){
  var out=[];
  (liste||[]).forEach(function(x){
    if(out.length>=combien)return;
    var t=txt(String(x)).replace(/\s+/g,' ').trim();
    if(!t||t.length<12||estConsigneDevoir(t))return;
    if(t.length>150)t=t.slice(0,147).replace(/\s+\S*$/,'')+'…';
    out.push(t);
  });
  return out;
}
/* Ce que l'enfant doit retenir, pris dans la fiche elle-même, dans cet ordre :
   les repères rédigés à la main, puis les repères du chapitre, puis les mémos,
   puis les phrases du cours. L'essentiel ne sert qu'en dernier recours, et
   jamais quand c'est une consigne de devoir. Aucune fiche ne peut plus s'ouvrir
   sur une page vide. */
/* Le bloc « Travail à faire pour jeudi » du cahier de texte n'est pas une
   leçon. Il reste affiché, mais toujours en dernier : l'enfant ouvre sa fiche
   sur ce qu'il doit comprendre, pas sur la liste des exercices à finir.
   On garde l'indice d'origine, parce que les repères et les mémos épinglés
   pointent dessus. */
function ordreCours(cours){
  var lecon=[],devoirs=[];
  (cours||[]).forEach(function(pa,i){
    (estConsigneDevoir(txt(String(pa&&pa.titre||'')))?devoirs:lecon).push({pa:pa,i:i});
  });
  return lecon.concat(devoirs);
}
function resumeSourceLearning(meta,d){
  var choisi=ideesRevisionSemaine(meta.id);
  if(choisi)return choisi;

  var reperes=[];
  (d.reperes||[]).forEach(function(r){
    if(!Array.isArray(r))return;
    var titre=txt(String(r[0]||'')).trim();
    var v=r[1];
    if(Array.isArray(v)){
      var paires=v.filter(function(x){return Array.isArray(x)&&x[0]&&x[1];})
                  .slice(0,3)
                  .map(function(x){return txt(String(x[0]))+' : '+txt(String(x[1]));});
      if(paires.length)reperes.push((titre?titre+' · ':'')+paires.join(' · '));
    } else if(typeof v==='string'&&v.trim()){
      reperes.push((titre?titre+' : ':'')+txt(v));
    }
  });
  var idees=lignesCourtes(reperes,2);

  if(idees.length<2){
    idees=idees.concat(lignesCourtes((d.memos||[]).map(function(m){
      return Array.isArray(m)?(txt(String(m[0]))+' : '+txt(String(m[1]||'')).replace(/<br>/g,' ')):String(m);
    }),2-idees.length));
  }
  if(idees.length<2){
    var duCours=[];
    (d.cours||[]).forEach(function(c){
      /* une partie « Travail à faire pour jeudi » est une liste de devoirs,
         pas une leçon : on ne pioche jamais dedans. */
      if(c&&estConsigneDevoir(txt(String(c.titre||''))))return;
      (c&&c.items||[]).forEach(function(i){duCours.push(i);});
    });
    idees=idees.concat(lignesCourtes(duCours,2-idees.length));
  }
  if(!idees.length){
    var essentiel=typeof d.essentiel==='string'?txt(d.essentiel).trim():'';
    if(essentiel&&!estConsigneDevoir(essentiel))
      idees=(essentiel.match(/[^.!?]+[.!?]?/g)||[essentiel]).slice(0,2).map(function(x){return x.trim();});
  }
  if(!idees.length)idees=(d.cours||[]).slice(0,2).map(function(c){return c.titre;}).filter(Boolean);
  return idees;
}
function cartesSourceLearning(d){
  var lexique=(d.lexique||[]).filter(function(x){return typeof x[0]==='string'&&typeof x[1]==='string';});
  if(lexique.length)return lexique.slice(0,6);
  return (d.cours||[]).filter(function(c){return c.items&&c.items.length;}).slice(0,5).map(function(c){return [c.titre,c.items[0]];});
}
function schemaSemaine(id){
  if(id==='math-fractions')return '<figure class="lb-schema-semaine"><svg width="288" height="70" viewBox="0 0 288 70" aria-hidden="true">'
    +'<path fill="#dceaf8" d="M56 3h168v24H56zm0 38h168v24H56z"/><path fill="#7052a0" d="M56 3h126v24H56zm0 38h126v24H56z"/>'
    +'<path stroke="#342950" fill="none" d="M56 3h168v24H56zM56 41h168v24H56zM98 3v24m42-24v24m42-24v24M77 41v24m21-24v24m21-24v24m21-24v24m21-24v24m21-24v24m21-24v24"/>'
    +'<g fill="#342950" font-size="15"><text x="4" y="20">3/4</text><text x="4" y="59">6/8</text></g></svg>'
    +'<figcaption>Deux barres de même longueur : 3 parts sur 4 et 6 parts sur 8 représentent la même quantité.</figcaption></figure>';
  if(id==='math-symetrie')return '<figure class="lb-schema-semaine"><svg width="288" height="69" viewBox="0 0 288 69" aria-hidden="true">'
    +'<path stroke="#7052a0" stroke-width="2" d="M46 51 242 17"/><g fill="#342950"><circle cx="46" cy="51" r="4"/><circle cx="144" cy="34" r="4"/><circle cx="242" cy="17" r="4"/>'
    +'<text x="33" y="36">A</text><text x="149" y="48">O</text><text x="249" y="22">A′</text></g></svg>'
    +'<figcaption>Les points A, O et A′ sont alignés et AO = OA′. O est leur milieu.</figcaption></figure>';
  return '';
}
/* --- Les fiches visuelles, pour tous les chapitres ----------------------
   Six chapitres avaient un parcours en cartes, ecrit a la main. Partout
   ailleurs « Je revise » donnait un bloc de texte : rien ne ressortait, et
   pour un enfant dyslexique un bloc de texte est un bloc perdu. On fabrique
   maintenant les cartes a partir des donnees de la fiche elle-meme. Une idee
   par ecran, un titre, un encadre de couleur, et les mots qui comptent en
   gras ou surlignes. Le cours entier reste accessible en bas. */
var CARTE_SEMAINE={};
var ROLE_REPERE={verbe:'La conjugaison',reciter:'Par cœur',date:'Les repères',regle:'À retenir'};
var TON_REPERE={verbe:'definition',reciter:'memory',date:'warning',regle:'essential'};
var ICO_REPERE={verbe:'🔤',reciter:'🧠',date:'📅',regle:'📌'};
var LANGUES_SEMAINE={ANG:1,ESP:1};

function tableSemaine(paires){
  /* une date ou un pronom ne doit jamais se couper en deux lignes : « 1258 »
     affiche « 125 » puis « 8 » ne veut plus rien dire. On ne laisse revenir a
     la ligne que les libelles vraiment longs. */
  return '<table class="tbl">'+paires.map(function(l){
    var court=txt(String(l[0]||'')).length<=16;
    return '<tr><td class="g"'+(court?' style="white-space:nowrap"':'')+'>'+l[0]+'</td>'
      +'<td class="d">'+l[1]+'</td></tr>';
  }).join('')+'</table>';
}
function listeSemaine(items){
  return '<ul class="liste">'+items.map(function(i){return '<li>'+i+'</li>';}).join('')+'</ul>';
}
function cartesSemaine(meta,d){
  var cartes=[];
  var ess=typeof d.essentiel==='string'?d.essentiel:'';
  if(ess&&!estConsigneDevoir(txt(ess)))
    cartes.push({titre:'L’essentiel',role:'En une phrase',ton:'essential',ico:'💡',corps:'<p>'+ess+'</p>'});

  /* Un repere en colonnes (une conjugaison, un tableau) vaut une carte a lui
     seul. Un repere d'une seule ligne, non : une date par ecran ferait vingt
     ecrans. Ceux-la sont regroupes en une seule carte, par nature. */
  var blocs=[], lignes={};
  (d.reperes||[]).forEach(function(r){
    if(!r||!r[0])return;
    var nat=r[4]||'regle';
    if(Array.isArray(r[1]))blocs.push({titre:r[0],nat:nat,
      corps:tableSemaine(r[1])+(r[2]?'<p class="muted">'+r[2]+'</p>':'')});
    else (lignes[nat]=lignes[nat]||[]).push([r[0],r[1]||'']);
  });
  /* six encadres au plus : trois laissaient de cote la moitie d'un gros
     chapitre, et c'est justement ce qui tombe a l'evaluation. */
  blocs.slice(0,6).forEach(function(b){
    cartes.push({titre:b.titre,role:ROLE_REPERE[b.nat]||'À retenir',ton:TON_REPERE[b.nat]||'essential',ico:ICO_REPERE[b.nat]||'📌',corps:b.corps});
  });
  var TITRE_LIGNES={date:'Les dates et les chiffres',verbe:'Les verbes',
                    reciter:'À réciter par cœur',regle:'Les repères clés'};
  ['date','verbe','reciter','regle'].forEach(function(nat){
    var ls=lignes[nat];
    if(!ls||!ls.length||cartes.length>=7)return;
    cartes.push({titre:TITRE_LIGNES[nat],role:ROLE_REPERE[nat]||'À retenir',ton:TON_REPERE[nat]||'essential',ico:ICO_REPERE[nat]||'📌',
      corps:tableSemaine(ls.slice(0,8))+(ls.length>8?'<p class="muted">Les autres sont dans le cours détaillé.</p>':'')});
  });

  /* pas de reperes : on decoupe le cours, une partie par carte. */
  if(cartes.length<2)ordreCours(d.cours).forEach(function(o){
    if(cartes.length>=4||!o.pa||!(o.pa.items||[]).length)return;
    cartes.push({titre:o.pa.titre,role:'Le point de cours',ton:'definition',ico:'📖',corps:listeSemaine(o.pa.items.slice(0,5))});
  });

  var mots=(d.lexique||[]).filter(function(x){return typeof x[0]==='string'&&typeof x[1]==='string';});
  if(!mots.length)(d.vocab||[]).forEach(function(g){(g&&g[2]||[]).forEach(function(m){mots.push(m);});});
  if(mots.length)cartes.push({titre:'Les mots à connaître',role:'Je dois les savoir',ton:'definition',ico:'🔤',
    corps:tableSemaine(mots.slice(0,8))});

  var pieges=(d.pieges||[]).slice(0,4);
  if(pieges.length)cartes.push({titre:'Les pièges',role:'Attention',ton:'warning',ico:'⚠️',corps:listeSemaine(pieges)});

  if(!cartes.length)cartes.push({titre:'À retenir',ton:'essential',ico:'💡',
    corps:resumeSourceLearning(meta,d).map(function(x){return '<p>'+esc(x)+'</p>';}).join('')});
  return cartes;
}
function vueRevisionSemaine(meta,d,partie,depuisQuiz){
  if(meta.id==='ang-christmas'&&partie!=='chapitre')return vueChristmasLearning(meta,d,partie);
  var parcours=PARCOURS_FICHES_LEARNING[meta.id];
  if(parcours&&partie!=='chapitre')return vueFichesLearning(meta,partie,parcours,d);
  stopVoix();
  var idees=resumeSourceLearning(meta,d);
  var suivi=etat(lire(),meta.id);
  var cartes=partie==='cours'?cartesSemaine(meta,d):[];
  var index=partie==='cours'?Math.min(CARTE_SEMAINE[meta.id]||0,cartes.length-1):0;
  /* pas de lecture vocale en langue : la voix du navigateur ecorche l'anglais
     et l'espagnol, et une prononciation fausse apprise est pire que rien. */
  var audio=partie==='cours'&&!LANGUES_SEMAINE[meta.matiere];
  var h=enteteLearningB('retour',audio,titreRevisionSemaine(meta));
  if(partie!=='cours')h+='<h1>'+esc(d.titre)+'</h1>';
  if(partie==='chapitre'){
    CARTE_SEMAINE[meta.id]=0;
    /* On ne laisse plus la page d'accueil d'un chapitre vide : la première
       idée à retenir s'affiche tout de suite, avant même de cliquer. */
    h+='<p class="muted">Révision'+(meta.eval==='2026-12-08'?' · Évaluation mardi 8 décembre':'')+'</p>'
      +(idees.length?panneauLearningB('essential','À retenir','<p>'+esc(idees[0])+'</p>'):'')
      +bLearning('<strong>Je révise</strong>','cours','action-card definition')
      +bLearning('<strong>Je me teste</strong>','test','action-card example')
      +bLearning('<strong>Je consolide</strong>','rappel','action-card method');
  }else if(partie==='cours'){
    var carte=cartes[index], dernier=index===cartes.length-1;
    h+=progressionLearningB(index+1,cartes.length)
      +'<h1>'+esc(carte.titre)+'</h1>'
      +(index===0?schemaSemaine(meta.id):'')
      +panneauLearningB(carte.ton,carte.ico+' '+esc(carte.role||'À retenir'),carte.corps)
      +bLearning(dernier?'Je me teste →':'Fiche suivante →',dernier?'test':'suite')
      +(index?bLearning('Fiche précédente','precedente','quiet'):'')
      +'<details><summary>Cours détaillé</summary>'+ordreCours(d.cours).map(function(o){
        return '<h2>'+esc(o.pa.titre)+'</h2>'+(o.pa.items||[]).map(function(i){return '<p>'+i+'</p>';}).join('');
      }).join('')
      +'<a href="#cours-complet-'+meta.id+'">Ouvrir la fiche complète et ses ressources</a></details>';
  }else{
    var lexique=cartesSourceLearning(d);
    h+='<h2>Rappel actif</h2>'+(suivi.code==='du'?'<p>Ce chapitre est à revoir.</p>':suivi.dans?'<p>Prochain rappel le '+dateLearning(jour(suivi.dans))+'.</p>':'')
      +panneauLearningB('memory','Retrouve la réponse',lexique.map(function(x){
      return '<details><summary>'+esc(x[0])+'</summary><p>'+esc(txt(x[1]))+'</p>'
        +(meta.id==='ang-christmas'?'<button type="button" class="secondary" data-anglais-local hidden>Écouter</button>':'')+'</details>';
    }).join('')||'<a href="#cours-complet-'+meta.id+'">Voir le cours et ses repères</a>')+'<div id="lbSemaineExercice" class="sd-learning"></div>'+bLearning('Je me teste →','test');
  }
  APP.innerHTML='<main class="lb-main">'+h+'</main>';
  window.scrollTo(0,0);brancherReglages();
  var actions={retour:partie==='chapitre'?retourChapitre(meta):'#f-'+meta.id,
    cours:'#revision-'+meta.id,rappel:'#rappel-'+meta.id,test:'#q-'+meta.id};
  if(partie==='cours'){
    actions.suite=function(){CARTE_SEMAINE[meta.id]=index+1;vueRevisionSemaine(meta,d,'cours',depuisQuiz);};
    actions.precedente=function(){CARTE_SEMAINE[meta.id]=index-1;vueRevisionSemaine(meta,d,'cours',depuisQuiz);};
  }
  APP.querySelectorAll('[data-lb]').forEach(function(b){b.onclick=function(){
    var a=actions[b.dataset.lb];
    if(typeof a==='function')a(); else if(a)go(a);
  };});
  if(audio)brancherAudioGlow(APP,txt(cartes[index].titre+'. '+cartes[index].corps).replace(/\s+/g,' '));
  if(partie==='rappel'){
    if(VOIX)APP.querySelectorAll('[data-anglais-local]').forEach(function(b,i){
      function voixAnglaise(){
        return speechSynthesis.getVoices().find(function(v){return v.localService&&/^en(?:-|$)/i.test(v.lang);});
      }
      suivreVoixLocales(b,function(){b.hidden=!voixAnglaise();});
      b.onclick=function(){
        var v=voixAnglaise();if(!v)return;
        stopVoix();
        var u=new SpeechSynthesisUtterance(d.lexique[i][0]);
        u.voice=v;u.lang=v.lang;u.rate=reglagesVoix().debit;
        speechSynthesis.speak(u);
      };
    });
    var zone=APP.querySelector('#lbSemaineExercice'), a=(d.qcm||[]).find(function(q){return q.t==='qcm';});
    if(!a)return;
    var ex={question:a.q,choix:a.o,correct:[a.r],explication:a.e,indice:['Repère les mots de la consigne.','Reprends la règle de la fiche avant de choisir.']};
    var tentative={};
    zone.innerHTML=activiteLearning(ex,tentative,{aide:true});
    brancherActiviteLearning(zone,ex,tentative,{aide:true,reponse:function(){},choix:function(){}});
  }
}
