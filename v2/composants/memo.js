import {stabilo, carte} from './socle.js';
/* Le memo express : trois lignes a puces, pas une de plus. */
export default {
  nom:'memo',
  rendre:function(b){
    var l=(b.items||[]).map(function(t){return '<li>'+stabilo(t)+'</li>';}).join('');
    return carte(b,'vert','<ul class="b-puces">'+l+'</ul>');
  }
};
