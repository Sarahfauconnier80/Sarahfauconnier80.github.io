var MATIERES_IVOIRE={
  MATH:['maths','ciel'], FR:['francais','rose'], ANG:['anglais','lavande'],
  SVT:['svt','menthe'], ESP:['espagnol','peche'], HIST:['histoire','creme'],
  GEO:['geographie','ciel'], EMC:['emc','rose'], PC:['physique','lavande'], MUS:['musique','menthe']
};

function imageIvoire(nom,classe){
  return '<img class="'+(classe||'iv-art')+'" src="assets/learning-ivoire/'+nom+'.webp" alt="" width="64" height="64">';
}

function navigationIvoire(){
  var liens=[
    ['#','Accueil','M2 11 12 3l10 8M5 10v11h14V10M10 21v-6h4v6'],
    ['#matieres-learning','Matières','M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1v15'],
    ['#cartable','Cartable','M3 9h18v12H3zM8 9V5h8v4M3 13h18M10 13v3h4v-3'],
    ['#recompenses-learning','Progression','M3 15h4v6H3zM10 10h4v11h-4zM17 4h4v17h-4z'],
    ['#mon-profil','Profil','M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2']
  ];
  return '<nav class="iv-nav" aria-label="Navigation principale">'+liens.map(function(lien){
    return '<a href="'+lien[0]+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+lien[2]+'"/></svg>'+lien[1]+'</a>';
  }).join('')+'</nav>';
}

function tacheIvoire(f){
  var m=matDe(f.matiere);
  var n=f.eval?joursAvant(f.eval):null;
  var repere=n===0?'Aujourd’hui':n===1?'Demain':n===2?'Dans 2 jours':
    n>2?new Date(f.eval+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'';
  var art=MATIERES_IVOIRE[f.matiere];
  return '<div class="iv-task"><a href="#f-'+f.id+'">'+(art?imageIvoire(art[0]):'<span aria-hidden="true">'+m.ico+'</span>')
    +'<span>'+esc(f.titre)+(repere?'<small>'+esc(repere)+'</small>':'')+'</span></a>'+caseFaite(f.id,false,true)+'</div>';
}

function carteMatiereIvoire(code){
  var m=matDe(code), art=MATIERES_IVOIRE[code];
  var libelle=code==='MUS'?'Éduc. musicale':m.nom;
  return '<a aria-label="'+esc(m.nom)+'" class="iv-matiere '+(art?art[1]:'creme')+'" href="#m-'+code+'">'
    +(art?imageIvoire(art[0]):'<span aria-hidden="true">'+m.ico+'</span>')
    +'<span>'+esc(libelle)+'</span></a>';
}

function vueRevisions(focusMatieres){
  stopVoix();
  var p=lire(), plan=planDuJour(p), rang=rangDe(p.pts);
  var prochain=prochainJourScolaire(lirePlanning(),jour());
  var matieres=prochain?Array.from(new Set(prochain.cours.map(function(c){return c.matiere;}))):[];
  var codes=Object.keys(MATIERES_IVOIRE);
  var autres=MAN.matieres.filter(function(m){return !codes.includes(m.code);});
  var scapinJour=Boolean(programmeScapin());
  var chevron='<span class="iv-chevron" aria-hidden="true">›</span>';
  APP.innerHTML='<main class="iv-home"><h1 class="sd-visually-hidden">Je révise</h1><header class="iv-header"><a class="iv-logo" href="#" aria-label="Brainer, accueil"><img src="assets/logo.svg" alt="" width="32" height="32">brainer.</a>'
    +reglages()+'</header><section class="iv-profil"><a class="iv-avatar" href="#personnaliser-profil" aria-label="Modifier mon avatar">'+sdAvatar(p)+'</a>'
    +'<p class="iv-bonjour">Bonjour,<br>'+esc(nomProfil(p,QUI))+'</p><div class="iv-suivi"><a class="iv-metrics" href="#recompenses-learning" aria-label="Récompenses : '+p.pts+' étoiles, '+(p.flammes||0)+' flammes, '+p.badges.length+' badges sur '+compterBadgesStardust()+'">'
    +'<span>⭐ '+p.pts.toLocaleString('fr-FR')+'</span><span>🔥 '+(p.flammes||0)+'</span><span>🏅 '+p.badges.length+'/'+compterBadgesStardust()+'</span></a>'
    +'<a class="iv-rang" href="#recompenses-learning"><span>'+esc(nomComplet(rang))+'</span>'
    +'<span class="iv-meter"><progress value="'+rang.pc+'" max="1" aria-label="Progression du rang"></progress><b>'+rang.pal+'/4</b></span></a></div></section>'
    +cartesRepriseLearning()
    +'<section class="iv-today plan" aria-labelledby="ivToday"><a class="iv-today-head" href="#plan-jour">'+imageIvoire('agenda')
    +'<span><strong id="ivToday">À faire aujourd’hui</strong><small>'+plan.afaire.length+' à faire'+'</small></span>'+chevron+'</a>'
    /* Scapin avait sa propre carte, posee en haut de la liste par-dessus les
       vrais devoirs du jour : la repetition de la piece passait avant la geo
       et l'espagnol a rendre. Le plan du jour ne montre plus que ce que le
       cahier de texte demande. */
    +(plan.afaire.length?'<div class="iv-tasks">'+plan.afaire.slice(0,3).map(tacheIvoire).join('')+'</div>':'<p class="iv-empty" role="status">'+messagePlanVide(plan)+'</p>')
    +(plan.faits.length||Object.keys(p.historiquePlan||{}).some(function(date){return Object.keys(p.historiquePlan[date]).length;})?'<a class="sd-back" href="#plan-jour">Tâches terminées</a>':'')+'</section>'
    +'<section aria-label="Matières" id="ivMatieres" tabindex="-1"><div class="iv-grid">'+codes.map(carteMatiereIvoire).join('')+'</div>'
    +(autres.length?'<details class="iv-other"><summary>Autres matières</summary><div class="iv-grid">'+autres.map(function(m){return carteMatiereIvoire(m.code);}).join('')+'</div></details>':'')+'</section>'
    +'<a class="iv-cartable" href="#cartable">'+imageIvoire('cartable')+'<strong>'+(prochain&&prochain.date===jour(1)?'Cartable pour demain':'Mon cartable')+'</strong>'
    +(matieres.length?'<span class="iv-chips">'+matieres.slice(0,3).map(function(code){return '<small>'+esc(MATIERES_STARDUST[code][0])+'</small>';}).join('')+'</span>':'')+chevron+'</a>'
    +'<div class="iv-shortcuts"><a href="#x2">'+imageIvoire('eclair')+'<span><strong>Défi flash</strong><small>× 2 ★</small></span>'+chevron+'</a>'
    +'<a href="#decodage">'+imageIvoire('methode')+'<span><strong>Méthode</strong><small>Comprendre les consignes</small></span>'+chevron+'</a></div>'
    +'<div class="iv-personal"><a href="#glow">'+imageIvoire('lune')+'<strong>Ma bulle</strong></a>'
    +'<a href="#jeux">'+imageIvoire('jeux')+'<span><strong>Salle de jeux</strong><small>'+(p.jetons||0)+' '+((p.jetons||0)===1?'jeton':'jetons')+'</small></span>'+chevron+'</a></div>'
    +navigationIvoire()+'</main>';
  brancherReglages();
  brancherPlan();
  brancherAbandonRespiration();
  window.scrollTo(0,0);
  if(focusMatieres)document.getElementById('ivMatieres').focus();
}
