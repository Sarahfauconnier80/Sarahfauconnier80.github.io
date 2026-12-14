import {esc, carte} from './socle.js';
/* Une carte mentale : une idee au centre, ses branches autour. Rendue en
   SVG pour rester nette a tous les zooms et lisible sans zoomer. */
export default {
  nom:'carte-mentale',
  rendre:function(b){
    var br=(b.branches||[]), n=br.length||1, R=86, cx=160, cy=120;
    var traits='', noeuds='';
    br.forEach(function(t,i){
      var a=(-90+i*360/n)*Math.PI/180;
      var x=cx+Math.cos(a)*R, y=cy+Math.sin(a)*R;
      traits+='<line x1="'+cx+'" y1="'+cy+'" x2="'+x+'" y2="'+y+'" stroke="#9A7AD1" stroke-width="2"/>';
      noeuds+='<g><rect x="'+(x-52)+'" y="'+(y-15)+'" width="104" height="30" rx="15" fill="#F3EEFC" stroke="#7B3FE4"/>'
        +'<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="11" fill="#2E1A47">'+esc(t)+'</text></g>';
    });
    return carte(b,'violet','<div class="b-defile"><svg viewBox="0 0 320 240" class="b-mentale" role="img" aria-label="'+esc(b.titre||'Carte mentale')+'">'
      +traits+'<circle cx="'+cx+'" cy="'+cy+'" r="46" fill="#7B3FE4"/>'
      +'<text x="'+cx+'" y="'+(cy+5)+'" text-anchor="middle" font-size="13" fill="#fff" font-weight="700">'+esc(b.centre||'')+'</text>'
      +noeuds+'</svg></div>');
  }
};
