function voixFrLocales(){
  return VOIX?speechSynthesis.getVoices().filter(function(v){return v.localService&&/^fr(?:[-_]|$)/i.test(v.lang);}):[];
}
function reglagesVoix(){
  var conf=lire().sdVoix||{};
  return {voix:conf.voix||'',debit:[.75,.9,1,1.1].includes(conf.debit)?conf.debit:.9};
}
function voixLocaleChoisie(conf){
  var voix=voixFrLocales();
  return voix.find(function(v){return v.voiceURI===conf.voix;})||voix[0];
}
function brancherReglagesVoix(){
  var section=APP.querySelector('.sd-audio-settings');
  if(!section)return;
  var conf=reglagesVoix(), choix=section.querySelector('select'), debit=section.querySelector('[name=debit]');
  var essai=section.querySelector('.lire'), statut=section.querySelector('[role=status]');
  debit.value=conf.debit;
  function actualiser(){
    var disponibles=voixFrLocales();
    choix.options.length=0;
    choix.add(new Option('Voix de l’appareil',''));
    disponibles.forEach(function(v){choix.add(new Option(v.name,v.voiceURI));});
    choix.value=disponibles.some(function(v){return v.voiceURI===conf.voix;})?conf.voix:'';
    section.querySelector('fieldset').disabled=!disponibles.length;
    statut.textContent=disponibles.length?'':'Pas de voix française locale détectée.';
  }
  choix.onchange=function(){conf.voix=choix.value;};
  debit.onchange=function(){conf.debit=Number(debit.value);};
  essai.onclick=function(){dire('Bonjour. Prends ton temps. Chaque cerveau est un univers.',essai,'fr-FR',conf,true);};
  section.onsubmit=function(e){
    e.preventDefault();
    var p=lire();
    p.sdVoix=conf;
    ecrire(p);
    statut.textContent='Voix enregistrée.';
  };
  suivreVoixLocales(section,actualiser);
}
function brancherAudioGlow(panneau,texte){
  var bouton=panneau.querySelector('[data-glow-audio]');
  if(!bouton||!VOIX)return;
  function actualiser(){bouton.hidden=!voixFrLocales().length;}
  bouton.onclick=function(){dire(texte,bouton,'fr-FR',reglagesVoix(),true);};
  suivreVoixLocales(bouton,actualiser);
}

var suivisVoixLocales=[];
var suiviVoixActif=false;
function suivreVoixLocales(element,actualiser){
  if(VOIX){
    if(!suiviVoixActif){
      speechSynthesis.addEventListener('voiceschanged',function(){
        suivisVoixLocales=suivisVoixLocales.filter(function(s){return s.element.isConnected;});
        suivisVoixLocales.forEach(function(s){s.actualiser();});
      });
      suiviVoixActif=true;
    }
    suivisVoixLocales=suivisVoixLocales.filter(function(s){return s.element.isConnected;});
    suivisVoixLocales.push({element:element,actualiser:actualiser});
  }
  actualiser();
}
