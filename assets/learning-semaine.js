var CHAPITRES_SEMAINE=['math-fractions','math-c3','math-symetrie','fr-theatre','ang-christmas'];
function estRevisionSemaine(id){return CHAPITRES_SEMAINE.includes(id);}
function titreRevisionSemaine(meta){return nomMat(meta.matiere)+(estRevisionSemaine(meta.id)?' · 5e':'');}

function ideesRevisionSemaine(id){
  return {
    'math-fractions':['Même nombre de parts égales : compare les parts prises.','Simplifier : même division en haut et en bas.'],
    'math-c3':['Un nombre premier possède exactement deux diviseurs positifs.','1 n’est pas premier ; 2 est le seul nombre premier pair.'],
    'math-symetrie':['O est le milieu du segment qui relie un point et son image.','Pense à un demi-tour autour de O.'],
    'ang-christmas':['Canada : décembre en hiver. Australia : décembre en été.','CAN + base verbale : We can swim. We can’t swim. Can you swim?']
  }[id];
}
function estLearningBChapitre(id){
  return id!==PILOTE_LEARNING&&id!=='ang-c4'&&MAN.fiches.some(function(f){return f.id===id;});
}
/* Une consigne de devoir n'est pas une leçon. « Pour vendredi, finir l'exercice 1
   p. 51 » n'apprend rien : si on la met dans « À retenir », l'enfant ouvre sa
   révision et ne trouve aucun cours. On la reconnaît et on l'écarte. */
function estConsigneDevoir(t){
  return /^\s*(pour\s+(le\s+)?(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|demain)|devoir|travail\s+à\s+faire|à\s+faire\s+pour)\b/i.test(t)
      || /(exercice|ex\.)\s*\d|p\.\s*\d|page\s*\d|manuel|workbook|cahier/i.test(t);
}
function lignesCourtes(liste,combien){
  var out=[];
  (liste||[]).forEach(function(x){
    if(out.length>=combien)return;
    var t=txt(String(x)).replace(/\s+/g,' ').trim();
    if(!t||t.length<12||estConsigneDevoir(t))return;
    if(t.length>150)t=t.slice(0,147).replace(/\s+\S*$/,'')+'…';
    out.push(t);
  });
  return out;
}
/* Ce que l'enfant doit retenir, pris dans la fiche elle-même, dans cet ordre :
   les repères rédigés à la main, puis les repères du chapitre, puis les mémos,
   puis les phrases du cours. L'essentiel ne sert qu'en dernier recours, et
   jamais quand c'est une consigne de devoir. Aucune fiche ne peut plus s'ouvrir
   sur une page vide. */
/* Le bloc « Travail à faire pour jeudi » du cahier de texte n'est pas une
   leçon. Il reste affiché, mais toujours en dernier : l'enfant ouvre sa fiche
   sur ce qu'il doit comprendre, pas sur la liste des exercices à finir.
   On garde l'indice d'origine, parce que les repères et les mémos épinglés
   pointent dessus. */
function ordreCours(cours){
  var lecon=[],devoirs=[];
  (cours||[]).forEach(function(pa,i){
    (estConsigneDevoir(txt(String(pa&&pa.titre||'')))?devoirs:lecon).push({pa:pa,i:i});
  });
  return lecon.concat(devoirs);
}
function resumeSourceLearning(meta,d){
  var choisi=ideesRevisionSemaine(meta.id);
  if(choisi)return choisi;

  var reperes=[];
  (d.reperes||[]).forEach(function(r){
    if(!Array.isArray(r))return;
    var titre=txt(String(r[0]||'')).trim();
    var v=r[1];
    if(Array.isArray(v)){
      var paires=v.filter(function(x){return Array.isArray(x)&&x[0]&&x[1];})
                  .slice(0,3)
                  .map(function(x){return txt(String(x[0]))+' : '+txt(String(x[1]));});
      if(paires.length)reperes.push((titre?titre+' · ':'')+paires.join(' · '));
    } else if(typeof v==='string'&&v.trim()){
      reperes.push((titre?titre+' : ':'')+txt(v));
    }
  });
  var idees=lignesCourtes(reperes,2);

  if(idees.length<2){
    idees=idees.concat(lignesCourtes((d.memos||[]).map(function(m){
      return Array.isArray(m)?(txt(String(m[0]))+' : '+txt(String(m[1]||'')).replace(/<br>/g,' ')):String(m);
    }),2-idees.length));
  }
  if(idees.length<2){
    var duCours=[];
    (d.cours||[]).forEach(function(c){
      /* une partie « Travail à faire pour jeudi » est une liste de devoirs,
         pas une leçon : on ne pioche jamais dedans. */
      if(c&&estConsigneDevoir(txt(String(c.titre||''))))return;
      (c&&c.items||[]).forEach(function(i){duCours.push(i);});
    });
    idees=idees.concat(lignesCourtes(duCours,2-idees.length));
  }
  if(!idees.length){
    var essentiel=typeof d.essentiel==='string'?txt(d.essentiel).trim():'';
    if(essentiel&&!estConsigneDevoir(essentiel))
      idees=(essentiel.match(/[^.!?]+[.!?]?/g)||[essentiel]).slice(0,2).map(function(x){return x.trim();});
  }
  if(!idees.length)idees=(d.cours||[]).slice(0,2).map(function(c){return c.titre;}).filter(Boolean);
  return idees;
}
function cartesSourceLearning(d){
  var lexique=(d.lexique||[]).filter(function(x){return typeof x[0]==='string'&&typeof x[1]==='string';});
  if(lexique.length)return lexique.slice(0,6);
  return (d.cours||[]).filter(function(c){return c.items&&c.items.length;}).slice(0,5).map(function(c){return [c.titre,c.items[0]];});
}
function schemaSemaine(id){
  if(id==='math-fractions')return '<figure class="lb-schema-semaine"><svg width="288" height="70" viewBox="0 0 288 70" aria-hidden="true">'
    +'<path fill="#dceaf8" d="M56 3h168v24H56zm0 38h168v24H56z"/><path fill="#7052a0" d="M56 3h126v24H56zm0 38h126v24H56z"/>'
    +'<path stroke="#342950" fill="none" d="M56 3h168v24H56zM56 41h168v24H56zM98 3v24m42-24v24m42-24v24M77 41v24m21-24v24m21-24v24m21-24v24m21-24v24m21-24v24m21-24v24"/>'
    +'<g fill="#342950" font-size="15"><text x="4" y="20">3/4</text><text x="4" y="59">6/8</text></g></svg>'
    +'<figcaption>Deux barres de même longueur : 3 parts sur 4 et 6 parts sur 8 représentent la même quantité.</figcaption></figure>';
  if(id==='svt-digestion')return '<figure class="lb-schema-semaine"><svg viewBox="0 0 288 250" width="288" height="250" role="img" aria-label="Le trajet des aliments, de la bouche a l anus">'
    +'<path fill="none" stroke="#c9b8e8" stroke-width="13" stroke-linecap="round" d="M96 22v52"/>'
    +'<path fill="#f0e6fb" stroke="#8a6cc4" stroke-width="2" d="M78 78h44c14 0 22 12 20 26-2 13-12 20-26 20H86c-10 0-16-8-15-18z"/>'
    +'<path fill="none" stroke="#8a6cc4" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d="M96 128c28 0 28 16 0 16s-28 16 0 16 28 16 0 16 28 16 0 16"/>'
    +'<path fill="none" stroke="#6b46a8" stroke-width="11" stroke-linejoin="round" d="M66 118v86h74v-86"/>'
    +'<path fill="none" stroke="#6b46a8" stroke-width="11" stroke-linecap="round" d="M66 204v22"/>'
    +'<circle cx="96" cy="20" r="9" fill="#6b46a8"/>'
    +'<g font-size="12" fill="#2e1a47">'
    +'<text x="116" y="24">1 · la bouche</text>'
    +'<text x="116" y="56">2 · l’œsophage</text>'
    +'<text x="156" y="98">3 · l’estomac</text>'
    +'<text x="150" y="150">4 · l’intestin grêle</text>'
    +'<text x="150" y="196">5 · le gros intestin</text>'
    +'<text x="86" y="232">6 · l’anus</text></g></svg>'
    +'<figcaption>Les aliments descendent de la bouche à l’anus. Le foie et le pancréas ne sont pas traversés.</figcaption></figure>';
  if(id==='math-symetrie')return '<figure class="lb-schema-semaine"><svg width="288" height="69" viewBox="0 0 288 69" aria-hidden="true">'
    +'<path stroke="#7052a0" stroke-width="2" d="M46 51 242 17"/><g fill="#342950"><circle cx="46" cy="51" r="4"/><circle cx="144" cy="34" r="4"/><circle cx="242" cy="17" r="4"/>'
    +'<text x="33" y="36">A</text><text x="149" y="48">O</text><text x="249" y="22">A′</text></g></svg>'
    +'<figcaption>Les points A, O et A′ sont alignés et AO = OA′. O est leur milieu.</figcaption></figure>';
  return '';
}
/* --- Les schemas, fabriques a partir des donnees de la fiche -------------
   Une fiche sans image reste un mur de texte, et un mur de texte est perdu
   pour un enfant dyslexique. On ne colle pas d'illustration : on dessine ce
   que la donnee dit deja. Des annees en colonne de gauche deviennent un
   graphique, des grandeurs comparables deviennent des barres, des annees
   avec un evenement deviennent une frise, « a moins b » devient une formule.
   Rien d'invente : quand la donnee ne s'y prete pas, il n'y a pas de schema,
   et le tableau seul reste affiche. */
function valeurSem(s){
  var t=txt(String(s||'')).replace(/\s/g,' ').replace(/(\d),(\d)/,'$1.$2');
  var m=t.match(/(\d+(?:\.\d+)?)/); if(!m)return null;
  var n=parseFloat(m[1]);
  if(/milliard/i.test(t))n*=1000;
  return n;
}
function anneeSem(s){var m=txt(String(s||'')).match(/\b(1[5-9]\d\d|20\d\d)\b/);return m?+m[1]:null;}
function anneeSeuleSem(s){return /^\s*\d{4}\s*$/.test(txt(String(s||'')));}

/* un repere dont la colonne de gauche n'est que des annees : un graphique en
   colonnes, l'enfant voit la courbe monter avant de lire les chiffres. */
function colonnesSem(paires){
  if(!paires.every(function(l){return anneeSeuleSem(l[0])&&quantiteSem(l[1]);}))return '';
  var pts=paires.map(function(l){return {an:txt(String(l[0])),v:valeurSem(l[1]),lib:txt(String(l[1]))};});
  if(pts.length<3||pts.some(function(p){return p.v===null;}))return '';
  var max=Math.max.apply(null,pts.map(function(p){return p.v;}));
  if(!max)return '';
  return '<div class="sem-fig sem-cols" role="img" aria-label="Graphique des valeurs par annee">'
    +pts.map(function(p){
      return '<span class="sem-col"><b>'+esc(p.lib)+'</b>'
        +'<i style="height:'+Math.max(10,Math.round(p.v/max*100))+'%"></i>'
        +'<em>'+esc(p.an)+'</em></span>';
    }).join('')+'</div>';
}
/* des grandeurs du meme ordre : des barres. L'ecart maximum evite de
   comparer un millesime avec un nombre d'habitants. */
/* une valeur n'est une quantite que si elle commence par un chiffre et tient
   en peu de mots. « un graphique en courbe de l'ONU, 2023 » contient bien un
   nombre, mais ce n'est pas une grandeur : en faire une barre a cote de
   654 millions d'habitants ne veut rien dire. */
function quantiteSem(v){
  var t=txt(String(v||'')).trim();
  return t.length<=20&&/^[\d-]/.test(t)&&valeurSem(t)!==null;
}
function barresSem(paires){
  if(!paires.every(function(l){return quantiteSem(l[1]);}))return '';
  var pts=paires.map(function(l){return {lib:txt(String(l[0])),v:valeurSem(l[1]),val:txt(String(l[1]))};});
  if(pts.length<3||pts.length>10||pts.some(function(p){return p.v===null;}))return '';
  var vs=pts.map(function(p){return p.v;}),max=Math.max.apply(null,vs),min=Math.min.apply(null,vs);
  if(!max||min<=0||max/min>40)return '';
  return '<div class="sem-fig sem-barres" role="img" aria-label="Barres comparees">'
    +pts.map(function(p){
      return '<span class="sem-barre"><b>'+esc(p.lib)+'</b>'
        +'<i style="width:'+Math.max(8,Math.round(p.v/max*100))+'%"></i>'
        +'<em>'+esc(p.val)+'</em></span>';
    }).join('')+'</div>';
}
/* un evenement date : une frise, dans l'ordre du temps. */
function friseSem(paires){
  var pts=[];
  paires.forEach(function(l){
    var a=anneeSem(l[1]); if(a)pts.push({an:a,lib:txt(String(l[0]))});
  });
  if(pts.length<3)return '';
  pts.sort(function(a,b){return a.an-b.an;});
  return '<div class="sem-fig sem-frise" role="img" aria-label="Frise chronologique">'
    +pts.map(function(p){
      return '<span class="sem-jalon"><b>'+p.an+'</b><em>'+esc(p.lib)+'</em></span>';
    }).join('')+'</div>';
}
/* « naissances moins deces » : la formule se dessine, elle ne se raconte pas. */
function formuleSem(paires){
  var p0=paires[0]; if(!p0)return '';
  var m=txt(String(p0[1]||'')).match(/^(.{2,28})\s+(moins|plus)\s+(.{2,28})$/i);
  if(!m)return '';
  return '<div class="sem-fig sem-formule" role="img" aria-label="Formule">'
    +'<span class="sem-terme">'+esc(m[1])+'</span>'
    +'<span class="sem-op">'+(/moins/i.test(m[2])?'−':'+')+'</span>'
    +'<span class="sem-terme">'+esc(m[3])+'</span>'
    +'<span class="sem-egal"><span class="sem-op">=</span>'
    +'<span class="sem-res">'+esc(txt(String(p0[0])))+'</span></span></div>';
}
/* un libelle de frise doit tenir sur deux mots : on prend le passage en gras
   quand il y en a un, sinon la premiere phrase. */
function libelleCourtSem(v){
  var g=String(v||'').match(/<b>(.*?)<\/b>/);
  var t=txt(String(g?g[1]:v||'')).replace(/\s+/g,' ').trim();
  t=t.split(/[.;:]/)[0];
  return t.length>30?t.slice(0,28).replace(/\s+\S*$/,'')+'…':t;
}
/* L'histoire et l'EMC rangent la date a gauche et l'evenement a droite :
   la frise horizontale ne la trouvait pas. Et une date de cours ne ressemble
   pas toujours a 1944 : le Moyen Age donne 622, 969 ou 1258, et les siecles
   s'ecrivent en chiffres romains. Les deux ensemble privaient toute
   l'histoire de schema. Avec sept ou dix dates, une frise verticale se lit
   bien mieux sur un telephone qu'une frise couchee. */
function dateGaucheSem(v){
  var t=txt(String(v||'')).replace(/ /g,' ').trim();
  if(/^\d{3,4}$/.test(t))return t;
  if(/^-?\d{1,4}\s*(av\.?\s*J|avant)/i.test(t))return t;
  if(/^[IVXLC]+\s*(e|er|ème|eme)?\s*s/i.test(t))return t;
  var m=t.match(/^(\d{3,4})\s*(à|-|et)\s*(\d{3,4})$/);
  if(m)return t;
  return null;
}
function chronoSem(paires){
  var pts=[];
  paires.forEach(function(l){
    var a=dateGaucheSem(l[0]);
    if(a)pts.push({an:a,lib:libelleCourtSem(l[1])});
  });
  if(pts.length<3||pts.length<paires.length-1)return '';
  return '<div class="sem-fig sem-chrono" role="img" aria-label="Frise chronologique">'
    +pts.map(function(p){
      return '<span class="sem-temps"><b>'+esc(p.an)+'</b><em>'+esc(p.lib)+'</em></span>';
    }).join('')+'</div>';
}
/* une methode, c'est une suite d'etapes : numerotees, elles se retiennent
   dans l'ordre au lieu de former un tableau de plus. */
function etapesSem(titre,paires){
  var numerotees=paires.every(function(l){return /^\s*\d+\s*[.)]/.test(txt(String(l[0])));});
  var annonce=/\ben\s+\d+\s+temps\b|\bétapes?\b|\bméthode\b/i.test(txt(String(titre||'')));
  if(!numerotees&&!annonce)return '';
  if(paires.length<3||paires.length>6)return '';
  return '<div class="sem-fig sem-etapes" role="img" aria-label="Les etapes dans l ordre">'
    +paires.map(function(l,i){
      var g=txt(String(l[0])).replace(/^\s*\d+\s*[.)]\s*/,'');
      return '<span class="sem-etape"><i>'+(i+1)+'</i><span><b>'+esc(g)+'</b>'
        +'<em>'+l[1]+'</em></span></span>';
    }).join('')+'</div>';
}
function schemaRepereSem(paires,titre){
  if(!Array.isArray(paires)||paires.length<2)return '';
  return formuleSem(paires)||colonnesSem(paires)||etapesSem(titre,paires)
       ||chronoSem(paires)||friseSem(paires)||barresSem(paires)||'';
}
/* un graphique en colonnes ou en barres porte deja le libelle et la valeur :
   repeter le tableau dessous, c'est lire deux fois la meme chose. La frise et
   la formule, elles, ne montrent qu'une partie des lignes : le tableau reste. */
function avecSchemaSem(paires,titre){
  var fig=schemaRepereSem(paires,titre);
  if(/sem-cols|sem-barres|sem-chrono|sem-etapes/.test(fig))return fig;
  /* la formule dessinee vient de la premiere ligne : la relire juste en
     dessous ne sert a rien. */
  return fig+tableSemaine(/sem-formule/.test(fig)?paires.slice(1):paires);
}
/* en SVT, « rouge » et « bleu » designent les couleurs d'un schema : une
   pastille de la bonne couleur devant le mot vaut mieux que le mot seul. */
var COULEURS_SEM={rouge:'#d64545',bleu:'#3b74c4',vert:'#2f9e5f',jaune:'#e3b505',
  orange:'#e07b2f',violet:'#7e57c2',rose:'#d96a9a',blanc:'#ffffff',noir:'#2b2b2b',
  gris:'#9a9a9a',marron:'#8a5a3b'};
function pastilleSem(s){
  var t=txt(String(s||'')).trim().toLowerCase();
  var m=t.match(/^(rouge|bleue?|verte?|jaune|orange|violette?|rose|blanche?|noire?|grise?|marron)\b/);
  if(!m)return '';
  var c=COULEURS_SEM[m[1].replace(/e$/,'')]||COULEURS_SEM[m[1]];
  return c?'<i class="sem-pastille" style="background:'+c+'"></i>':'';
}
/* une tendance se lit en un coup d'oeil quand elle porte une fleche. */
function tendanceSem(s){
  var t=txt(String(s||''));
  if(/\b(augmente|forte|grimpe|monte|eleve|élevé|élevée)\b/i.test(t))return '<i class="sem-t up">↗</i>';
  if(/\b(diminue|baisse|recule|chute)\b/i.test(t))return '<i class="sem-t down">↘</i>';
  if(/\b(stagne|faible|ralentit|nulle|lentement)\b/i.test(t))return '<i class="sem-t flat">→</i>';
  return '';
}
/* --- Ce qui aide vraiment a retenir -------------------------------------
   Un encadre de couleur avec du texte dedans reste du texte. Trois choses
   font la difference pour un enfant qui memorise mal : un repere visuel
   propre a la fiche, le mot important qui saute aux yeux dans la phrase, et
   le moyen mnemotechnique mis en avant au lieu d'etre enterre dans le cours.
*/
function banniereSem(meta,d){
  var m=(typeof MATIERES_IVOIRE!=='undefined'&&MATIERES_IVOIRE[meta.matiere])||null;
  return '<div class="sem-banniere">'
    +(m&&typeof imageIvoire==='function'?imageIvoire(m[0],'sem-art'):'')
    +'<div><b>'+esc(d.titre)+'</b>'
    +(d.sous?'<em>'+esc(d.sous)+'</em>':'')+'</div></div>';
}
/* les moyens mnemotechniques : c'est exactement ce qu'on veut retenir, et ils
   n'apparaissaient nulle part dans la revision. */
function memosSem(memos){
  return '<div class="sem-memos">'+memos.map(function(m){
    var t=Array.isArray(m)?String(m[0]||''):'',
        c=Array.isArray(m)?String(m[1]||''):String(m);
    return '<div class="sem-memo">'+(t?'<b>'+t+'</b>':'')+'<span>'+c+'</span></div>';
  }).join('')+'</div>';
}
/* un piege se retient mieux en deux temps : l'erreur, puis la bonne reponse.
   La premiere phrase dit ce qu'il ne faut pas faire, la suite corrige. */
function piegesSem(pieges){
  return '<div class="sem-pieges">'+pieges.map(function(p){
    var s=String(p), i=s.indexOf('. ');
    var err=i>0?s.slice(0,i+1):s, fix=i>0?s.slice(i+2):'';
    return '<div class="sem-piege"><p class="sem-err"><i>✗</i><span>'+err+'</span></p>'
      +(fix?'<p class="sem-fix"><i>✓</i><span>'+fix+'</span></p>':'')+'</div>';
  }).join('')+'</div>';
}
/* le mot de la lecon surligne dans la phrase : une seule fois par encadre,
   sinon tout est surligne et plus rien ne ressort. Jamais a l'interieur d'une
   balise, sinon on casse le HTML de la fiche. */
function echapperReSem(t){return t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
function motsClesSem(d,matiere){
  if(LANGUES_SEMAINE[matiere])return [];
  return (d.lexique||[]).map(function(x){return typeof x[0]==='string'?x[0]:'';})
    .filter(function(t){return t.length>=5&&t.length<=28;}).slice(0,10)
    .sort(function(a,b){return b.length-a.length;});
}
function surlignerSem(html,mots){
  if(!mots.length||!html)return html;
  var vus={};
  return html.split(/(<[^>]*>)/).map(function(bout,i){
    if(i%2)return bout;
    mots.forEach(function(mot){
      if(vus[mot])return;
      var re=new RegExp('(^|[^\\wÀ-ÿ])('+echapperReSem(mot)+')([^\\wÀ-ÿ]|$)','i');
      if(re.test(bout)){
        vus[mot]=1;
        bout=bout.replace(re,'$1<mark class="sem-cle">$2</mark>$3');
      }
    });
    return bout;
  }).join('');
}
var CSS_SEM='.sem-pages{display:flex;align-items:flex-start;overflow-x:auto;scroll-snap-type:x mandatory;'
 +'-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0 0 10px}'
 +'.sem-pages::-webkit-scrollbar{display:none}'
 +'section.sem-page{flex:0 0 100%;min-width:100%;box-sizing:border-box;scroll-snap-align:start;margin:0;padding:0 1px}'
 +'.sem-carte>section.panel{margin:0 0 12px}'
 +'.sem-mesure{position:absolute;left:-10000px;top:0;visibility:hidden}'
 +'.sem-page h2.sem-h{margin:2px 0 6px;font-size:1.05em}'
 +'.sem-nav{display:flex;align-items:center;gap:10px;justify-content:center;margin:2px 0 14px}'
 +'.sem-nav button{min-width:44px;min-height:44px;border-radius:14px;border:0;background:#ede7f6;color:#4b2e83;font-size:1.3em;line-height:1}'
 +'.sem-nav button[disabled]{opacity:.35}'
 +'.sem-ou{display:flex;flex-direction:column;align-items:center;gap:6px;flex:1}'
 +'.sem-ou em{font-style:normal;font-weight:700;color:#4b2e83;font-size:.95em;text-align:center}'
 +'.sem-ou span{display:flex;gap:5px}'
 +'.sem-ou i{width:16px;height:6px;border-radius:3px;background:#dcd2ef}'
 +'.sem-ou i.on{background:#6b46a8;width:26px}'
 +'.sem-fig{margin:0 0 10px}'
 +'.sem-cols{display:flex;align-items:flex-end;gap:6px;height:120px}'
 +'.sem-col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:3px}'
 +'.sem-col b{font-size:.72em;color:#4b2e83;white-space:nowrap}'
 +'.sem-col i{display:block;width:100%;border-radius:7px 7px 0 0;background:linear-gradient(#8a6cc4,#6b46a8)}'
 +'.sem-col em{font-style:normal;font-size:.72em;color:#5c5470;white-space:nowrap}'
 +'.sem-barres{display:flex;flex-direction:column;gap:7px}'
 +'.sem-barre{display:grid;grid-template-columns:1fr;gap:2px}'
 +'.sem-barre b{font-size:.84em;color:#2e1a47}'
 +'.sem-barre i{display:block;height:11px;border-radius:6px;background:linear-gradient(90deg,#6b46a8,#9a7ad1)}'
 +'.sem-barre em{font-style:normal;font-size:.76em;color:#5c5470}'
 +'.sem-frise{display:flex;gap:0;align-items:flex-start;border-top:3px solid #dcd2ef;padding-top:0}'
 +'.sem-jalon{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;position:relative;padding-top:12px;text-align:center}'
 +'.sem-jalon:before{content:"";position:absolute;top:-7px;width:11px;height:11px;border-radius:50%;background:#6b46a8}'
 +'.sem-jalon b{font-size:.84em;color:#4b2e83}'
 +'.sem-jalon em{font-style:normal;font-size:.72em;color:#5c5470;line-height:1.25}'
 +'.sem-formule{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;text-align:center}'
 +'.sem-terme{background:#ede7f6;color:#2e1a47;border-radius:10px;padding:6px 10px;font-size:.88em}'
 +'.sem-res{background:#6b46a8;color:#fff;border-radius:10px;padding:6px 10px;font-weight:700;font-size:.88em}'
 +'.sem-op{font-weight:700;color:#6b46a8;font-size:1.1em}'
 +'.sem-egal{display:inline-flex;align-items:center;gap:6px}'
 +'.sem-t{font-style:normal;font-weight:700;margin-right:5px}'
 +'.sem-t.up{color:#1f8a5b}.sem-t.down{color:#c0392b}.sem-t.flat{color:#b8860b}'
 +'.sem-banniere{display:flex;align-items:center;gap:12px;background:#f3eefc;border-radius:16px;padding:10px 14px;margin:0 0 12px}'
 +'.sem-banniere img.sem-art{width:54px;height:54px;flex:0 0 54px;object-fit:contain}'
 +'.sem-banniere b{display:block;color:#4b2e83;font-size:1.05em;line-height:1.25}'
 +'.sem-banniere em{display:block;font-style:normal;color:#5c5470;font-size:.82em;margin-top:2px}'
 +'.sem-memos{display:flex;flex-direction:column;gap:8px}'
 +'.sem-memo{background:#fff;border-left:5px solid #7e57c2;border-radius:10px;padding:8px 11px}'
 +'.sem-memo b{display:block;color:#5b3e96;font-size:.95em;margin-bottom:2px}'
 +'.sem-memo span{display:block;color:#2e1a47;font-size:.88em;line-height:1.4}'
 +'.sem-pieges{display:flex;flex-direction:column;gap:9px}'
 +'.sem-piege{background:#fff;border-radius:10px;padding:8px 11px}'
 +'.sem-piege p{display:flex;gap:7px;margin:0;font-size:.88em;line-height:1.4}'
 +'.sem-piege p+p{margin-top:4px}'
 +'.sem-piege i{font-style:normal;font-weight:700;flex:0 0 auto}'
 +'.sem-err i{color:#c0392b}.sem-err span{color:#7b3030}'
 +'.sem-fix i{color:#1f8a5b}.sem-fix span{color:#1d5c40}'
 +'.sem-chrono{display:flex;flex-direction:column;gap:0;border-left:3px solid #dcd2ef;padding-left:14px;margin-left:6px}'
 +'.sem-temps{position:relative;padding:5px 0}'
 +'.sem-temps:before{content:"";position:absolute;left:-21px;top:11px;width:11px;height:11px;border-radius:50%;background:#6b46a8}'
 +'.sem-temps b{color:#4b2e83;font-size:.92em;margin-right:7px}'
 +'.sem-temps em{font-style:normal;color:#2e1a47;font-size:.88em}'
 +'.sem-etapes{display:flex;flex-direction:column;gap:9px}'
 +'.sem-etape{display:flex;gap:9px;align-items:flex-start}'
 +'.sem-etape>i{flex:0 0 26px;width:26px;height:26px;border-radius:50%;background:#6b46a8;color:#fff;'
 +'font-style:normal;font-weight:700;font-size:.82em;display:flex;align-items:center;justify-content:center}'
 +'.sem-etape b{display:block;color:#4b2e83;font-size:.9em}'
 +'.sem-etape em{font-style:normal;color:#2e1a47;font-size:.86em;line-height:1.35}'
 +'.sem-pastille{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;'
 +'vertical-align:-1px;border:1px solid rgba(0,0,0,.18)}'
 /* Vingt-quatre fiches sur trente-deux contiennent deja leurs propres
   balises de surlignage, en jaune. Deux surligneurs differents dans la meme
   phrase, dont un invisible sur un encadre jaune : on n'en garde qu'un. */
 +'.sem-carte mark,mark.sem-cle{background:#e4d8fa;color:#3d2466;border-radius:5px;padding:1px 3px;margin:0 -2px;font-weight:700}'
 +'.sem-reflexes{display:flex;flex-direction:column;gap:8px}'
 +'.sem-reflexe{display:grid;grid-template-columns:1fr 20px 1fr;align-items:center;gap:7px;'
 +'background:#fff;border-radius:10px;padding:8px 10px}'
 +'.sem-reflexe i{font-style:normal;color:#6b46a8;font-weight:700;text-align:center}'
 +'.sem-vu{font-size:.86em;color:#5c5470}'
 +'.sem-pense{font-size:.86em;color:#2e1a47;font-weight:600}'
 +'.sem-cours{margin-top:4px}'
 +'.sem-cours>summary{cursor:pointer;font-weight:700;color:#4b2e83;padding:10px 2px}'
 +'.sem-part{background:#fff;border-radius:12px;padding:10px 12px;margin:0 0 9px}'
 +'.sem-part>b{display:block;color:#4b2e83;margin-bottom:5px}'
 +'.sem-part p{margin:0 0 6px;font-size:.9em;line-height:1.45;color:#2e1a47}'
 +'@media print{.sem-pages{display:block;overflow:visible}section.sem-page{min-width:0}.sem-nav{display:none}}';
function cssSemaine(){
  if(document.getElementById('semCss'))return;
  var s=document.createElement('style');s.id='semCss';s.textContent=CSS_SEM;
  document.head.appendChild(s);
}

/* --- Des pages pleines, qui defilent vers la droite ----------------------
   Une idee par ecran laissait des pages a une phrase, avec les deux tiers de
   l'ecran vides : il fallait un coup de doigt pour lire la regle suivante.
   On remplit chaque page jusqu'a ce qu'elle soit pleine, sans jamais la faire
   deborder, et on passe a la suivante d'un glissement lateral. */
var PLEINE_SEM=14, MOITIE_SEM=9;
function poidsCarteSem(c){
  var h=c.corps||'', n=2.2;
  n+=(h.match(/<tr/g)||[]).length*1.15;
  n+=(h.match(/<li/g)||[]).length*1.6;
  n+=(h.match(/<p[ >]/g)||[]).length*2.2;
  if(/sem-cols/.test(h))n+=7;
  else if(/sem-frise/.test(h))n+=4;
  else if(/sem-formule/.test(h))n+=3;
  else if(/sem-barres/.test(h))n+=(h.match(/class="sem-barre"/g)||[]).length*1.1;
  return n;
}
function pagesSemaine(cartes){
  var pages=[],cur=null,poids=0;
  cartes.forEach(function(c){
    var p=c.poids||6;
    if(!cur||(poids+p>PLEINE_SEM&&poids>=MOITIE_SEM)){cur=[];pages.push(cur);poids=0;}
    cur.push(c);poids+=p;
  });
  return pages.length?pages:[[]];
}
/* Le poids estime ci-dessus sert a trier, pas a decider : une page a 52 %
   reste une page a moitie vide. On rend donc les encadres une premiere fois
   hors de l'ecran, on mesure leur hauteur reelle, et on remplit chaque page
   jusqu'au bas de l'ecran sans jamais la faire deborder. */
function carteHtmlSem(c){
  return '<div class="sem-carte"><h2 class="sem-h">'+esc(c.titre)+'</h2>'
    +panneauLearningB(c.ton,c.ico+' '+esc(c.role||'À retenir'),c.corps)+'</div>';
}
/* Remplir chaque page au maximum avant de passer a la suivante laisse la
   derniere a moitie vide : six encadres sur une page, un seul sur la
   suivante. On cherche donc le decoupage qui laisse le moins de vide sur
   l'ensemble, en gardant l'ordre du cours. Le cout d'une page est le carre
   du vide restant ; la penalite fixe evite de multiplier les pages pour
   gagner quelques pixels. */
function decouperSem(hauteurs,dispo,fin,debut){
  /* On remplit chaque page au maximum, dans l'ordre du cours. Un encadre plus
     haut qu'une page part seul : mieux vaut une page qui ne se remplit pas
     qu'une page qui deborde. */
  var n=hauteurs.length, pages=[], deb=0, h=0, i;
  function cap(premiere,derniere){
    return Math.max(200,dispo-(premiere?debut||0:0)-(derniere?fin||0:0));
  }
  for(i=0;i<n;i++){
    if(i>deb&&h+hauteurs[i]>cap(deb===0,i===n-1)){pages.push([deb,i]);deb=i;h=0;}
    h+=hauteurs[i];
  }
  pages.push([deb,n]);
  /* une derniere page presque vide se rattrape en lui passant un encadre. */
  if(pages.length>1){
    var der=pages[pages.length-1], av=pages[pages.length-2];
    var hDer=0;for(i=der[0];i<der[1];i++)hDer+=hauteurs[i];
    var bouge=hauteurs[av[1]-1];
    if(av[1]-av[0]>=2&&hDer<cap(false,true)*0.45&&hDer+bouge<=cap(false,true)){
      av[1]--;der[0]--;
    }
  }
  return pages;
}
/* Une carte plus haute que l'ecran ne peut pas tenir, et la faire defiler
   verticalement est exactement ce qu'on ne veut pas. Les cartes faites d'une
   liste (les astuces, les pieges, le vocabulaire) savent donc se couper en
   deux, la suite reprenant sous le meme titre. */
function comblerSem(cartes,hauteurs,pages,dispo,fin,debut){
  var out=[], change=false, n=cartes.length, pris={};
  pages.forEach(function(pg,ip){
    if(ip===pages.length-1)return;
    var cap=Math.max(200,dispo-(ip===0?(debut||0):0));
    var h=0,i;for(i=pg[0];i<pg[1];i++)h+=hauteurs[i];
    var trou=cap-h;
    if(trou<cap*0.22)return;
    var j=pg[1];
    var c=cartes[j];
    if(!c||typeof c.rendu!=='function'||!c.items||c.items.length<3)return;
    var parLigne=hauteurs[j]/c.items.length;
    var k=Math.floor((trou-46)/parLigne);
    if(k<1||c.items.length-k<1)return;
    pris[j]=k; change=true;
  });
  if(!change)return null;
  cartes.forEach(function(c,i){
    if(pris[i]===undefined)return out.push(c);
    out.push(clonerCarteSem(c,c.items.slice(0,pris[i]),c.titre));
    out.push(clonerCarteSem(c,c.items.slice(pris[i]),c.titre+' (suite)'));
  });
  return out;
}
function clonerCarteSem(c,items,titre){
  var n={},k;
  for(k in c)if(Object.prototype.hasOwnProperty.call(c,k))n[k]=c[k];
  n.items=items; n.titre=titre;
  /* d'ou vient ce morceau : deux morceaux d'un meme encadre qui retombent sur
     la meme page doivent redevenir un seul encadre. */
  n.origine=c.origine||c.titre;
  n.corps=surlignerSem(c.rendu(items),c.cles||[]);
  return n;
}
/* Couper un tableau puis poser les deux moities l'une sous l'autre sur la meme
   page donne deux fois le meme titre, dont un « (suite) » qui ne suit rien.
   On les recolle avant d'afficher. */
function recollerSem(pages){
  return pages.map(function(pg){
    var out=[];
    pg.forEach(function(c){
      var p=out[out.length-1];
      if(p&&c.origine&&p.origine===c.origine&&typeof p.rendu==='function'&&p.items&&c.items){
        out[out.length-1]=clonerCarteSem(p,p.items.concat(c.items),p.origine);
      }else out.push(c);
    });
    return out;
  });
}
function fendreSem(cartes,hauteurs,dispo,fin,debut){
  var out=[], change=false, der=cartes.length-1;
  cartes.forEach(function(c,i){
    /* la derniere carte partage sa page avec les deux boutons de fin : elle a
       d'autant moins de place. */
    var plafond=Math.max(200,dispo-(i===der?(fin||0):0)-(i===0?(debut||0):0));
    /* Un encadre plus haut qu'un tiers de page ne tient avec aucun voisin : il
       part seul et laisse un grand vide dessous. On le coupe donc ici en
       morceaux reguliers, et on ajuste ensuite a la taille exacte du trou. */
    var cible=Math.min(plafond,Math.max(180,Math.round(dispo*0.34)));
    if(hauteurs[i]>cible&&typeof c.rendu==='function'&&c.items&&c.items.length>1){
      var morceaux=Math.max(2,Math.min(Math.max(2,Math.floor(c.items.length/2)),
                                       Math.ceil(hauteurs[i]/cible)));
      var par=Math.ceil(c.items.length/morceaux);
      for(var j=0;j<c.items.length;j+=par)
        out.push(clonerCarteSem(c,c.items.slice(j,j+par),j?c.titre+' (suite)':c.titre));
      change=true;
    }else out.push(c);
  });
  return change?out:null;
}
function pagesMesureesSem(cartes,hauteurs,dispo,fin,debut){
  if(!cartes.length)return [[]];
  return decouperSem(hauteurs,dispo,fin,debut).map(function(c){return cartes.slice(c[0],c[1]);});
}
/* Le bas de la derniere page renvoyait vers « la fiche complete » : un grand
   bloc de texte, dans l'ancienne mise en page. On creusait, et on tombait sur
   exactement ce qu'on voulait eviter. Le cours reste disponible, mais ici,
   replie, et presente comme le reste de la fiche. */
function finPageSem(meta,d){
  return bLearning('Je me teste →','test')+bLearning('Je consolide','rappel','quiet')
    +'<details class="sem-cours"><summary>Revoir le cours en entier</summary>'
    +ordreCours(d.cours).map(function(o){
      return '<div class="sem-part"><b>'+esc(o.pa.titre)+'</b>'
        +(o.pa.items||[]).map(function(x){return '<p>'+x+'</p>';}).join('')+'</div>';
    }).join('')+'</details>';
}
function remplirCoursSem(zone,meta,d,cartes){
  if(!zone)return [];
  var large=zone.clientWidth||360;
  /* UNE seule mesure, a la vraie largeur et dans une vraie page : banniere,
     encadres et boutons de fin. Les mesures en deux temps se contredisaient
     d'un rendu a l'autre, et c'est ce qui laissait une page au tiers pleine
     et une autre qui deborde. */
  zone.innerHTML=pagerSemaine([1,2])
    +'<div class="sem-pages"><section class="sem-page sem-mesure" id="semMesure" style="width:'+large+'px">'
    +'<div id="semDeb">'+banniereSem(meta,d)+schemaSemaine(meta.id)+'</div>'
    +cartes.map(carteHtmlSem).join('')
    +'<div id="semFin">'+finPageSem(meta,d)+'</div></section></div>';
  var mes=zone.querySelector('#semMesure');
  var deb=zone.querySelector('#semDeb'), fi=zone.querySelector('#semFin');
  var debutHaut=deb?deb.offsetHeight+12:100, finHaut=fi?fi.offsetHeight+14:150;
  function mesurer(){
    return [].slice.call(mes.children).filter(function(el){
      return el.className.indexOf('sem-carte')>=0;
    }).map(function(el){return el.offsetHeight+12;});
  }
  var hauteurs=mesurer();
  var nav=zone.querySelector('.sem-nav');
  var hautBande=nav?nav.getBoundingClientRect().bottom:zone.getBoundingClientRect().top;
  /* la page a ses propres marges interieures : si on ne les retire pas, une
     page calculee pleine deborde de vingt a trente pixels a l'ecran. */
  var st=window.getComputedStyle?window.getComputedStyle(mes):null;
  var marges=st?(parseFloat(st.paddingTop)||0)+(parseFloat(st.paddingBottom)||0):24;
  var dispo=Math.max(300,window.innerHeight-hautBande-52-marges);
  if(hauteurs.length===cartes.length){
    var fendues=fendreSem(cartes,hauteurs,dispo,finHaut,debutHaut);
    if(fendues){
      cartes=fendues;
      mes.innerHTML=cartes.map(carteHtmlSem).join('');
      hauteurs=mesurer();
    }
  }
  var pages=pagesMesureesSem(cartes,hauteurs,dispo,finHaut,debutHaut);
  /* Un trou d'un tiers de page vient toujours du meme cas : l'encadre suivant
     est trop haut pour entrer en entier. On lui prend le nombre de lignes qui
     tiennent, le reste passe a la page d'apres.
     Combler un trou en coupe un encadre, ce qui deplace tout ce qui suit et
     peut ouvrir un nouveau trou plus bas. On recommence donc, trois fois au
     plus : au-dela, on ne gagne plus rien. */
  for(var tour=0;tour<3;tour++){
    var comble=comblerSem(cartes,hauteurs,pages,dispo,finHaut,debutHaut);
    if(!comble)break;
    cartes=comble;
    mes.innerHTML=cartes.map(carteHtmlSem).join('');
    hauteurs=mesurer();
    pages=pagesMesureesSem(cartes,hauteurs,dispo,finHaut,debutHaut);
  }
  pages=recollerSem(pages);
  zone.innerHTML=pagerSemaine(pages)+'<div class="sem-pages" id="semPages">'
    +pages.map(function(pg,i){
      return '<section class="sem-page" aria-label="Page '+(i+1)+' sur '+pages.length+'">'
        +(i===0?banniereSem(meta,d)+schemaSemaine(meta.id):'')
        +pg.map(carteHtmlSem).join('')
        +(i===pages.length-1?finPageSem(meta,d):'')+'</section>';
    }).join('')+'</div>';
  return pages;
}
function titrePageSem(pg){
  return pg&&pg[0]?txt(String(pg[0].titre||'')).replace(/\s*\(suite\)\s*$/,''):'';
}
function pagerSemaine(pages){
  if(pages.length<2)return '';
  return '<nav class="sem-nav">'
    +'<button type="button" data-sem-page="-1" aria-label="Page précédente">‹</button>'
    +'<span class="sem-ou"><em id="semOu">Page 1 sur '+pages.length
      +(titrePageSem(pages[0])?' · '+esc(titrePageSem(pages[0])):'')+'</em><span>'
    +pages.map(function(p,i){return '<i'+(i?'':' class="on"')+'></i>';}).join('')+'</span></span>'
    +'<button type="button" data-sem-page="1" aria-label="Page suivante">›</button></nav>';
}
function brancherPagesSemaine(zone,pages,surPage){
  var bande=zone.querySelector('#semPages'); if(!bande)return;
  var els=[].slice.call(bande.children),ou=zone.querySelector('#semOu'),
      points=zone.querySelectorAll('.sem-ou i'),
      fleches=zone.querySelectorAll('[data-sem-page]'),actuelle=0;
  function marquer(){
    points.forEach(function(p,i){p.className=i===actuelle?'on':'';});
    if(ou)ou.textContent='Page '+(actuelle+1)+' sur '+els.length
      +(titrePageSem(pages[actuelle])?' · '+titrePageSem(pages[actuelle]):'');
    fleches.forEach(function(b){
      var pas=Number(b.dataset.semPage);
      b.disabled=(pas<0&&actuelle===0)||(pas>0&&actuelle===els.length-1);
    });
    if(surPage)surPage(actuelle);
  }
  function montrer(i){
    actuelle=Math.max(0,Math.min(els.length-1,i));
    bande.scrollTo({left:els[actuelle].offsetLeft-bande.offsetLeft,behavior:'smooth'});
    marquer();
  }
  fleches.forEach(function(b){b.onclick=function(){montrer(actuelle+Number(b.dataset.semPage));};});
  /* le doigt fait foi : on suit le defilement au lieu de le contrarier. */
  var attente;
  bande.onscroll=function(){
    clearTimeout(attente);
    attente=setTimeout(function(){
      var pos=bande.scrollLeft+bande.clientWidth/2,trouve=0;
      els.forEach(function(p,i){if(p.offsetLeft-bande.offsetLeft<=pos)trouve=i;});
      if(trouve!==actuelle){actuelle=trouve;marquer();}
    },90);
  };
  zone.onkeydown=function(e){
    if(e.key==='ArrowRight')montrer(actuelle+1);
    else if(e.key==='ArrowLeft')montrer(actuelle-1);
  };
  marquer();
}

/* --- Les fiches visuelles, pour tous les chapitres ----------------------
   Six chapitres avaient un parcours en cartes, ecrit a la main. Partout
   ailleurs « Je revise » donnait un bloc de texte : rien ne ressortait, et
   pour un enfant dyslexique un bloc de texte est un bloc perdu. On fabrique
   maintenant les cartes a partir des donnees de la fiche elle-meme. Une idee
   par ecran, un titre, un encadre de couleur, et les mots qui comptent en
   gras ou surlignes. Le cours entier reste accessible en bas. */
var CARTE_SEMAINE={};
var ROLE_REPERE={verbe:'La conjugaison',reciter:'Par cœur',date:'Les repères',regle:'À retenir'};
/* Le code couleur de la charte : bleu = lexique, jaune = dates et reperes,
   vert = a retenir, violet = memo, corail = piege. Les dates etaient en
   corail, la meme couleur que les pieges : deux sens pour une couleur, et
   l'enfant ne sait plus ce qu'il regarde. */
var TON_REPERE={verbe:'definition',reciter:'method',date:'essential',regle:'essential'};
var ICO_REPERE={verbe:'🔤',reciter:'🧠',date:'📅',regle:'📌'};
var LANGUES_SEMAINE={ANG:1,ESP:1};

function tableSemaine(paires){
  /* une date ou un pronom ne doit jamais se couper en deux lignes : « 1258 »
     affiche « 125 » puis « 8 » ne veut plus rien dire. On ne laisse revenir a
     la ligne que les libelles vraiment longs. */
  return '<table class="tbl">'+paires.map(function(l){
    var court=txt(String(l[0]||'')).length<=16;
    return '<tr><td class="g"'+(court?' style="white-space:nowrap"':'')+'>'+pastilleSem(l[0])+l[0]+'</td>'
      +'<td class="d">'+tendanceSem(l[1])+l[1]+'</td></tr>';
  }).join('')+'</table>';
}
function listeSemaine(items){
  return '<ul class="liste">'+items.map(function(i){return '<li>'+i+'</li>';}).join('')+'</ul>';
}
/* Un tableau, une frise, une suite d'etapes se coupent sans dommage. Un
   graphique en barres ou en colonnes, non : les barres sont a l'echelle du
   groupe, et deux moities donneraient deux echelles differentes, donc une
   comparaison fausse. */
function secableSem(paires,titre){
  if(!paires||paires.length<3)return false;
  if(barresSem(paires)||colonnesSem(paires))return false;
  return schemaRepereSem(paires,titre)?paires.length>=5:true;
}
/* le rendu d'un tableau coupe en morceaux : la remarque du bas ne suit que le
   premier morceau, sinon elle se repeterait a chaque page. */
function renduPairesSem(titre,premiere,note){
  return function(items){
    return avecSchemaSem(items,titre)+(note&&items[0]===premiere?note:'');
  };
}
/* « Quand je lis ceci, je pense a cela. » C'est le reflexe que le professeur
   veut installer, et c'est ce qui tombe a l'evaluation. Plusieurs fiches le
   portaient deja dans leurs donnees, mais la revision ne l'affichait nulle
   part. Il passe juste apres l'essentiel, avec une fleche entre les deux
   colonnes pour qu'on voie le sens de lecture. */
function reflexeSem(paires){
  return '<div class="sem-reflexes">'+paires.map(function(l){
    return '<div class="sem-reflexe"><span class="sem-vu">'+l[0]+'</span>'
      +'<i aria-hidden="true">→</i><span class="sem-pense">'+l[1]+'</span></div>';
  }).join('')+'</div>';
}
function cartesSemaine(meta,d){
  var cartes=[];
  var ess=typeof d.essentiel==='string'?d.essentiel:'';
  if(ess&&!estConsigneDevoir(txt(ess)))
    cartes.push({titre:'L’essentiel',role:'En une phrase',ton:'method',ico:'💡',corps:'<p>'+ess+'</p>'});
  var refl=(d.reflexe||[]).filter(function(x){return Array.isArray(x)&&x[0]&&x[1];});
  if(refl.length)cartes.push({titre:'Le réflexe',role:d.reflexeSous||'Quand je lis…, je pense…',
    ton:'example',ico:'🎯',items:refl,rendu:reflexeSem,corps:reflexeSem(refl)});

  /* Un repere en colonnes (une conjugaison, un tableau) vaut une carte a lui
     seul. Un repere d'une seule ligne, non : une date par ecran ferait vingt
     ecrans. Ceux-la sont regroupes en une seule carte, par nature. */
  var blocs=[], lignes={};
  (d.reperes||[]).forEach(function(r){
    if(!r||!r[0])return;
    var nat=r[4]||'regle';
    if(Array.isArray(r[1]))blocs.push({titre:r[0],nat:nat,paires:r[1],
      note:r[2]?'<p class="muted">'+r[2]+'</p>':'',
      corps:avecSchemaSem(r[1],r[0])+(r[2]?'<p class="muted">'+r[2]+'</p>':'')});
    else (lignes[nat]=lignes[nat]||[]).push([r[0],r[1]||'']);
  });
  /* plus de plafond serre : trois encadres, puis six, laissaient de cote la
     moitie d'un gros chapitre, et c'est justement ce qui tombe a
     l'evaluation. Les pages se remplissent, douze encadres tiennent. */
  blocs.slice(0,14).forEach(function(b){
    var c={titre:b.titre,role:ROLE_REPERE[b.nat]||'À retenir',ton:TON_REPERE[b.nat]||'essential',ico:ICO_REPERE[b.nat]||'📌',corps:b.corps};
    /* Un tableau de dix lignes tient rarement avec un voisin : il part seul et
       laisse la moitie de la page en blanc. On le rend donc coupable en
       morceaux. Un schema, lui, ne se coupe jamais en deux. */
    if(secableSem(b.paires,b.titre))
      {c.items=b.paires;c.rendu=renduPairesSem(b.titre,b.paires[0],b.note);}
    cartes.push(c);
  });
  var TITRE_LIGNES={date:'Les dates et les chiffres',verbe:'Les verbes',
                    reciter:'À réciter par cœur',regle:'Les repères clés'};
  ['date','verbe','reciter','regle'].forEach(function(nat){
    var ls=lignes[nat];
    if(!ls||!ls.length||cartes.length>=20)return;
    var pr=ls.slice(0,8), nte=ls.length>8?'<p class="muted">Les autres sont dans le cours détaillé.</p>':'';
    var cl={titre:TITRE_LIGNES[nat],role:ROLE_REPERE[nat]||'À retenir',ton:TON_REPERE[nat]||'essential',ico:ICO_REPERE[nat]||'📌',
      corps:avecSchemaSem(pr,TITRE_LIGNES[nat])+nte};
    if(secableSem(pr,TITRE_LIGNES[nat]))
      {cl.items=pr;cl.rendu=renduPairesSem(TITRE_LIGNES[nat],pr[0],nte);}
    cartes.push(cl);
  });

  /* pas de reperes : on decoupe le cours, une partie par carte. */
  if(cartes.length<2)ordreCours(d.cours).forEach(function(o){
    if(cartes.length>=4||!o.pa||!(o.pa.items||[]).length)return;
    cartes.push({titre:o.pa.titre,role:'Le point de cours',ton:'definition',ico:'📖',corps:listeSemaine(o.pa.items.slice(0,5))});
  });

  var mots=(d.lexique||[]).filter(function(x){return typeof x[0]==='string'&&typeof x[1]==='string';});
  if(!mots.length)(d.vocab||[]).forEach(function(g){(g&&g[2]||[]).forEach(function(m){mots.push(m);});});
  /* Les plafonds etaient serres parce qu'une carte haute faisait une page a
     moitie vide. Maintenant qu'une carte se coupe en morceaux et que les pages
     se remplissent, garder huit mots sur vingt-six revient a cacher le reste
     de la lecon la veille de l'evaluation. Mais une fiche de revision est une
     synthese, pas le cours recopie : on garde l'essentiel ici, et le cours
     entier reste a un doigt, replie au bas de la derniere page. */
  var MOTS_SEM=12;
  if(mots.length)cartes.push({titre:'Les mots à connaître',role:'Je dois les savoir',ton:'definition',ico:'🔤',
    items:mots.slice(0,MOTS_SEM),rendu:tableSemaine,corps:tableSemaine(mots.slice(0,MOTS_SEM))});

  var memos=(d.memos||[]).slice(0,6);
  if(memos.length)cartes.push({titre:'Pour s’en souvenir',role:'Les astuces',ton:'example',ico:'🧠',
    items:memos,rendu:memosSem,corps:memosSem(memos)});

  var pieges=(d.pieges||[]).slice(0,6);
  if(pieges.length)cartes.push({titre:'Les pièges',role:'Attention',ton:'warning',ico:'⚠️',
    items:pieges,rendu:piegesSem,corps:piegesSem(pieges)});

  if(!cartes.length)cartes.push({titre:'À retenir',ton:'essential',ico:'💡',
    corps:resumeSourceLearning(meta,d).map(function(x){return '<p>'+esc(x)+'</p>';}).join('')});
  var cles=motsClesSem(d,meta.matiere);
  cartes.forEach(function(c){
    c.cles=c.titre==='Les mots à connaître'?[]:cles;
    c.corps=surlignerSem(c.corps,c.cles);
    c.poids=poidsCarteSem(c);
  });
  return cartes;
}
function vueRevisionSemaine(meta,d,partie,depuisQuiz){
  /* Ouvrir un chapitre tombait sur un menu de quatre boutons : un ecran de
     plus a traverser, et presque vide. On va droit au contenu. Les deux
     boutons du menu vivent deja au bas de la derniere page. */
  var parLeChapitre=partie==='chapitre';
  if(parLeChapitre){partie='cours';CARTE_SEMAINE[meta.id]=0;}
  if(meta.id==='ang-christmas'&&partie!=='chapitre')return vueChristmasLearning(meta,d,partie);
  var parcours=PARCOURS_FICHES_LEARNING[meta.id];
  if(parcours&&partie!=='chapitre')return vueFichesLearning(meta,partie,parcours,d);
  stopVoix();
  var idees=resumeSourceLearning(meta,d);
  var suivi=etat(lire(),meta.id);
  var cartes=partie==='cours'?cartesSemaine(meta,d):[], pagesSem=[];
  var index=partie==='cours'?Math.min(CARTE_SEMAINE[meta.id]||0,cartes.length-1):0;
  /* pas de lecture vocale en langue : la voix du navigateur ecorche l'anglais
     et l'espagnol, et une prononciation fausse apprise est pire que rien. */
  var audio=partie==='cours'&&!LANGUES_SEMAINE[meta.matiere];
  var h=enteteLearningB('retour',audio,titreRevisionSemaine(meta));
  if(partie!=='cours')h+='<h1>'+esc(d.titre)+'</h1>';
  if(partie==='chapitre'){
    CARTE_SEMAINE[meta.id]=0;
    /* On ne laisse plus la page d'accueil d'un chapitre vide : la première
       idée à retenir s'affiche tout de suite, avant même de cliquer. */
    h+='<p class="muted">Révision'+(meta.eval==='2026-12-08'?' · Évaluation mardi 8 décembre':'')+'</p>'
      +(idees.length?panneauLearningB('essential','À retenir','<p>'+esc(idees[0])+'</p>'):'')
      +bLearning('<strong>Je révise</strong>','cours','action-card definition')
      +bLearning('<strong>Je me teste</strong>','test','action-card example')
      +bLearning('<strong>Je consolide</strong>','rappel','action-card method');
  }else if(partie==='cours'){
    cssSemaine();
    h+='<div id="semZone"></div>';
  }else{
    var lexique=cartesSourceLearning(d);
    h+='<h2>Rappel actif</h2>'+(suivi.code==='du'?'<p>Ce chapitre est à revoir.</p>':suivi.dans?'<p>Prochain rappel le '+dateLearning(jour(suivi.dans))+'.</p>':'')
      +panneauLearningB('memory','Retrouve la réponse',lexique.map(function(x){
      return '<details><summary>'+esc(x[0])+'</summary><p>'+esc(txt(x[1]))+'</p>'
        +(meta.id==='ang-christmas'?'<button type="button" class="secondary" data-anglais-local hidden>Écouter</button>':'')+'</details>';
    }).join('')||'<p>Les mots de ce chapitre sont dans la révision.</p>')+'<div id="lbSemaineExercice" class="sd-learning"></div>'+bLearning('Je me teste →','test');
  }
  APP.innerHTML='<main class="lb-main">'+h+'</main>';
  window.scrollTo(0,0);brancherReglages();
  if(partie==='cours')pagesSem=remplirCoursSem(APP.querySelector('#semZone'),meta,d,cartes);
  var actions={retour:(partie==='chapitre'||parLeChapitre)?retourChapitre(meta):'#f-'+meta.id,
    cours:'#revision-'+meta.id,rappel:'#rappel-'+meta.id,test:'#q-'+meta.id};
  APP.querySelectorAll('[data-lb]').forEach(function(b){b.onclick=function(){
    var a=actions[b.dataset.lb];
    if(typeof a==='function')a(); else if(a)go(a);
  };});
  if(partie==='cours')brancherPagesSemaine(APP,pagesSem,function(i){
    CARTE_SEMAINE[meta.id]=i;
    if(audio)brancherAudioGlow(APP,txt(pagesSem[i].map(function(c){
      return c.titre+'. '+c.corps;}).join(' ')).replace(/\s+/g,' '));
  });
  if(partie==='rappel'){
    if(VOIX)APP.querySelectorAll('[data-anglais-local]').forEach(function(b,i){
      function voixAnglaise(){
        return speechSynthesis.getVoices().find(function(v){return v.localService&&/^en(?:-|$)/i.test(v.lang);});
      }
      suivreVoixLocales(b,function(){b.hidden=!voixAnglaise();});
      b.onclick=function(){
        var v=voixAnglaise();if(!v)return;
        stopVoix();
        var u=new SpeechSynthesisUtterance(d.lexique[i][0]);
        u.voice=v;u.lang=v.lang;u.rate=reglagesVoix().debit;
        speechSynthesis.speak(u);
      };
    });
    var zone=APP.querySelector('#lbSemaineExercice'), a=(d.qcm||[]).find(function(q){return q.t==='qcm';});
    if(!a)return;
    var ex={question:a.q,choix:a.o,correct:[a.r],explication:a.e,indice:['Repère les mots de la consigne.','Reprends la règle de la fiche avant de choisir.']};
    var tentative={};
    zone.innerHTML=activiteLearning(ex,tentative,{aide:true});
    brancherActiviteLearning(zone,ex,tentative,{aide:true,reponse:function(){},choix:function(){}});
  }
}

/* --- La charte, remise d'aplomb partout -----------------------------------
   L'audit des vingt-six ecrans a montre trois choses : le Plan du jour parle
   une autre langue graphique que le reste de l'appli (bandeau orange, panneau
   violet fonce, bouton dore), deux boutons de la modale de bilan ecrivent en
   violet fonce sur vert fonce et sont donc illisibles, et les boutons de
   taille de texte font 28 pixels la ou un doigt d'enfant en demande 44.
   Tout cela vit dans index.html, qu'on ne peut pas republier d'ici : on le
   corrige par une feuille de style posee par-dessus. */
var CSS_CHARTE='mark{background:#e4d8fa;color:#3d2466;border-radius:5px;padding:1px 3px}'
 +'.sd-activity.sd-flash{background:#fff0b7;color:#6b4a07}'
 +'section.plan.sd-plan{background:#f4e9fb;color:#2e1a47}'
 +'section.plan.sd-plan h2,section.plan.sd-plan h2 .cpta{color:#4b2e83}'
 +'.plan.sd-plan .chap.sd-school-chapter{background:#ffffff;color:#2e1a47}'
 +'.plan.sd-plan .sd-plan-actions{background:#ffffff}'
 +'.sd-plan-revise{background:#6b46a8;color:#ffffff}'
 +'.interro{background:#fff0b7;color:#6b4a07}'
 +'dialog.sd-bilan .sd-bilan-close{background:#e9dff5;color:#4b2e83}'
 +'dialog.sd-bilan .sd-bilan-actions button{background:#e9dff5;color:#4b2e83;border:0}'
 +'dialog.sd-bilan .sd-bilan-actions button:last-child{background:#6b46a8;color:#ffffff}'
 +'.reglages button.mini{min-width:44px;min-height:44px}'
 /* Scapin avait une carte a lui sur la page d'accueil et dans le plan du jour,
    posee la en dur, au-dessus des vrais devoirs du cahier de texte. La piece
    reste accessible depuis le Francais : elle ne passe plus devant la geo et
    l'espagnol a rendre. */
 +'.sd-scapin-carte.sd-signature-scapin,.sd-scapin-carte.chap,.sd-scapin-carte.iv-task{display:none}';
(function(){
  function poser(){
    if(document.getElementById('charteCss')||!document.head)return;
    var s=document.createElement('style');s.id='charteCss';s.textContent=CSS_CHARTE;
    document.head.appendChild(s);
  }
  poser();
  if(!document.getElementById('charteCss'))
    document.addEventListener('DOMContentLoaded',poser);
})();
