function partiesRestantes(p){
  return Math.max(0,3-(p.jeuxJour===jour()?(p.jeuxParties||0):0));
}

function soldePieces(p){
  return (p.jetons||0).toLocaleString('fr-FR');
}

var retourPartie=function(){go('');};

function vueJeux(reprendre){
  stopVoix();
  var p=lire(), reste=partiesRestantes(p);
  var retour=reprendre||function(){go('');};
  var jeux=[
    ['ballons','Ballons','Éclate les ballons',vueBallon,'jB','Pop star !'],
    ['mot','Mot éclair','Retrouve les mots',vueMotEclair,'jE','Éclair du vocabulaire !'],
    ['fruits','Découpe fruitée','Tranche les fruits',jeuFruits,'jFruits','Ninja de la pastèque !'],
    ['flechettes','Fléchettes','Vise au bon moment',jeuFlechettes,'jFleches','Œil de lynx !'],
    ['etoiles','Constellation','Relie les points',jeuConstellation,'jConstellation','Maître de la galaxie !'],
    ['glacage','Atelier glaçage','Décore un cupcake',jeuGlacage,'jGlacage','Cuistot dingo !'],
    ['galets','Galets','Crée des ondulations',jeuGalets,'jGalets','Maître Zen !'],
    ['miroir','Miroir express','Dessine le reflet',jeuMiroir,'jMiroir','As du miroir !']
  ];
  var actif=p.jetons>0&&reste>0;
  APP.innerHTML='<main class="sd-games-room"><button type="button" class="sd-game-back">← Retour</button>'
    +'<header class="sd-games-header"><div><h1>Salle de jeux</h1>'
    +'<p>'+reste+' / 3 parties disponibles</p><small>1 jeton = 30 secondes</small></div>'
    +'<span class="sd-coin" aria-label="'+soldePieces(p)+' jetons">'+soldePieces(p)+'</span></header>'
    +'<details class="sd-games-regles"><summary>Comment gagner des jetons ?</summary>'
    +'<p>1 jeton par session : sans-faute ou toutes les erreurs corrigées.</p>'
    +'<p>1 jeton de régularité tous les 500 nouvelles étoiles.</p>'
    +'<label>Prochain jeton <progress max="'+SEUIL_REGULARITE+'" value="'+progressionJeton(p)+'"></progress></label>'
    +'<p>'+progressionJeton(p)+' / '+SEUIL_REGULARITE+' nouvelles étoiles</p></details>'
    +'<div class="sd-games-list">'+jeux.map(function(j,i){
      return '<button type="button" id="'+j[4]+'" data-game="'+i+'"'+(actif?'':' disabled')+'>'
        +'<img class="sd-game-art" src="assets/stardust-art/'+j[0]+'.webp" width="160" height="160" alt="">'
        +'<span><strong>'+j[1]+'</strong><small>'+j[2]+'</small></span></button>';
    }).join('')+'</div></main>';
  window.scrollTo(0,0);
  APP.querySelector('.sd-game-back').onclick=retour;
  APP.querySelectorAll('[data-game]').forEach(function(b){
    b.onclick=function(){
      var jeu=jeux[Number(b.dataset.game)];
      lancerAvecPiece(b,function(){
        retourPartie=retour;
        motPartie=jeu[5];
        jeu[3]();
      },function(){vueJeux(reprendre);});
    };
  });
}

var motPartie='';
function encouragementPartie(){
  return motPartie&&Math.random()<.58?motPartie:encouragementFlow('bon');
}

function lancerAvecPiece(bouton,lancer,refus){
  var cle=CLE();
  bouton.disabled=true;
  function verifier(){
    if(!bouton.isConnected||CLE()!==cle)return;
    try{
      if(depenserJeton())lancer();
      else refus();
    }catch(e){if(bouton.isConnected)bouton.disabled=false;}
  }
  if(navigator.locks)navigator.locks.request(cle+':partie',verifier).catch(function(){if(bouton.isConnected)bouton.disabled=false;});
  else verifier();
}

function partieCourte(titre,consigne,installer){
  APP.innerHTML='<main class="sd-game-view"><header class="sd-game-top">'
    +'<button type="button" class="sd-game-back">← Quitter</button><span class="sd-game-clock">30 s</span>'
    +'</header><h1>'+titre+'</h1><p>'+consigne+'</p>'
    +'<div class="sd-game-stage"></div></main>';
  window.scrollTo(0,0);
  var vue=APP.querySelector('.sd-game-view'), scene=vue.querySelector('.sd-game-stage');
  var chrono=vue.querySelector('.sd-game-clock'), fin=performance.now()+30000;
  var retour=retourPartie;
  vue.querySelector('.sd-game-back').onclick=retour;
  var resultat=installer(scene);
  var tic=setInterval(function(){
    if(!vue.isConnected){clearInterval(tic);return;}
    var reste=Math.max(0,Math.ceil((fin-performance.now())/1000));
    chrono.textContent=reste+' s';
    if(reste>0)return;
    clearInterval(tic);
    if(resultat.reveler)resultat.reveler();
    scene.inert=true;
    chrono.textContent='Terminé';
    vue.querySelector('.sd-game-back').remove();
    vue.insertAdjacentHTML('beforeend','<div class="sd-game-summary"><p role="status">'+esc(encouragementPartie())+'</p><p>'+resultat.score()+'</p>'
      +'<button type="button" class="sd-game-back">Reprendre</button></div>');
    var reprise=vue.querySelector('.sd-game-back');
    reprise.onclick=retour;
    reprise.focus();
  },100);
}

function jeuFruits(){
  partieCourte('Découpe fruitée','Glisse sur les fruits ou touche-les.',function(scene){
    var fruits=['🍓','🥝','🍊','🍉','🍐','🍑'], score=0, glisse=false;
    scene.classList.add('sd-fruit-grid');
    scene.innerHTML=fruits.map(function(_,i){
      return '<button type="button" data-fruit="'+i+'" aria-label="Couper le fruit '+(i+1)+'">'+fruits[i]+'</button>';
    }).join('');
    function couper(b){
      if(!b||b.disabled)return;
      score++;
      b.disabled=true;
      b.classList.add('sd-fruit-cut');
      b.innerHTML='<span>'+b.textContent+'</span><span>'+b.textContent+'</span>';
      setTimeout(function(){
        if(!b.isConnected||scene.inert)return;
        b.classList.remove('sd-fruit-cut');
        b.textContent=fruits[(score+Number(b.dataset.fruit))%fruits.length];
        b.disabled=false;
      },320);
    }
    scene.onpointerdown=function(e){glisse=true;couper(e.target.closest('[data-fruit]'));};
    scene.onpointermove=function(e){
      if(!glisse||!e.buttons)return;
      var cible=document.elementFromPoint(e.clientX,e.clientY);
      if(cible&&scene.contains(cible))couper(cible.closest('[data-fruit]'));
    };
    scene.onpointerup=scene.onpointercancel=function(){glisse=false;};
    scene.onclick=function(e){if(e.detail===0)couper(e.target.closest('[data-fruit]'));};
    return {score:function(){return score+' fruits coupés';}};
  });
}

function jeuFlechettes(){
  partieCourte('Fléchettes','Lance quand le repère passe au centre.',function(scene){
    var impacts=0, essais=0, origine=performance.now();
    scene.innerHTML='<div class="sd-target" aria-hidden="true">◎</div><div class="sd-aim" aria-hidden="true"><i></i></div>'
      +'<button type="button" class="sd-game-back">Lancer</button><p class="sd-live" role="status">Prêt</p>';
    var repere=scene.querySelector('i'), signal=scene.querySelector('.sd-live');
    function position(){return (1-Math.cos((performance.now()-origine)*Math.PI/1000))/2;}
    function animer(){
      if(!scene.isConnected||scene.inert)return;
      repere.style.left=position()*100+'%';
      requestAnimationFrame(animer);
    }
    animer();
    scene.querySelector('button').onclick=function(){
      essais++;
      var touche=Math.abs(position()-.5)<.2;
      if(touche)impacts++;
      signal.textContent=touche?'Cible touchée':'À côté';
      scene.querySelector('.sd-target').classList.toggle('on',touche);
    };
    return {score:function(){return impacts+' cibles touchées sur '+essais;}};
  });
}

function jeuConstellation(){
  partieCourte('Constellation','Relie les étoiles dans l’ordre.',function(scene){
    var points=[[16,63],[29,27],[51,42],[70,18],[84,53],[60,76]];
    var suivant=0, complet=0;
    scene.classList.add('sd-constellation');
    scene.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline /></svg>'
      +points.map(function(p,i){
        return '<button type="button" data-star="'+i+'" style="left:'+p[0]+'%;top:'+p[1]+'%" aria-label="Étoile '+(i+1)+'">'+(i+1)+'</button>';
      }).join('');
    var ligne=scene.querySelector('polyline');
    scene.onclick=function(e){
      var b=e.target.closest('[data-star]');
      if(!b||Number(b.dataset.star)!==suivant)return;
      b.classList.add('on');
      suivant++;
      ligne.setAttribute('points',points.slice(0,suivant).map(function(p){return p.join(',');}).join(' '));
      if(suivant!==points.length)return;
      complet++;
      setTimeout(function(){
        if(!scene.isConnected||scene.inert)return;
        ligne.removeAttribute('points');
        scene.querySelectorAll('.on').forEach(function(el){el.classList.remove('on');});
        suivant=0;
      },520);
    };
    return {score:function(){return complet+' constellations reliées';}};
  });
}

function jeuGlacage(){
  partieCourte('Atelier glaçage','Choisis trois décorations par cupcake.',function(scene){
    var choix=['🍓','🍒','🫐','✦'], faits=0, posees=0;
    scene.innerHTML='<div class="sd-cupcake" aria-hidden="true"><span>🧁</span><div></div></div>'
      +'<div class="sd-game-palette">'+choix.map(function(x,i){
        return '<button type="button" data-deco="'+i+'" aria-label="Ajouter '+['une fraise','une cerise','des myrtilles','une étoile'][i]+'">'+x+'</button>';
      }).join('')+'</div>';
    var gateau=scene.querySelector('.sd-cupcake div');
    scene.onclick=function(e){
      var b=e.target.closest('[data-deco]');
      if(!b||posees===3)return;
      gateau.insertAdjacentHTML('beforeend','<span>'+choix[Number(b.dataset.deco)]+'</span>');
      if(++posees<3)return;
      faits++;
      setTimeout(function(){if(!scene.inert){gateau.replaceChildren();posees=0;}},620);
    };
    return {score:function(){return faits+' cupcakes décorés';}};
  });
}

function jeuGalets(){
  partieCourte('Galets','Dépose des galets dans l’eau.',function(scene){
    var poses=0, audio;
    scene.innerHTML='<button type="button" class="sd-pond" aria-label="Déposer un galet"></button>'
      +'<button type="button" class="sd-game-back sd-sound" aria-pressed="false">Son</button>';
    var etang=scene.querySelector('.sd-pond'), son=scene.querySelector('.sd-sound');
    son.onclick=function(){
      var actif=son.getAttribute('aria-pressed')==='true';
      if(!actif){
        if(!window.AudioContext)return;
        if(!audio)audio=new AudioContext();
        audio.resume().catch(function(){});
      }
      son.setAttribute('aria-pressed',String(!actif));
    };
    etang.onclick=function(e){
      poses++;
      var r=etang.getBoundingClientRect();
      var onde=document.createElement('span');
      onde.style.left=(e.detail?e.clientX-r.left:r.width/2)+'px';
      onde.style.top=(e.detail?e.clientY-r.top:r.height/2)+'px';
      etang.appendChild(onde);
      setTimeout(function(){onde.remove();},950);
      if(!audio||son.getAttribute('aria-pressed')!=='true')return;
      var o=audio.createOscillator(), g=audio.createGain(), t=audio.currentTime;
      o.frequency.setValueAtTime(370,t);o.frequency.exponentialRampToValueAtTime(165,t+.18);
      g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);
      o.connect(g);g.connect(audio.destination);o.start();o.stop(t+.23);
    };
    return {score:function(){return poses+' galets déposés';}};
  });
}

function jeuMiroir(){
  partieCourte('Miroir express','Reproduis la figure de l’autre côté du miroir.',function(scene){
    var figures=[[2,8,14,20],[0,6,12,13],[1,8,15,20,27],[2,9,15,21,26],[0,7,13,20,24]];
    var faits=0, source, cible, placees, fini;
    scene.classList.add('sd-symmetry');
    function transformer(i){
      return Math.floor(i/6)*6+(5-i%6);
    }
    function grille(){
      source=figures[faits%figures.length];
      cible=source.map(transformer);
      placees=new Set();fini=false;
      scene.innerHTML='<div class="sd-sym-grid">'
        +Array.from({length:30},function(_,i){
          if(i%6<3)return '<span class="'+(source.includes(i)?'source':'')+'" aria-hidden="true"></span>';
          return '<button type="button" data-cell="'+i+'" aria-label="Ligne '+(Math.floor(i/6)+1)+', colonne '+(i%6+1)+'"></button>';
        }).join('')+'</div>';
    }
    grille();
    scene.onclick=function(e){
      var b=e.target.closest('[data-cell]');
      if(!b||fini)return;
      var i=Number(b.dataset.cell);
      if(placees.has(i))return;
      if(!cible.includes(i)){
        b.classList.add('essai');
        setTimeout(function(){b.classList.remove('essai');},330);
        return;
      }
      placees.add(i);b.classList.add('on');
      if(placees.size!==cible.length)return;
      fini=true;faits++;
      var plateau=scene.firstElementChild;
      plateau.classList.add('reussi');
      setTimeout(function(){if(scene.isConnected&&!scene.inert)grille();},720);
    };
    return {
      score:function(){return faits+' dessins complétés';},
      reveler:function(){
        cible.forEach(function(i){scene.querySelector('[data-cell="'+i+'"]').classList.add('solution');});
      }
    };
  });
}
