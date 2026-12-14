/* Lecture a voix haute.
   En francais : la voix du navigateur suffit.
   En anglais et en espagnol : on ne parle QUE si le telephone a une vraie
   voix de cette langue installee. Sinon le bouton n'apparait pas. Une
   prononciation fausse apprise est plus difficile a corriger que pas de son
   du tout. */
var LANGUE={ANG:'en',ESP:'es',FR:'fr',MATH:'fr',SVT:'fr',PC:'fr',HIST:'fr',GEO:'fr',EMC:'fr',MUS:'fr',TECH:'fr'};

export function codeLangue(matiere){return LANGUE[matiere]||'fr';}
export function voixDe(code){
  if(!window.speechSynthesis)return null;
  var v=window.speechSynthesis.getVoices()||[];
  var re=new RegExp('^'+code+'(-|$)','i');
  return v.filter(function(x){return re.test(x.lang);})
          .sort(function(a,b){return (b.localService?1:0)-(a.localService?1:0);})[0]||null;
}
export function lectureDisponible(matiere){
  var c=codeLangue(matiere);
  if(!window.speechSynthesis)return false;
  if(c==='fr')return true;
  return !!voixDe(c);
}
export function lire(texte,matiere){
  if(!window.speechSynthesis)return;
  var c=codeLangue(matiere), v=voixDe(c);
  if(c!=='fr'&&!v)return;
  window.speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(texte);
  if(v){u.voice=v;u.lang=v.lang;}else u.lang='fr-FR';
  u.rate=0.95;
  window.speechSynthesis.speak(u);
}
export function stop(){if(window.speechSynthesis)window.speechSynthesis.cancel();}
/* la liste des voix arrive parfois apres le premier appel. */
export function quandLesVoixArrivent(f){
  if(!window.speechSynthesis)return;
  if((window.speechSynthesis.getVoices()||[]).length)f();
  window.speechSynthesis.addEventListener('voiceschanged',f);
}
