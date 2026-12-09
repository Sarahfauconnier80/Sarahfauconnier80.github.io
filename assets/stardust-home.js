/* Présentation de l’accueil. Les données et les actions viennent du classeur. */
function stardustHeader(p){
  return '<header class="sd-header">'
    +'<div class="stardust-brand"><img src="assets/logo.svg" alt=""><span>brainer.</span></div>'
    +'<div class="sd-controls">'+reglages()
    +'<button type="button" class="sd-profile" id="sdProfile" data-sd-profile aria-label="Personnaliser mon profil">'
    +sdAvatar(p)+'<span>'+esc(nomProfil(p,QUI))+'</span><span class="sd-chevron" aria-hidden="true">›</span>'
    +'</button></div></header>';
}

function stardustOverview(p){
  var flashFait=p.x2===jour(), phrase=motDuJour(), jetons=p.jetons||0, nom=nomProfil(p,QUI);
  return '<section class="sd-overview" aria-label="Accueil et progression">'
    +'<div class="sd-welcome"><div class="sd-starfield" aria-hidden="true">'
    +'<span>✦</span><span>✧</span><span>✦</span></div>'
    +'<p class="sd-kicker">Mon espace de révision</p>'
    +'<div class="sd-greeting"><button type="button" class="sd-greeting-avatar" data-sd-profile aria-label="Choisir mon avatar">'+sdAvatar(p)+'</button>'
    +'<div><h1 style="--sd-greeting-length:'+Array.from(nom).length+'">Hello, '+esc(nom)+' !</h1>'
    +'<p class="sd-daily-phrase">« '+esc(phrase[0])+' » <cite>'+esc(phrase[1])+'</cite></p></div></div></div>'
    +'<section class="sd-progress" aria-labelledby="sdProgressTitle">'
    +'<h2 id="sdProgressTitle">Ta progression</h2>'
    +'<div class="sd-wallet">'
    +stardustMetric('⭐',p.pts.toLocaleString('fr-FR'),'Étoiles')
    +stardustMetric('🔥',p.flammes||0,'Flammes')
    +stardustMetric('🏅',p.badges.length+'/'+compterBadgesStardust(),'Badges','sdBadgeLink')
    +'</div>'+blocRang(p)+'</section>'
    +'<div class="sd-activities">'
    +'<button type="button" class="sd-activity sd-flash" id="cx2">'
    +'<span class="sd-activity-icon" aria-hidden="true">⚡</span>'
    +'<span><strong>Défi flash</strong>'
    +'<small>'+(flashFait?'Terminé · rejouer':'Anglais et espagnol · ×2 ★')+'</small></span></button>'
    +'<button type="button" class="sd-activity sd-games" id="cjeux">'
    +pieceStardust(jetons)
    +'<span><strong>Salle de jeux</strong><small>'+libellePieces(jetons)+ '</small></span></button>'
    +'<a class="sd-activity sd-activity-glow" href="#glow"><img src="assets/stardust-art/cristal-glow.svg" alt="" width="56" height="56"><strong>Ma bulle</strong></a>'
    +'</div>'+(Object.keys(brouillonsQuiz()).length?'<a class="sd-back sd-quiz-reprendre" href="#reprendre">Reprendre un test</a>':'')+'</section>';
}

function pieceStardust(solde){
  return '<span class="sd-coin" aria-hidden="true">'+solde.toLocaleString('fr-FR')+'</span>';
}

function libellePieces(solde){
  return solde.toLocaleString('fr-FR')+(solde>1?' pièces':' pièce');
}

function stardustMetric(icon,value,label,id){
  var content='<span class="sd-metric-icon" aria-hidden="true">'+icon+'</span>'
    +'<strong>'+value+'</strong><span class="sd-visually-hidden">'+label+'</span>';
  return id?'<button type="button" class="sd-metric" id="'+id+'">'+content+'</button>'
    :'<div class="sd-metric">'+content+'</div>';
}

function stardustSubject(x){
  var m=x.m, n=x.n, color=couleurMat(m.code);
  var tag=n?'button':'div';
  return '<'+tag+' class="mat'+(n?'':' vide')+(x.i?' urgent':'')+'"'
    +(n?' type="button" data-m="'+m.code+'"':'')+' style="--sd-subject:'+color+'">'
    +'<span class="e" aria-hidden="true">'+m.ico+'</span>'
    +'<span class="sd-subject-copy"><span class="n">'+esc(m.nom)+'</span>'
    +'<span class="c">'+(n?n+(n>1?' chapitres':' chapitre'):'Bientôt')+'</span></span>'
    +(n?'<span class="sd-chevron" aria-hidden="true">›</span>':'')
    +(x.d?'<span class="arevoir">🔔 '+x.d+' à revoir</span>':'')
    +(x.i?'<span class="interro'+(x.fait?' ok':'')+'">'+(x.fait?'✅ ':'📌 ')
      +esc(x.fait?'Fait':rappelCourt(x.i.f))+'</span>':'')
    +'</'+tag+'>';
}

function blocRang(p){
  var etoiles=p.pts||0, rang=rangDe(etoiles);
  var debutRang=rang.i-rang.pal+1;
  var rangSuivant=RANGS[debutRang/4+1];
  var enBonus=!rang.suivant;
  var cibleBonus=etoiles+rang.reste;
  var dernierPalier=SEUILS.length-1;
  var debut=enBonus?cibleBonus-PAS:SEUILS[debutRang];
  var cible=enBonus?cibleBonus:SEUILS[Math.min(debutRang+4,dernierPalier)];
  var objectif=enBonus?'Bonus du rang':rangSuivant?rangSuivant[0]:rang.nom+' 4';
  var reste=cible-etoiles;
  var fmt=new Intl.NumberFormat('fr-FR');

  return '<div class="sd-rank">'
    +'<div class="sd-rank-heading">'
    +'<span class="sd-rank-emblem" aria-hidden="true" style="--sd-rank-color:'+rang.coul+'">'+rang.em+'</span>'
    +'<div class="sd-rank-copy"><strong>'+esc(nomComplet(rang))+'</strong>'
    +'<small>Palier '+rang.pal+' sur 4</small></div>'
    +'<span class="sd-rank-steps" aria-hidden="true">'
    +Array.from({length:4},function(_,i){return '<span'+(i<rang.pal?' class="on"':'')+'></span>';}).join('')
    +'</span></div>'
    +'<div class="sd-rank-goal"><strong>'+esc(objectif)+'</strong>'
    +'<small>'+fmt.format(reste)+(reste===1?' étoile restante':' étoiles restantes')+'</small></div>'
    +'<progress value="'+(etoiles-debut)+'" max="'+(cible-debut)+'" aria-label="Vers '+esc(objectif)+'"></progress>'
    +'<div class="sd-rank-scale"><span>'+fmt.format(debut)+' ★</span><span>'+fmt.format(cible)+' ★</span></div>'
    +(rang.suivant&&etoiles+rang.reste<cible
      ?'<p class="sd-rank-next">Palier '+rang.palSuivant+' à '+fmt.format(etoiles+rang.reste)+' ★</p>'
      :'')+'</div>';
}

var bilansAccueilVus=new Set();

function ouvrirBilanAccueil(p){
  var accueil=APP.querySelector('.stardust-home');
  var profil=QUI;
  function programmerRappel(){
    setTimeout(function(){if(accueil.isConnected && QUI===profil)rappelInterro();},1100);
  }

  var f=aDebriefer(p)[0];
  if(!f || bilansAccueilVus.has(profil)){
    programmerRappel();
    return;
  }
  bilansAccueilVus.add(profil);

  var m=matDe(f.matiere);
  var matiere=m.nom.toLocaleLowerCase('fr');
  var sujet=(f.type==='devoir'?'Ton devoir':'Ton interro')
    +(/^[aeiouéèê]/.test(matiere)?' d’':' de ')+matiere;
  accueil.insertAdjacentHTML('beforeend',
    '<dialog class="sd-bilan" aria-labelledby="sdBilanTitre" aria-describedby="sdBilanChapitre">'
    +'<form method="dialog">'
    +'<button type="submit" class="sd-bilan-close" aria-label="Fermer" value="" autofocus>×</button>'
    +'<h2 id="sdBilanTitre"><span aria-hidden="true">'+m.ico+'</span> '+esc(sujet)+', ça s’est bien passé ?</h2>'
    +'<p id="sdBilanChapitre">'+esc(f.titre)+'</p>'
    +'<div class="sd-bilan-actions"><button value="dur">Non</button><button value="top">Oui</button></div>'
    +'</form></dialog>');
  var dialogue=accueil.querySelector('.sd-bilan');
  dialogue.addEventListener('close',function(){
    if(!accueil.isConnected || QUI!==profil)return;
    if(dialogue.returnValue){
      repondreBilan(f.id,dialogue.returnValue);
      router();
    }else{
      dialogue.remove();
      programmerRappel();
    }
  });
  dialogue.showModal();
}

function stardustEntry(profils){
  return '<main class="sd-entry" aria-labelledby="sdEntryTitle">'
    +'<div class="sd-entry-intro">'+constellationsStardust()
    +'<div class="stardust-brand"><img src="assets/logo.svg" alt=""><span>brainer.</span></div>'
    +'<button type="button" class="sd-back" id="sdSettingsBack">← Retour</button>'
    +'<h1 id="sdEntryTitle">Changer de profil</h1></div>'
    +'<section class="sd-entry-profiles" aria-labelledby="sdEntryProfiles">'
    +'<h2 class="sd-visually-hidden" id="sdEntryProfiles">Profils sur cet appareil</h2><div class="sd-entry-list">'
    +profils.map(function(e){
      return '<button type="button" class="quib sd-entry-profile" data-n="'+esc(e.id)+'"'
        +(e.id===QUI?' aria-current="true"':'')+'>'
        +sdAvatar(e.p)+'<span>'+esc(nomProfil(e.p,e.id))+'</span><span class="sd-chevron" aria-hidden="true">›</span></button>';
    }).join('')
    +'</div><button type="button" id="sdAddProfile" class="sd-entry-follow">Ajouter un profil</button>'
    +'<button type="button" id="bSuivi" class="sd-entry-follow">Le suivi</button></section></main>';
}

function stardustSettings(titre,contenu,retour){
  return '<main class="sd-entry sd-settings-page" aria-labelledby="sdEntryTitle">'
    +'<div class="sd-entry-intro">'+constellationsStardust()
    +'<div class="stardust-brand"><img src="assets/logo.svg" alt=""><span>brainer.</span></div>'
    +'<a class="sd-back" href="'+retour+'">← Retour</a><h1 id="sdEntryTitle">'+titre+'</h1></div>'
    +'<div class="sd-entry-profiles">'+contenu+'</div></main>';
}

function constellationsStardust(){
  return '<div class="sd-constellations" aria-hidden="true"><span><i></i><i></i></span><span><i></i><i></i></span></div>';
}

function stardustBienvenue(retour){
  return '<main class="sd-welcome-entry" aria-labelledby="sdWelcomeBrand">'+constellationsStardust()
    +(retour?'<button type="button" class="sd-back sd-welcome-back">← Retour</button>':'')
    +'<img class="sd-welcome-logo" src="assets/logo.svg" alt="" width="118" height="125">'
    +'<h1 id="sdWelcomeBrand">brainer.</h1>'
    +'<p class="sd-welcome-signature">Apprends. Kiffe. Rayonne.</p>'
    +'<form class="sd-welcome-form">'
    +'<label for="sdWelcomeName">Ton prénom ou ton blaze</label>'
    +'<input id="sdWelcomeName" name="blaze" type="text" maxlength="32" autocomplete="nickname" required>'
    +'<button type="submit">LET&#39;S GOOOOO !</button>'
    +'</form><p class="sd-welcome-note">Chaque cerveau est un univers.</p></main>';
}

function stardustPersonnalisation(etape,choix){
  var avatars=etape===1;
  return '<main class="sd-personal sd-onboarding">'+constellationsStardust()
    +'<header class="sd-onboarding-header"><div class="stardust-brand"><img src="assets/logo.svg" alt="">brainer.</div>'
    +'<button type="button" class="sd-back" id="sdBack">← Retour</button></header>'
    +'<h1 tabindex="-1">'+(avatars?'Choisis ton avatar':'Choisis ton FLOW')+'</h1>'
    +(avatars?'<div class="sd-avatars">'+SD_AVATARS.map(function(a){
      return '<button type="button" data-avatar="'+a[0]+'" aria-pressed="'+(a[0]===choix)+'">'
        +'<img src="assets/'+a[0]+'.webp" alt=""><span>'+a[1]+'</span></button>';
    }).join(''):'<div class="sd-flow-list">'+SD_FLOWS.map(function(f){
      return '<button type="button" class="sd-flow" data-flow="'+f[0]+'" aria-pressed="'+(f[0]===choix)+'">'
        +'<span class="sd-flow-icon" aria-hidden="true">'+f[2]+'</span>'
        +'<span class="sd-flow-copy"><strong>'+f[0]+'</strong><small>'+f[1]+'</small></span></button>';
    }).join(''))
    +'</div><p class="sd-onboarding-status" role="status"></p></main>';
}

function stardustCelebration(p){
  return '<main class="sd-welcome-entry sd-celebration">'+constellationsStardust()
    +'<div class="sd-celebration-avatar">'+sdAvatar(p)+'</div>'
    +'<h1 role="status">Bienvenue, '+esc(p.sdNom)+' !</h1></main>';
}


document.addEventListener('pointerup',function(ev){
  if(!matchMedia('(prefers-reduced-motion: no-preference)').matches)return;
  var cible=ev.target.closest('button:not(:disabled), .sd-plan-links a, .sd-entry-profile, summary');
  if(!cible||!cible.closest('.stardust-home,.sd-entry,.sd-onboarding,.sd-welcome-entry'))return;
  cible.animate([{boxShadow:'0 0 0 2px #ffe9a7a0'},{boxShadow:'0 0 6px 4px #ffe9a700'}],{duration:180,easing:'ease-out'});
});
