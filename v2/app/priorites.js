/* Toutes les lecons ne se revisent pas de la meme facon.
   Une lecon CUMULATIVE sert encore apres l'evaluation : le vocabulaire, la
   grammaire, la conjugaison, le calcul, les methodes, les prerequis. On
   l'entretient toute l'annee.
   Une lecon PONCTUELLE est faite pour une evaluation : une fois passee, elle
   part aux archives, sauf si le professeur la redemande ou si le chapitre en
   cours s'appuie dessus.
   Sans cette distinction, la repetition espacee fait remonter la digestion
   trois semaines apres le controle, a cote des vrais devoirs du lendemain. */

var MOTS_CUMULATIFS=/vocab|voca.?box|grammaire|conjugaison|verbes?\b|lexique|methode|méthode|calcul|arithm|fraction|symetr|symétr|orthograph|ponctuation|invariable|present|présent|passe compose|passé composé|imperatif|impératif/i;
var MATIERES_CUMULATIVES={ANG:1,ESP:1,MATH:1};

export function natureDe(meta){
  if(!meta)return 'ponctuel';
  if(meta.nature==='cumulatif'||meta.nature==='ponctuel')return meta.nature;
  var t=(meta.titre||'')+' '+(meta.chapitre||'')+' '+(meta.court||'');
  if(MOTS_CUMULATIFS.test(t))return 'cumulatif';
  if(MATIERES_CUMULATIVES[meta.matiere])return 'cumulatif';
  return 'ponctuel';
}
function jour(dec){
  var d=new Date(); if(dec)d.setDate(d.getDate()+dec);
  return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
}
export function joursAvant(date){
  if(!date)return null;
  return Math.round((new Date(date+'T12:00:00')-new Date(jour()+'T12:00:00'))/86400000);
}
/* Un chapitre ponctuel reste actif s'il est lie a un chapitre en cours, ou si
   le professeur l'a redemande (champ relance). */
function encoreDemande(meta,manifeste){
  if(meta.relance&&joursAvant(meta.relance)>=0)return true;
  var lies=(manifeste.fiches||[]).filter(function(f){
    return (f.lie||[]).indexOf(meta.id)>=0 && joursAvant(f.eval)>=0;
  });
  return lies.length>0;
}
/* Les trois etats du Plan du jour. */
export function etatDe(meta,manifeste){
  var n=joursAvant(meta.eval);
  if(n!==null&&n>=0)return 'a-preparer';
  if(natureDe(meta)==='cumulatif')return 'a-entretenir';
  if(encoreDemande(meta,manifeste))return 'a-entretenir';
  return 'archive';
}
/* Le controle d'incoherences : ce qui remonterait pour de mauvaises raisons,
   et ce qu'on perdrait de vue a tort. */
export function auditer(manifeste){
  var pbs=[];
  (manifeste.fiches||[]).forEach(function(f){
    var n=natureDe(f), e=etatDe(f,manifeste), j=joursAvant(f.eval);
    if(n==='cumulatif'&&e==='archive')
      pbs.push([f.id,'cumulatif mais archive']);
    if(n==='ponctuel'&&j!==null&&j<-21&&e==='a-entretenir')
      pbs.push([f.id,'ponctuel, evaluation passee depuis '+(-j)+' jours, toujours actif']);
    if(f.eval&&!/^\d{4}-\d{2}-\d{2}$/.test(f.eval))
      pbs.push([f.id,'date d evaluation mal formee : '+f.eval]);
    if(f.devoir&&!f.eval)
      pbs.push([f.id,'champ devoir sans champ eval : la date ne sera pas lue']);
  });
  return pbs;
}
