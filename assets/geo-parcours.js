/* Pilote Géographie (15 décembre 2026) : un chapitre complet, pas une fiche isolée.
   Je découvre → Je mémorise → Je m'entraîne → Je me teste → Je consolide → Je révise.
   Chaque étape est accessible directement, sans parcours imposé.

   Ce qui est repris :
   - la fiche graphique de Codex (apercu-geo/, commit 1e5537a) : en-tête illustré,
     encadrés à pastille, surlignage Stabilo réservé à l'essentiel, graphique de
     population mesuré depuis zéro, rappel actif à réponses masquées ;
   - le moteur existant pour tout le reste : quiz, seconde tentative et indices en
     entraînement, test autonome, bilan, correction des erreurs (reprise), jeton,
     étoiles, rappels espacés et fiches « Je révise ». Rien n'est simulé.
   Règle des tableaux de mémorisation : ce qu'on retient à gauche en gras, ce qui
   explique à droite en normal. */
var PILOTE_GEO='geo-c1';

function estPiloteGeo(id){return id===PILOTE_GEO;}

/* --- briques graphiques reprises de apercu-geo/composants/socle.js --- */
function escGeo(s){
  return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});
}
/* ==texte== devient un surlignage Stabilo ; <b> et <i> du cours d'origine sont gardés */
function stabiloGeo(s){
  return escGeo(String(s||'').replace(/<br\s*\/?>/gi,' ').replace(/<\/?b>/g,'**').replace(/<\/?i>/g,'__'))
    .replace(/==([^=]+)==/g,'<mark class="b-stabilo">$1</mark>')
    .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')
    .replace(/__([^_]+)__/g,'<i>$1</i>');
}
function carteGeo(titre,couleur,corps){
  return '<section class="b-bloc"><h2 class="b-pastille b-'+couleur+'">'+escGeo(titre)+'</h2><div class="b-corps">'+corps+'</div></section>';
}
/* tableau de mémorisation : [à retenir, explication] */
function tableauMemoGeo(lignes,cacheable){
  return '<table class="geo-memo'+(cacheable?' geo-cacheable':'')+'"><tbody>'+lignes.map(function(l){
    return '<tr><td class="retenir"><span>'+stabiloGeo(l[0])+'</span>'
      +(cacheable?'<button type="button" class="geo-voir" aria-label="Voir la réponse">voir</button>':'')
      +'</td><td class="explique">'+stabiloGeo(l[1])+'</td></tr>';
  }).join('')+'</tbody></table>';
}
/* un repère est « catégorie : valeur » ; la valeur est ce qu'on retient */
function lignesRepere(r){return (r[1]||[]).map(function(x){return [x[1],x[0]];});}
function repereGeo(r,cacheable){
  return carteGeo(r[0],'bleu',tableauMemoGeo(lignesRepere(r),cacheable)+(r[2]?'<p class="geo-note">'+stabiloGeo(r[2])+'</p>':''));
}
function graphiqueGeo(r){
  var lignes=r[1], valeurs=lignes.map(function(x){return Number(String(x[1]).split(' ')[0].replace(',','.'));});
  var max=Math.max.apply(null,valeurs);
  return carteGeo(r[0],'bleu','<p class="unite">En milliards d’habitants</p><ol class="graphique">'
    +lignes.map(function(x,i){
      return '<li><span>'+escGeo(x[0])+'</span><span class="geo-jauge" aria-hidden="true"><i style="width:'+(valeurs[i]/max*100)+'%"></i></span>'
        +'<b aria-label="'+escGeo(x[1])+'">'+valeurs[i].toLocaleString('fr-FR')+'</b></li>';
    }).join('')+'</ol>'+(r[2]?'<p class="geo-note">'+stabiloGeo(r[2])+'</p>':''));
}
function masquableGeo(titre,items){
  return carteGeo(titre,'violet','<ul class="b-masquable">'+items.map(function(it){
    return '<li><button type="button" class="b-devoiler" aria-expanded="false">'+stabiloGeo(it[0])
      +'<span class="b-oeil" aria-hidden="true">voir</span></button><p class="b-reponse" hidden>'+stabiloGeo(it[1])+'</p></li>';
  }).join('')+'</ul>');
}
function brancherMasquableGeo(racine){
  racine.querySelectorAll('.b-devoiler').forEach(function(b){
    b.onclick=function(){
      var p=b.nextElementSibling, ouvert=!p.hidden;
      p.hidden=ouvert;b.setAttribute('aria-expanded',String(!ouvert));
      b.querySelector('.b-oeil').textContent=ouvert?'voir':'cacher';
    };
  });
}
function retourGeo(meta){
  var destination=retourChapitre(meta);
  return '<a class="geo-retour sd-back" href="'+escGeo(destination)+'">← '+escGeo(libelleRetour(destination))+'</a>';
}

/* --- Je découvre : la fiche graphique --- */
function vueDecouvreGeo(meta,d){
  stopVoix();
  var monde=d.reperes[0], chine=['La Chine dans le monde','La Chine en bref'].map(function(titre){
    return d.reperes.find(function(r){return r[0]===titre;});
  });
  var lexique=(d.lexique||[]).map(function(x){return [x[0],x[1]];});
  var h='<main class="geo-pilote">'+retourGeo(meta)
    +'<section class="b-entete"><div class="b-entete-txt"><h1>'+stabiloGeo(d.titre)+'</h1><p class="b-sous">'+stabiloGeo(d.sous)+'</p></div>'
    +'<img class="b-entete-img" src="apercu-geo/illustrations/cartoon-ville.webp" alt="" width="97" height="97" onerror="this.remove()"></section>'
    +'<div class="geo-pages" role="tablist" aria-label="Pages de la fiche">'
    +'<button type="button" role="tab" id="geoTabMonde" aria-controls="geoMonde" aria-selected="true">1 · Le monde</button>'
    +'<button type="button" role="tab" id="geoTabChine" aria-controls="geoChine" aria-selected="false">2 · La Chine</button></div>'
    +(VOIX?'<div class="geo-audio"><button type="button" class="geo-ecouter">🔊 Écouter l’essentiel</button></div>':'')
    +'<section class="geo-page" id="geoMonde" role="tabpanel" aria-labelledby="geoTabMonde"><h2>La population mondiale</h2>'
    +carteGeo('L’essentiel','orange','<p>'+stabiloGeo(String(d.essentiel).replace('augmente','==augmente=='))+'</p>')
    +graphiqueGeo(monde)
    +carteGeo('Mots-clés','bleu',tableauMemoGeo([lexique[1],lexique[11]].concat(lexique.slice(-3))))
    +carteGeo('Des rythmes différents','vert','<ul class="cours">'+d.cours[1].items.map(function(t){return '<li>'+stabiloGeo(t)+'</li>';}).join('')+'</ul>')
    +redactionEvaluationGeo(false)+miniEvaluationGeo(d,[d.evaluationGeo[1],d.evaluationGeo[4],2])
    +'<button type="button" class="geo-suite geo-vers-chine">Page suivante · La Chine →</button></section>'
    +'<section class="geo-page" id="geoChine" role="tabpanel" aria-labelledby="geoTabChine" hidden><h2>La Chine</h2>'
    +repereGeo(chine[0])+repereGeo(chine[1])
     +carteGeo('Les effets sur les sociétés','vert','<ul class="cours">'+d.cours.at(-1).items.map(function(t){return '<li>'+stabiloGeo(t)+'</li>';}).join('')+'</ul>')
    +carteEvaluationGeo()+redactionEvaluationGeo(true)+miniEvaluationGeo(d,[6,19,23])
    +'<button type="button" class="geo-suite geo-vers-monde">← Le monde</button></section>'
    +'<details class="integral"><summary>Cours intégral</summary>'
    +carteGeo('Lexique','bleu',tableauMemoGeo(lexique))
    +d.reperes.map(function(r){return repereGeo(r);}).join('')
    +(d.cours||[]).map(function(c){return carteGeo(c.titre,'vert','<ul class="cours">'+(c.items||[]).map(function(i){return '<li>'+stabiloGeo(i)+'</li>';}).join('')+'</ul>');}).join('')
    +carteGeo('Pièges','orange','<ul class="cours">'+(d.pieges||[]).map(function(i){return '<li>'+stabiloGeo(i)+'</li>';}).join('')+'</ul>')
    +(d.extras||[]).map(function(c){return carteGeo(c.titre,'bleu','<ul class="cours">'+(c.items||[]).map(function(i){return '<li>'+stabiloGeo(i)+'</li>';}).join('')+'</ul>');}).join('')
    +carteGeo('Mémos','violet',tableauMemoGeo(d.memos||[]))
    +'</details>'
    +'<p><a class="sd-back" href="#memo-'+meta.id+'">Mémoriser les repères</a></p>'
    +'<a class="geo-suite" href="#q-'+meta.id+'">Je me teste direct</a></main>';
  APP.innerHTML=h;
  window.scrollTo(0,0);
  brancherMasquableGeo(APP);
  brancherCarteEvaluationGeo();
  brancherMiniEvaluationGeo(d);
  var onglets=[APP.querySelector('#geoTabMonde'),APP.querySelector('#geoTabChine')];
  function page(i){
    stopVoix();
    onglets.forEach(function(o,j){
      o.setAttribute('aria-selected',String(i===j));
      APP.querySelector('#'+o.getAttribute('aria-controls')).hidden=i!==j;
    });
  }
  onglets.forEach(function(o,i){
    o.onclick=function(){page(i);};
    o.onkeydown=function(e){
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      var cible=e.key==='Home'?0:e.key==='End'?1:1-i;
      page(cible);onglets[cible].focus();
    };
  });
  APP.querySelector('.geo-vers-chine').onclick=function(){page(1);onglets[1].focus();onglets[1].scrollIntoView({block:'start'});};
  APP.querySelector('.geo-vers-monde').onclick=function(){page(0);onglets[0].focus();};
  var ecouter=APP.querySelector('.geo-ecouter');
  if(ecouter)ecouter.onclick=function(){
    var chineOuverte=onglets[1].getAttribute('aria-selected')==='true';
    dire(chineOuverte?chine[1][2]:d.essentiel,ecouter,'fr-FR');
  };
}

/* --- Je mémorise : tableaux à colonne de gauche masquable, rappel actif --- */
function vueMemoriseGeo(meta,d){
  stopVoix();
  var lexique=(d.lexique||[]).map(function(x){return [x[0],x[1]];});
  var h='<main class="geo-pilote">'+retourGeo(meta)+'<h1 class="geo-titre-etape">Je mémorise</h1>'
    +'<p class="geo-consigne">Lis la colonne de droite, retrouve la réponse de gauche, puis vérifie.</p>'
    +'<button type="button" class="geo-bascule" aria-pressed="false">Cacher les réponses</button>'
    +carteGeo('Les mots à connaître','bleu',tableauMemoGeo(lexique,true))
    +d.reperes.slice(1).map(function(r){return repereGeo(r,true);}).join('')
    +carteGeo('Astuces mémoire','violet',tableauMemoGeo(d.memos||[],true))
    +masquableGeo('Je me pose la question',lignesRepere(d.reperes[0]).map(function(l){return ['Population mondiale en '+l[1]+' ?',l[0]];}))
    +'<p><a class="sd-back" href="#f-'+meta.id+'">Revenir à la fiche</a></p></main>';
  APP.innerHTML=h;
  window.scrollTo(0,0);
  brancherMasquableGeo(APP);
  var bascule=APP.querySelector('.geo-bascule');
  bascule.onclick=function(){
    var cache=bascule.getAttribute('aria-pressed')!=='true';
    bascule.setAttribute('aria-pressed',String(cache));
    bascule.textContent=cache?'Montrer toutes les réponses':'Cacher les réponses';
    APP.querySelectorAll('.geo-cacheable tr').forEach(function(tr){tr.classList.toggle('geo-cache',cache);});
  };
  APP.querySelectorAll('.geo-voir').forEach(function(b){
    b.onclick=function(){b.closest('tr').classList.remove('geo-cache');};
  });
}

/* --- Je m'entraîne : le quiz du chapitre avec seconde tentative et indices --- */
function vueEntrainementGeo(id){
  stopVoix();
  var brouillon=choisirBrouillonChapitre(id,false);
  if(brouillon){reprendreQuiz(brouillon.session.id);return;}
  var meta=MAN.fiches.find(function(f){return f.id===id;});
  if(!meta)return go('');
  APP.innerHTML='<p>Préparation…</p>';
  var route=location.hash;
  charger(id).then(function(d){
    if(location.hash!==route)return;
    var items=d.qcm.map(function(q,i){return {fid:id,d:d,qi:i,meta:meta};});
    lancer({titre:'Je m’entraîne · '+d.titre,items:selectionEvaluationGeo(items,d),mode:'chapitre',meta:meta,d:d,entrainement:true,retour:retourChapitre(meta)});
  }).catch(function(){if(location.hash===route)go(retourChapitre(meta));});
}

/* En test autonome, la correction attend le bilan : on retire les marques juste/faux
   et l'explication affichées par le correcteur commun. */
function masquerCorrectionGeo(cq){
  cq.querySelectorAll('.juste,.faux').forEach(function(x){x.classList.remove('juste','faux');});
  cq.querySelectorAll('.sd-quiz-correct').forEach(function(x){x.remove();});
  cq.classList.remove('ok','ko');
  var ex=cq.querySelector('.expl');
  if(ex){ex.className='expl geo-enregistre';ex.innerHTML='<b>Réponse enregistrée.</b> La correction t’attend à la fin du test.';}
}

/* Coordonnées représentatives des pays et projection du planisphère Natural Earth. */
var PAYS_GEO=[
  ['Inde',78,22,78,13],['Chine',104,35,110,43],['États-Unis',-101,38],['Indonésie',117,-3],
  ['Pakistan',69,31,61,34],['Nigeria',8,9],['Brésil',-52,-13],['Bangladesh',90,24,105,22],
  ['Russie',92,60],['Éthiopie',40,8]
];

function carteEvaluationGeo(){
  return carteGeo('Les dix pays les plus peuplés','bleu',
    '<p>Repères 2026 · Asie en lavande, Afrique en doré.</p>'
    +'<div class="geo-planisphere"><img src="assets/geo-monde.svg" alt="Planisphère avec l’Asie et l’Afrique mises en couleur">'
    +'<svg class="geo-traits" viewBox="0 0 360 150" aria-hidden="true">'+PAYS_GEO.filter(function(p){return p.length>3;}).map(function(p){
      return '<path d="M'+(p[1]+180)+' '+(85-p[2])+'L'+(p[3]+180)+' '+(85-p[4])+'"/>';
    }).join('')+'</svg>'
    +PAYS_GEO.map(function(p,i){
      return '<button type="button" class="geo-point" style="--x:'+(((p[3]??p[1])+180)/3.6)+'%;--y:'+((85-(p[4]??p[2]))/1.5)
        +'%" data-geo-point="'+i+'" aria-label="Repère '+(i+1)+'">'+(i+1)+'</button>';
    }).join('')+'</div><div class="geo-choix-points" aria-label="Choisir un repère de la carte" hidden>'+PAYS_GEO.map(function(_,i){return '<button type="button" data-geo-choix="'+i+'" aria-label="Choisir le repère '+(i+1)+'">'+(i+1)+'</button>';}).join('')+'</div><p>Population 2026 · ONU, World Population Prospects 2024.</p>'
    +'<ol class="geo-legende">'+PAYS_GEO.map(function(p){return '<li><b>'+escGeo(p[0])+'</b></li>';}).join('')+'</ol>'
    +'<button type="button" class="geo-mode-carte" aria-pressed="false">Passer à la carte muette</button>'
    +'<p class="geo-cible" hidden></p><p class="geo-feedback" role="status"></p>');
}

function brancherCarteEvaluationGeo(){
  var carte=APP.querySelector('.geo-planisphere');
  var mode=APP.querySelector('.geo-mode-carte');
  var legende=APP.querySelector('.geo-legende'), cible=APP.querySelector('.geo-cible'), retour=APP.querySelector('.geo-feedback');
  var ordre=[], pos=0;
  function demander(){
    cible.textContent=pos<ordre.length?'Localise : '+PAYS_GEO[ordre[pos]][0]:'Les dix pays ont été localisés.';
  }
  APP.querySelectorAll('[data-geo-choix]').forEach(function(b){
    b.onclick=function(){carte.querySelector('[data-geo-point="'+b.dataset.geoChoix+'"]').click();};
  });
  mode.onclick=function(){
    var muette=mode.getAttribute('aria-pressed')==='false';
    mode.setAttribute('aria-pressed',String(muette));legende.hidden=muette;cible.hidden=!muette;APP.querySelector('.geo-choix-points').hidden=!muette;
    mode.textContent=muette?'Afficher la carte légendée':'Passer à la carte muette';
    retour.textContent='';
    if(muette){ordre=melange(PAYS_GEO.map(function(_,i){return i;}));pos=0;demander();}
  };
  carte.querySelectorAll('button').forEach(function(b){
    b.onclick=function(){
      var i=Number(b.dataset.geoPoint);
      if(legende.hidden&&pos<ordre.length){
        if(i!==ordre[pos]){retour.textContent='Ce repère correspond à '+PAYS_GEO[i][0]+'. Réessaie.';return;}
        pos++;demander();retour.textContent='Bien localisé : '+PAYS_GEO[i][0]+'.';
      }else if(!legende.hidden)retour.textContent=(i+1)+' · '+PAYS_GEO[i][0];
    };
  });
}

function redactionEvaluationGeo(chine){
  return '<details class="integral"><summary>Rédaction facultative</summary>'+carteGeo('Je rédige et je vérifie','vert',
    !chine?'<label for="geoRedaction">Présente le graphique, puis décris l’évolution entre 2026 et 2050.</label>'
    +'<textarea id="geoRedaction" rows="3"></textarea>'
    +'<details><summary>Vérifier avec le corrigé</summary>'
    +'<p>Ce graphique à barres présente la population mondiale en milliards d’habitants, de 1804 à 2050. La dernière valeur est une projection de l’ONU. Entre 2026 et 2050, la population passerait d’environ 8,3 à 9,7 milliards, soit une hausse d’environ 1,4 milliard.</p>'
    +'<p>Vérifie : nature, sujet, dates et unité ; deux chiffres exacts ; une phrase d’évolution ; 2050 présenté comme une projection.</p></details>'
    :'<label for="geoExplication">Compare un territoire à croissance forte et la Chine. Explique un défi pour chacun.</label>'
    +'<textarea id="geoExplication" rows="3"></textarea>'
    +'<details><summary>Vérifier la comparaison</summary><p>Dans plusieurs pays d’Afrique, la natalité reste élevée alors que la mortalité a baissé. La population, souvent jeune, augmente et a notamment besoin d’écoles. En Chine, la natalité est faible et la population vieillit : il faut adapter les soins et financer les retraites.</p>'
    +'<p>Vérifie : un exemple pour chaque profil, une cause, une conséquence, un défi et le vocabulaire du cours.</p></details>')+'</details>';
}

function selectionEvaluationGeo(items,d){
  // Les indices historiques restent stables. Un item par objectif du professeur.
  return d.evaluationGeo.map(function(i){return items[i];});
}

function miniEvaluationGeo(d,indices){
  return '<details class="integral"><summary>Mini-QCM facultatif</summary>'+carteGeo('Je vérifie ce bloc','orange', indices.map(function(i){
    var q=d.qcm[i];
    return '<fieldset class="geo-mini" data-geo-question="'+i+'"><legend>'+escGeo(q.q)+'</legend>'
      +melange(q.o.slice(0,3)).map(function(o){return '<button type="button" value="'+q.o.indexOf(o)+'">'+escGeo(o)+'</button>';}).join('')
      +'<p role="status"></p></fieldset>';
  }).join(''))+'</details>';
}

function brancherMiniEvaluationGeo(d){
  APP.querySelectorAll('.geo-mini').forEach(function(bloc){
    var q=d.qcm[Number(bloc.dataset.geoQuestion)], retour=bloc.querySelector('[role=status]');
    bloc.querySelectorAll('button').forEach(function(b){
      b.onclick=function(){retour.textContent=Number(b.value)===q.r?'Bonne réponse. '+q.e:'Réessaie. '+(q.indice||'Appuie-toi sur les repères du bloc.');};
    });
  });
}

function lienRappelGeo(){
  var brouillon=Object.values(brouillonsQuiz()).find(function(b){
    return b.session.mode==='reprise'&&b.session.meta&&estPiloteGeo(b.session.meta.id);
  });
  return brouillon?'<a class="sd-back" href="#reprendre-quiz-'+escGeo(brouillon.session.id)+'">Reprendre mes corrections</a>'
    :'<a class="sd-back" href="#rappel-'+PILOTE_GEO+'">Rappel de géographie</a>';
}

function programmerRappelGeo(){
  var p=lire(), suivi=p.fiches[PILOTE_GEO];
  if(!suivi)return;
  if(!suivi.relance||suivi.relance<jour(1)){suivi.relance=jour(1);ecrire(p);}
  APP.querySelector('.geo-rappel-statut').textContent=suivi.relance===jour(1)
    ?'Rappel prévu demain dans le Plan du jour.':'Un rappel est déjà prévu dans le Plan du jour.';
}
