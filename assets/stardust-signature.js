function vueAccueil(){
  stopVoix();
  var p=lire(), phrase=motDuJour();
  APP.innerHTML='<main class="sd-signature-c"><header class="sd-signature-top">'
    +'<div class="stardust-brand"><img src="assets/logo.svg" alt=""><span>brainer.<small>Apprends. Kiffe. Rayonne.</small></span></div>'
    +'<a class="sd-back" href="#qui">Paramètres</a></header>'
    +'<section class="sd-signature-bonjour"><button type="button" class="sd-signature-avatar" aria-label="Choisir mon avatar">'+sdAvatar(p)+'</button>'
    +'<div><h1>Hello, '+esc(nomProfil(p,QUI))+' !</h1><p>« '+esc(phrase[0])+' » <cite>'+esc(phrase[1])+'</cite></p></div></section>'
    +'<div class="sd-signature-compteurs" aria-label="Mes compteurs">'
    +stardustMetric('⭐',p.pts.toLocaleString('fr-FR'),'Étoiles')
    +stardustMetric('🔥',p.flammes||0,'Flammes')
    +stardustMetric('🪙',p.jetons||0,'Jetons')+'</div>'
    +'<nav aria-label="Mes espaces" class="sd-signature-choix">'
    +'<a class="sd-signature-porte apprendre" href="#je-revise"><div><strong>Je révise</strong><small>Learning</small></div>'
    +'<img src="assets/stardust-art/signature-cerveau.webp" width="90" height="90" alt=""></a>'
    +'<a class="sd-signature-porte bulle" href="#glow"><div><strong>Ma bulle</strong><small>Mon espace intérieur</small></div>'
    +'<img src="assets/stardust-art/signature-cristal.webp" width="90" height="90" alt=""></a></nav>'+carteScapin(p,'sd-signature-scapin',true)+'</main>';
  APP.querySelector('.sd-signature-avatar').onclick=function(){go('#personnaliser');};
  window.scrollTo(0,0);
}
