import {stabilo, carte} from './socle.js';
/* « À retenir » : une liste cochee, une idee par ligne. */
export default {
  nom:'retenir',
  rendre:function(b){
    var l=(b.items||[]).map(function(t){
      return '<li><i aria-hidden="true">&#10004;</i><span>'+stabilo(t)+'</span></li>';
    }).join('');
    return carte(b,'rouge','<ul class="b-retenir">'+l+'</ul>');
  }
};
