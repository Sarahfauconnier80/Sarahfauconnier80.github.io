var BADGES_STARDUST=[
  {id:'coeur-tigre',em:'💛',nom:'Cœur de tigre',critere:'rattrapages',seuil:5},
  {id:'fusee',em:'🚀',nom:'Fusée',critere:'progres',seuil:3},
  {id:'oeil-lynx',em:'🔍',nom:'Œil de lynx',critere:'decodage',seuil:5},
  {id:'explorateur',em:'🧭',nom:'Explorateur',critere:'matieres',seuil:5},
  {id:'ninja-sac',em:'🎒',nom:'Ninja du sac',critere:'sac',seuil:5},
  {id:'force-interieure',em:'💎',nom:'Force intérieure',critere:'notions',seuil:5}
];
function noterEvenement(p,critere,id){
  if(!id)return;
  var evenements=p.sdEvenements||(p.sdEvenements={});
  var liste=evenements[critere]||(evenements[critere]=[]);
  if(!liste.includes(id))liste.push(id);
}
function nouveauxBadgesStardust(p){
  var evenements=p.sdEvenements||{};
  return BADGES_STARDUST.filter(function(b){
    if(p.badges.includes(b.id)||(evenements[b.critere]||[]).length<b.seuil)return false;
    p.badges.push(b.id);
    return true;
  });
}
function enregistrerEvenementStardust(critere,id){
  var p=lire();
  noterEvenement(p,critere,id);
  var badges=nouveauxBadgesStardust(p);
  ecrire(p);
  return badges;
}
function compterBadgesStardust(){return BADGES.length+BADGES_STARDUST.length;}
function cleNotion(it){
  if(!it.fid)return '';
  return it.fid+':'+(it.vkey||it.qi);
}
function erreursRestantes(racine){
  return Array.from(racine.erreurs).filter(function(origine){
    return !racine.corrigees.has(origine);
  });
}
function enregistrerTentative(S,it,bon){
  var origine=it.origine||it;
  if(S.mode!=='reprise'){
    if(!bon)S.racine.erreurs.add(origine);
    return;
  }
  if(!S.racine.reprises.has(origine)){
    S.racine.reprises.add(origine);
    S.etoilesReprise+=bon?8:2;
  }
  if(bon&&S.racine.erreurs.has(origine)&&!S.racine.corrigees.has(origine)){
    S.racine.corrigees.add(origine);
    S.corrections.push(origine);
  }
}
function sauvegarderArret(S){
  var p=lire(), avant=p.pts||0, bonnes=S.justes, erreurs=S.reponses.size-bonnes;
  var gain=bonnes*10+erreurs*2;
  if(S.mode==='x2'){
    gain*=2;
    if(p.x2===jour())gain=Math.round(gain*.15);
    else if(S.reponses.size)p.x2=jour();
  }
  if(S.mode==='champion')gain+=bonnes*10;
  gain+=S.bonusSerie||0;
  if(!memoriserCreditQuiz(p,S.id))return gainQuizDejaEnregistre(p);
  var regularite=crediterEtoiles(p,gain);
  ecrire(p);
  return {p:p,gagne:gain,avant:avant,neufs:[],regularite:regularite};
}

var SEUIL_REGULARITE=500;
function progressionJeton(p){
  return Number.isInteger(p.sdEtoilesJeton)&&p.sdEtoilesJeton>=0&&p.sdEtoilesJeton<SEUIL_REGULARITE?p.sdEtoilesJeton:0;
}
function crediterEtoiles(p,gain){
  p.pts=(p.pts||0)+gain;
  var cumul=progressionJeton(p)+gain;
  var jetons=Math.floor(cumul/SEUIL_REGULARITE);
  p.sdEtoilesJeton=cumul%SEUIL_REGULARITE;
  if(jetons)p.jetons=(p.jetons||0)+jetons;
  return jetons;
}
function memoriserCreditQuiz(p,id){
  if(!id)return true;
  var credits=p.sdCreditsQuiz||(p.sdCreditsQuiz=[]);
  if(credits.includes(id))return false;
  credits.push(id);
  return true;
}
function gainQuizDejaEnregistre(p){
  return {p:p,gagne:0,neufs:[],jeton:0,regularite:0,deja:true};
}
function annonceJetons(jeton,regularite,avecAcces){
  var total=(jeton||0)+(regularite||0);
  if(!total)return '';
  return '<div class="sd-resultat-jeton"><p role="status"><img src="assets/stardust-piece.svg" alt="" width="68" height="68"><strong>+'
    +total+' jeton'+(total>1?'s':'')+' !</strong></p>'
    +(regularite?'<p class="sd-jeton-detail">'+regularite+' de régularité</p>':'')
    +(avecAcces?'<button class="mini" id="allerJeux" type="button">Salle de jeux</button>':'')+'</div>';
}
