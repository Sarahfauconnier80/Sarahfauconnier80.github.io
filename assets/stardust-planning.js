var JOURS_PLANNING=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];

function datePlanning(iso){
  if(typeof iso!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(iso))return null;
  var date=new Date(iso+'T00:00:00Z');
  return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===iso?date:null;
}
function decalerPlanning(iso,n){
  var date=datePlanning(iso);
  date.setUTCDate(date.getUTCDate()+n);
  return date.toISOString().slice(0,10);
}
function jourPlanning(iso){return (datePlanning(iso).getUTCDay()+6)%7+1;}
function semainePlanning(iso){
  var jeudi=datePlanning(decalerPlanning(iso,4-jourPlanning(iso)));
  var annee=Date.UTC(jeudi.getUTCFullYear(),0,1);
  return Math.floor((jeudi.getTime()-annee)/604800000)+1;
}
function paritePlanning(iso){return semainePlanning(iso)%2?'impaire':'paire';}
function dateCourtePlanning(iso){
  return datePlanning(iso).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'short',timeZone:'UTC'});
}

function lirePlanning(){
  try{
    var p=JSON.parse(localStorage.getItem(CLE()+':planning'));
    if(p&&Array.isArray(p.cours)&&Array.isArray(p.vacances))return p;
  }catch(e){}
  return {cours:[],vacances:[],groupe:''};
}
function ecrirePlanning(p){localStorage.setItem(CLE()+':planning',JSON.stringify(p));}
function estVacancePlanning(p,iso){
  return p.vacances.some(function(v){return iso>=v.debut&&iso<=v.fin;});
}
function coursPlanning(p,iso){
  if(estVacancePlanning(p,iso))return [];
  var jourScolaire=jourPlanning(iso), parite=paritePlanning(iso);
  return p.cours.filter(function(c){
    return c.jour===jourScolaire&&(c.parite==='toutes'||c.parite===parite)&&(!p.groupe||!c.groupe||c.groupe===p.groupe);
  }).sort(function(a,b){return a.debut.localeCompare(b.debut)||a.fin.localeCompare(b.fin);});
}
function coursValidePlanning(c){
  var heure=/^([01]\d|2[0-3]):[0-5]\d$/;
  if(!c||!Array.isArray(MATIERES_STARDUST[c.matiere])||!Number.isInteger(c.jour)||c.jour<1||c.jour>7
    ||!heure.test(c.debut)||!heure.test(c.fin)||c.debut>=c.fin
    ||!['toutes','paire','impaire'].includes(c.parite)||!['','1','2'].includes(c.groupe))return null;
  return {jour:c.jour,matiere:c.matiere,debut:c.debut,fin:c.fin,parite:c.parite,groupe:c.groupe};
}
function vacancesValidesPlanning(v){
  return v&&datePlanning(v.debut)&&datePlanning(v.fin)&&v.debut<=v.fin?{debut:v.debut,fin:v.fin}:null;
}
function optionsPlanning(valeurs,choix){
  return valeurs.map(function(v){return '<option value="'+v[0]+'"'+(String(choix)===String(v[0])?' selected':'')+'>'+v[1]+'</option>';}).join('');
}
function champPlanning(nom,contenu){
  return '<label><span>'+nom+'</span>'+contenu+'</label>';
}
function boutonPlanning(texte,id){
  return '<button type="button" class="sd-back" id="'+id+'">'+texte+'</button>';
}
function entetePlanning(titre,contenu){
  return '<main class="sd-school-tool"><a class="sd-back" href="#je-revise">← Je révise</a><h1>'+titre+'</h1>'+contenu+'</main>';
}
function raccourciPlanning(){
  return '<div class="sd-school-shortcut sd-school-shortcuts"><span class="sd-calendar-icon" aria-hidden="true">▦</span>'
    +'<div><a class="sd-cartable-link" href="#cartable">Je fais mon sac pour demain</a>'
    +'<a class="sd-planning-link" href="#emploi-du-temps">Mon emploi du temps <small> · Semaine '+paritePlanning(jour())+'</small></a></div></div>';
}

function listeJourPlanning(p,iso){
  var cours=coursPlanning(p,iso), fin='';
  var h='<section class="sd-planning-day"><h2>'+dateCourtePlanning(iso)+'</h2>';
  if(!cours.length)return h+'<p>'+(estVacancePlanning(p,iso)?'Vacances':'Aucun cours renseigné')+'</p></section>';
  return h+'<ul>'+cours.map(function(c){
    var libre=fin&&c.debut>fin?'<li class="sd-planning-gap">'+fin+' – '+c.debut+' · Libre</li>':'';
    if(c.fin>fin)fin=c.fin;
    return libre+'<li class="sd-planning-course" style="--sd-school-color:'+couleurScolaire(c.matiere,c.groupe)+'">'
      +'<span>'+c.debut+' – '+c.fin+'</span><strong>'+MATIERES_STARDUST[c.matiere][0]
      +(c.groupe?' · Groupe '+c.groupe:'')+'</strong></li>';
  }).join('')+'</ul></section>';
}

function vuePlanning(iso,vue){
  stopVoix();
  var p=lirePlanning();
  iso=datePlanning(iso)?iso:jour();
  vue=vue==='jour'?'jour':'semaine';
  var debut=vue==='semaine'?decalerPlanning(iso,1-jourPlanning(iso)):iso;
  var jours=Array.from({length:vue==='semaine'?7:1},function(_,i){return decalerPlanning(debut,i);});
  APP.innerHTML=entetePlanning('Mon emploi du temps',
    '<p>Semaine '+semainePlanning(iso)+' · '+paritePlanning(iso)+'</p>'
    +'<div class="sd-planning-controls">'+boutonPlanning('←','sdPlanningAvant')
    +champPlanning('Date','<input id="sdPlanningDate" type="date" value="'+iso+'">')
    +boutonPlanning('→','sdPlanningApres')+'</div>'
    +'<div class="sd-planning-controls">'+champPlanning('Vue','<select id="sdPlanningVue">'+optionsPlanning([['jour','Jour'],['semaine','Semaine']],vue)+'</select>')
    +champPlanning('Groupe','<select id="sdPlanningGroupe">'+optionsPlanning([['','Tous'],['1','Groupe 1'],['2','Groupe 2']],p.groupe)+'</select>')+'</div>'
    +'<p class="sd-planning-status" role="status"></p><div class="sd-planning-days">'
    +jours.map(function(d){return listeJourPlanning(p,d);}).join('')+'</div>'
    +boutonPlanning('Modifier mon planning','sdPlanningModifier'));
  document.getElementById('sdPlanningDate').onchange=function(){if(datePlanning(this.value))vuePlanning(this.value,vue);};
  document.getElementById('sdPlanningVue').onchange=function(){vuePlanning(iso,this.value);};
  document.getElementById('sdPlanningAvant').onclick=function(){vuePlanning(decalerPlanning(iso,vue==='semaine'?-7:-1),vue);};
  document.getElementById('sdPlanningApres').onclick=function(){vuePlanning(decalerPlanning(iso,vue==='semaine'?7:1),vue);};
  document.getElementById('sdPlanningModifier').onclick=function(){editerPlanning(iso,vue);};
  document.getElementById('sdPlanningGroupe').onchange=function(){
    p.groupe=this.value;
    try{ecrirePlanning(p);vuePlanning(iso,vue);}
    catch(e){APP.querySelector('[role=status]').textContent='Impossible d’enregistrer ce groupe.';}
  };
}

function editerPlanning(iso,vue,index){
  var p=lirePlanning(), c=p.cours[index]||{jour:jourPlanning(iso),parite:'toutes',groupe:''};
  var jours=JOURS_PLANNING.map(function(j,i){return [i+1,j];});
  var matieres=Object.keys(MATIERES_STARDUST).map(function(m){return [m,MATIERES_STARDUST[m][0]];});
  APP.innerHTML=entetePlanning('Modifier mon planning',
    '<p>Enregistré uniquement sur cet appareil, pour ce profil.</p>'
    +boutonPlanning('← Retour au planning','sdPlanningRetour')
    +'<form id="sdCoursForm" class="sd-planning-form"><h2>'+(index===undefined?'Ajouter un cours':'Modifier le cours')+'</h2>'
    +champPlanning('Matière','<select name="matiere">'+optionsPlanning(matieres,c.matiere)+'</select>')
    +champPlanning('Jour','<select name="jour">'+optionsPlanning(jours,c.jour)+'</select>')
    +champPlanning('Début','<input type="time" name="debut" value="'+(c.debut||'')+'" required>')
    +champPlanning('Fin','<input type="time" name="fin" value="'+(c.fin||'')+'" required>')
    +champPlanning('Semaine','<select name="parite">'+optionsPlanning([['toutes','Toutes'],['paire','Paire'],['impaire','Impaire']],c.parite)+'</select>')
    +champPlanning('Groupe','<select name="groupe">'+optionsPlanning([['','Tous'],['1','Groupe 1'],['2','Groupe 2']],c.groupe)+'</select>')
    +'<button class="sd-back" type="submit">Enregistrer le cours</button></form>'
    +'<ul class="sd-planning-edit-list">'+p.cours.map(function(c,i){
      return '<li><span>'+JOURS_PLANNING[c.jour-1]+' '+c.debut+' · '+MATIERES_STARDUST[c.matiere][0]+'</span>'
        +'<button type="button" class="sd-back" data-edit-course="'+i+'">Modifier</button>'
        +'<button type="button" class="sd-back" data-remove-course="'+i+'">Supprimer</button></li>';
    }).join('')+'</ul>'
    +'<form id="sdVacancesForm" class="sd-planning-form"><h2>Vacances et jours sans cours</h2>'
    +champPlanning('Du','<input type="date" name="debut" required>')+champPlanning('Au','<input type="date" name="fin" required>')
    +'<button class="sd-back" type="submit">Ajouter la période</button></form>'
    +'<ul class="sd-planning-edit-list">'+p.vacances.map(function(v,i){
      return '<li><span>'+dateCourtePlanning(v.debut)+' – '+dateCourtePlanning(v.fin)+'</span>'
        +'<button type="button" class="sd-back" data-remove-vacance="'+i+'">Supprimer</button></li>';
    }).join('')+'</ul>'
    +champPlanning('Importer un planning JSON','<input id="sdPlanningImport" type="file" accept=".json,application/json">')
    +'<p class="sd-planning-status" role="status"></p>');
  var ecran=APP.firstElementChild, statut=APP.querySelector('[role=status]');
  var cleProfil=CLE();
  function sauvegarder(){
    try{ecrirePlanning(p);editerPlanning(iso,vue);}
    catch(e){statut.textContent='Impossible d’enregistrer le planning.';}
  }
  document.getElementById('sdPlanningRetour').onclick=function(){vuePlanning(iso,vue);};
  document.getElementById('sdCoursForm').onsubmit=function(e){
    e.preventDefault();
    var valeurs=Object.fromEntries(new FormData(this));
    valeurs.jour=Number(valeurs.jour);
    var c=coursValidePlanning(valeurs);
    if(!c){statut.textContent='Vérifie les horaires du cours.';return;}
    if(index===undefined)p.cours.push(c);
    else p.cours[index]=c;
    sauvegarder();
  };
  document.getElementById('sdVacancesForm').onsubmit=function(e){
    e.preventDefault();
    var v=vacancesValidesPlanning(Object.fromEntries(new FormData(this)));
    if(!v){statut.textContent='Vérifie les dates de la période.';return;}
    p.vacances.push(v);sauvegarder();
  };
  APP.querySelectorAll('[data-edit-course]').forEach(function(b){
    b.onclick=function(){editerPlanning(iso,vue,Number(b.dataset.editCourse));};
  });
  APP.querySelectorAll('[data-remove-course],[data-remove-vacance]').forEach(function(b){
    b.onclick=function(){
      if(b.hasAttribute('data-remove-course'))p.cours.splice(Number(b.dataset.removeCourse),1);
      else p.vacances.splice(Number(b.dataset.removeVacance),1);
      sauvegarder();
    };
  });
  document.getElementById('sdPlanningImport').onchange=async function(){
    var fichier=this.files[0];
    if(!fichier)return;
    try{
      if(fichier.size>262144)throw new Error();
      var v=JSON.parse(await fichier.text());
      if(!ecran.isConnected||CLE()!==cleProfil)return;
      if(!v||!Array.isArray(v.cours)||(v.vacances!==undefined&&!Array.isArray(v.vacances)))throw new Error();
      var cours=v.cours.map(coursValidePlanning), vacances=(v.vacances||[]).map(vacancesValidesPlanning);
      if(cours.includes(null)||vacances.includes(null))throw new Error();
      function fusionner(a,b){
        return Array.from(new Map(a.concat(b).map(function(x){return [JSON.stringify(x),x];})).values());
      }
      p.cours=fusionner(p.cours,cours);p.vacances=fusionner(p.vacances,vacances);
      sauvegarder();
    }catch(e){if(ecran.isConnected)statut.textContent='Fichier JSON invalide. Le planning reste inchangé.';}
  };
}

function prochainJourScolaire(p,depuis){
  if(!p.cours.length)return null;
  var date=depuis;
  for(var i=0;i<370;i++){
    date=decalerPlanning(date,1);
    var cours=coursPlanning(p,date);
    if(cours.length)return {date:date,cours:cours};
  }
  return null;
}

function vueCartable(){
  stopVoix();
  var p=lirePlanning(), prochain=prochainJourScolaire(p,jour());
  var h='<a class="sd-back" href="#emploi-du-temps">Mon emploi du temps</a>';
  if(!prochain){
    APP.innerHTML=entetePlanning('Mon cartable',h+'<p>Aucun prochain cours renseigné.</p>');
    return;
  }
  var matieres=Array.from(new Set(prochain.cours.map(function(c){return c.matiere;})));
  var cle=CLE()+':cartable:'+prochain.date;
  var coches=[];
  try{
    var valeurs=JSON.parse(localStorage.getItem(cle));
    if(Array.isArray(valeurs))coches=valeurs;
  }catch(e){}
  h+='<p>'+dateCourtePlanning(prochain.date)+' · Semaine '+paritePlanning(prochain.date)+'</p>'
    +'<div class="sd-cartable-list">'+matieres.map(function(code){
      return '<label class="sd-cartable-item" style="--sd-school-color:'+couleurScolaire(code,p.groupe)+'">'
        +'<input type="checkbox" value="'+code+'"'+(coches.includes(code)?' checked':'')+'>'
        +'<span>'+MATIERES_STARDUST[code][0]+'</span></label>';
    }).join('')+'</div><p class="sd-cartable-status" role="status"></p>';
  APP.innerHTML=entetePlanning('Mon cartable',h);
  var liste=APP.querySelector('.sd-cartable-list'), statut=APP.querySelector('[role=status]');
  liste.onchange=function(e){
    var choix=Array.from(liste.querySelectorAll('input:checked'),function(b){return b.value;});
    try{
      localStorage.setItem(cle,JSON.stringify(choix));
      if(choix.length===matieres.length){
        var badges=enregistrerEvenementStardust('sac',prochain.date);
        statut.textContent=badges.length?badges[0].em+' '+badges[0].nom:encouragementFlow('bon');
      }else statut.textContent='';
    }catch(err){
      e.target.checked=!e.target.checked;
      statut.textContent='Impossible d’enregistrer la case.';
    }
  };
}

function rituelCartable(){
  var maintenant=new Date(), semaine=maintenant.getDay();
  if(semaine!==0&&semaine!==6&&maintenant.getHours()<16)return '';
  if(!prochainJourScolaire(lirePlanning(),jour()))return '';
  return '<details class="sd-school-ritual"><summary>Un petit pas à la fois</summary>'
    +'<p>Regarde le premier cours. Prépare une matière à la fois.</p></details>';
}
