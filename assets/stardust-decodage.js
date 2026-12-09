var MISSIONS_DECODAGE=[
  {
    theme:'SVT', question:'Quels sont les <mark>besoins</mark> des <mark>muscles</mark> ?',
    invite:'Quelle suite complète la réponse ?',
    debut:'Les <mark>muscles</mark> ont <mark>besoin</mark> de…',
    choix:['glucose et dioxygène','dioxyde de carbone seul','lumière'],
    solution:0, conseil:'Reprends les mots de la question, puis ajoute ce que le cours indique.'
  },
  {
    theme:'Sport', question:'<mark>Cite</mark> deux <mark>sports</mark> qui se jouent avec un ballon.',
    invite:'Quelle réponse respecte la consigne ?',
    debut:'Deux <mark>sports</mark> avec un <mark>ballon</mark> :',
    choix:['football et basket','football','course et natation'],
    solution:0, conseil:'Citer, c’est donner les éléments demandés. Vérifie le nombre.'
  },
  {
    theme:'Animaux', question:'<mark>Compare</mark> le <mark>poisson</mark> et le <mark>dauphin</mark>.',
    invite:'Quelle amorce aide à comparer ?',
    debut:'Le <mark>poisson</mark> et le <mark>dauphin</mark>…',
    choix:['vivent dans l’eau, mais le dauphin respire en surface','sont des animaux','ont le même mode de respiration'],
    solution:0, conseil:'Donne un point commun et une différence.'
  },
  {
    theme:'Musique', question:'<mark>Calcule</mark> le nombre de <mark>temps</mark> de 3 mesures à 4 temps.',
    invite:'Quel calcul utiliser ?',
    debut:'<mark>3 mesures</mark> de <mark>4 temps</mark> :',
    choix:['3 × 4','3 + 4','4 − 3'],
    solution:0, conseil:'Le même nombre de temps se répète. Multiplie, puis écris l’unité.'
  },
  {
    theme:'Culture générale', question:'<mark>Décris</mark> le trajet de l’<mark>eau</mark> quand une flaque sèche.',
    invite:'Quelle suite décrit ce qui se passe ?',
    debut:'L’<mark>eau</mark> de la flaque…',
    choix:['s’évapore et passe dans l’air','se transforme en sable','se met à bouillir'],
    solution:0, conseil:'Pour décrire, dis ce qui change. Utilise des mots précis.'
  }
];

function aideDecodage(question){
  var mot=(question||'').trim().match(/^(justifier|justifie|citer|cite|décrire|décris|comparer|compare|déduire|déduis|calculer|calcule|expliquer|explique|argumenter|argumente)\b/i);
  var conseils={
    justi:'Écris ce que tu affirmes, puis ajoute une raison ou une preuve.',
    cite:'Donne les éléments demandés. Vérifie leur nombre.',
    citer:'Donne les éléments demandés. Vérifie leur nombre.',
    décr:'Nomme ce que tu observes, puis précise un détail.',
    comp:'Cherche un point commun et une différence.',
    dédu:'Pars des indices, puis écris ce que tu en conclus.',
    calc:'Repère les nombres utiles, choisis l’opération et vérifie l’unité.',
    expl:'Reprends les mots utiles et explique comment ou pourquoi.',
    argu:'Donne ton idée et appuie-la avec un exemple.'
  };
  if(!mot)return '';
  var cle=mot[0].toLowerCase().slice(0,4);
  return '<details class="sd-decodage-aide"><summary>Un indice</summary><p>'+conseils[cle]
    +'</p></details>';
}

function vueDecodage(index){
  stopVoix();
  var i=Number.isInteger(index)?index:0, mission=MISSIONS_DECODAGE[i];
  var premier=mission.question;
  APP.innerHTML=entetePlanning('Mission Décodage',
    '<section class="sd-decodage" aria-labelledby="sdMissionQuestion"><h2 id="sdMissionQuestion">'+mission.theme+'</h2>'
    +'<div class="sd-decodage-steps"><div><strong>▰ Je surligne</strong><p id="sdMissionQuestionText">'+premier+'</p></div>'
    +'<div><strong>↪ Je reprends</strong><p>'+mission.debut+'</p></div>'
    +'<div><strong>✎ Je complète</strong><p>'+mission.invite+'</p><div class="sd-decodage-choices">'
    +melange(mission.choix.map(function(o,j){return {o:o,j:j};})).map(function(o){
      return '<button type="button" class="sd-back" data-mission-reponse="'+o.j+'">'+esc(o.o)+'</button>';
    }).join('')
    +'</div></div><div><strong>✓ Je relis</strong><p>'+mission.conseil+'</p></div></div>'
    +'<p id="sdMissionFeedback" role="status"></p><div class="sd-decodage-nav">'
    +boutonPlanning('Écouter','sdMissionLire')+boutonPlanning('Autre exercice','sdMissionSuivante')
    +'</div></section>');
  var feedback=document.getElementById('sdMissionFeedback');
  APP.querySelectorAll('[data-mission-reponse]').forEach(function(b){
    b.onclick=function(){
      var bon=Number(b.dataset.missionReponse)===mission.solution;
      feedback.textContent=encouragementFlow(bon?'bon':'essai');
      if(!bon)return;
      var badges=enregistrerEvenementStardust('decodage','mission-'+i);
      b.classList.add('sd-mission-correct');
      APP.querySelectorAll('[data-mission-reponse]').forEach(function(c){c.disabled=true;});
      feedback.textContent+=' '+txt(mission.debut).replace(/…$/,'')+' '+mission.choix[mission.solution]+'.';
      if(badges.length)feedback.textContent+=' '+badges[0].em+' '+badges[0].nom+' !';
    };
  });
  var lireMission=document.getElementById('sdMissionLire');
  if(VOIX){
    lireMission.onclick=function(){dire(txt(premier)+' '+txt(mission.debut)+' '+mission.invite,lireMission,'fr-FR');};
  }else lireMission.remove();
  document.getElementById('sdMissionSuivante').onclick=function(){vueDecodage((i+1)%MISSIONS_DECODAGE.length);};
}
