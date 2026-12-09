/* Banque v1. Les règles et le vocabulaire proviennent des chapitres locaux indiqués.
   Les distracteurs sont des exemples originaux, jamais du texte d’élève. */
var BANQUE_FLASH_LANGUES={
  'ang-c1':[
    ['age-be','grammaire','Complète : I ___ 12 years old.',['have','am','are'],1,'En anglais, l’âge se dit avec BE : I am.'],
    ['lieu-question','construction','Remets dans l’ordre : live / you / where / do.',['Where do you live?','Do where you live?','Where you live do?'],0,'Where + do + you + live.']
  ],
  'ang-c2':[
    ['portrait-have','grammaire','Complète : She ___ brown hair.',['have','has','is'],1,'Avec she, HAVE devient has.'],
    ['portrait-question','construction','Remets dans l’ordre : shy / she / is.',['She shy is?','Shy is she?','Is she shy?'],2,'Dans la question, is précède le sujet.']
  ],
  'ang-c4':[
    ['anglais-be','grammaire','Complète : She ___ English.',['are','is','am'],1,'Avec she, BE prend la forme is.'],
    ['anglais-question','construction','Mets « She is English » à la forme interrogative.',['Is she English?','She English is?','Does she is English?'],0,'Inverse is et she pour poser la question.']
  ],
  'ang-christmas':[
    ['can-negation','grammaire','Comment dire « Nous ne pouvons pas aller nager » ?',['We don’t can go swimming.','We can’t go swimming.','We can’t goes swimming.'],1,'CAN se nie avec can’t, suivi de la base verbale.'],
    ['can-question','construction','Remets dans l’ordre : can / decorate / you / a tree.',['You can decorate a tree?','Can decorate you a tree?','Can you decorate a tree?'],2,'CAN + sujet + base verbale pour poser la question.']
  ],
  'esp-u2':[
    ['tener-age','grammaire','Complète : ___ doce años.',['Soy','Tengo','Estoy'],1,'L’âge s’exprime avec TENER : tengo.'],
    ['presentacion','construction','Remets dans l’ordre : doce años / tengo / y / vivo en Madrid.',['Tengo doce años y vivo en Madrid.','Vivo doce años y tengo en Madrid.','Doce años vivo y tengo en Madrid.'],0,'Tengo introduit l’âge. Vivo en introduit le lieu.']
  ],
  'esp-retrato':[
    ['accord','grammaire','Complète : Ella es ___.',['trabajador','trabajadoras','trabajadora'],2,'Avec ella, trabajador prend un -a.'],
    ['portrait-moral','construction','Remets dans l’ordre : es / curiosa / y / rebelde.',['Curiosa y es rebelde.','Es curiosa y rebelde.','Es y curiosa rebelde.'],1,'SER vient avant les adjectifs. Y relie les deux traits.']
  ],
  'esp-s3-mexico':[
    ['ser-pays','grammaire','Complète : México ___ un país hispanohablante.',['está','son','es'],2,'SER sert ici à dire ce qu’est le Mexique : es.'],
    ['hay-piramides','construction','Remets dans l’ordre : pirámides / hay / de México / en el Valle.',['Hay pirámides en el Valle de México.','En el hay pirámides Valle de México.','Pirámides en el de México Valle hay.'],0,'HAY signifie « il y a ». Il vient ici avant pirámides.']
  ]
};

function traceFlashLangues(p,it,bon){
  var traces=p.sdFlashLangues||(p.sdFlashLangues={});
  var prec=traces[it.flashCle], ajd=jour();
  if(bon&&prec&&!prec.rate&&prec.echeance>ajd)return;
  var niveau=bon&&prec&&!prec.rate?Math.min(3,prec.niveau+1):0;
  traces[it.flashCle]={niveau:niveau,rate:!bon,date:ajd,echeance:jour([1,3,7,15][niveau])};
}

function chapitresFlashLangues(fiches,p){
  var etudies=fiches.filter(function(f){
    var suivi=p.fiches[f.id];
    return suivi&&(suivi.vues||suivi.fois||suivi.v||suivi.q);
  });
  return etudies.length?etudies:fiches.filter(function(f){return f.matiere==='ANG';});
}

function choisirFlashLangues(sources,p){
  var ajd=jour(), traces=p.sdFlashLangues||{};
  function item(meta,d,cle,kind,q,ancienneCle){
    return {fid:meta.id,meta:meta,d:d,qi:-1,q:q,vkey:ancienneCle||'flash:'+cle,flashCle:meta.id+':'+cle,flashGenre:kind};
  }
  var pool=sources.filter(Boolean).flatMap(function(source){
    var f=source.f,d=source.d;
    var vocab=questionsVocab(d,f.id,f,nomMat(f.matiere).toLocaleLowerCase('fr')).filter(function(x){return x.q.t==='qcm';});
    return vocab.map(function(x){return item(f,d,'vocab:'+x.vkey,'vocabulaire',x.q,x.vkey);})
      .concat((BANQUE_FLASH_LANGUES[f.id]||[]).map(function(x){
        return item(f,d,x[0],x[1],{t:'qcm',q:x[2],o:x[3],r:x[4],e:x[5]});
      }));
  });
  function rang(it){
    var t=traces[it.flashCle];
    if(!t)return niveauV(p,it.fid,it.vkey)===0?0:1;
    if(t.echeance<=ajd)return t.rate?0:2;
    return t.date===ajd?4:3;
  }
  function recence(it){
    var f=p.fiches[it.fid]||{};
    return String(f.date||it.meta.ajout||'');
  }
  function comparer(a,b){
    return rang(a)-rang(b)||recence(b).localeCompare(recence(a))||a.flashCle.localeCompare(b.flashCle);
  }
  function selection(code){
    var vus=new Set();
    var disponibles=pool.filter(function(it){return it.meta.matiere===code;}).sort(comparer).filter(function(it){
      var cle=it.flashGenre==='vocabulaire'?it.vkey:it.q.q;
      if(vus.has(cle))return false;
      vus.add(cle);return true;
    });
    var choisis=[];
    [['vocabulaire',3],['grammaire',1],['construction',1]].forEach(function(regle){
      choisis=choisis.concat(disponibles.filter(function(it){return it.flashGenre===regle[0];}).slice(0,regle[1]));
    });
    return choisis.concat(disponibles.filter(function(it){return !choisis.includes(it);}).slice(0,5-choisis.length));
  }
  var anglais=selection('ANG'), espagnol=selection('ESP');
  return anglais.flatMap(function(it,i){return espagnol[i]?[it,espagnol[i]]:[it];}).concat(espagnol.slice(anglais.length));
}
