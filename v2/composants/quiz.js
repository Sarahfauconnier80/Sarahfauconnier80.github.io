import {stabilo, esc, carte} from './socle.js';
import {modifier} from '../app/profil.js';
/* Un quiz court, pose dans la fiche : une question a la fois, correction
   immediate, et les points vont dans le meme compteur que la version 1. */
export default {
  nom:'quiz',
  rendre:function(b){
    return carte(b,'violet','<div class="b-quiz" data-pos="0">'
      +'<p class="b-compteur"></p><p class="b-question"></p>'
      +'<div class="b-choix"></div><p class="b-verdict" role="status"></p>'
      +'<button type="button" class="b-suivant" hidden>Question suivante</button></div>');
  },
  brancher:function(racine,b){
    var z=racine.querySelector('.b-quiz'); if(!z)return;
    var qs=b.questions||[], pos=0, justes=0;
    var cpt=z.querySelector('.b-compteur'), qel=z.querySelector('.b-question'),
        cel=z.querySelector('.b-choix'), vel=z.querySelector('.b-verdict'),
        sui=z.querySelector('.b-suivant');
    function poser(){
      var q=qs[pos];
      if(!q){
        cpt.textContent=''; qel.textContent='';
        cel.innerHTML=''; sui.hidden=true;
        vel.innerHTML='<b>'+justes+' sur '+qs.length+'</b>';
        modifier(function(p){p.pts=(p.pts||0)+justes*10;p.qcm=(p.qcm||0)+1;
          if(justes===qs.length)p.parfaits=(p.parfaits||0)+1;});
        return;
      }
      cpt.textContent='Question '+(pos+1)+' sur '+qs.length;
      qel.innerHTML=stabilo(q.q);
      vel.textContent=''; sui.hidden=true;
      cel.innerHTML=q.o.map(function(o,i){
        return '<button type="button" data-i="'+i+'">'+stabilo(o)+'</button>';
      }).join('');
      cel.querySelectorAll('button').forEach(function(bt){
        bt.onclick=function(){
          var bon=Number(bt.dataset.i)===q.r;
          if(bon)justes++;
          cel.querySelectorAll('button').forEach(function(x){
            x.disabled=true;
            if(Number(x.dataset.i)===q.r)x.classList.add('b-ok');
            else if(x===bt)x.classList.add('b-ko');
          });
          vel.innerHTML=(bon?'<b class="b-ok-txt">Bravo.</b> ':'<b class="b-ko-txt">Pas encore.</b> ')+stabilo(q.e||'');
          sui.hidden=false;
        };
      });
    }
    sui.onclick=function(){pos++;poser();};
    poser();
  }
};
