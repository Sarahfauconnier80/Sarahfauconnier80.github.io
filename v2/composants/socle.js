/* Les briques communes a tous les composants pedagogiques.
   Un composant exporte : nom, rendre(bloc) -> HTML, et parfois brancher(). */
export function esc(s){
  return String(s==null?'':s).replace(/[&<>"]/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];
  });
}
/* Le surlignage facon Stabilo : ==texte== dans les donnees devient un
   surlignage jaune. C'est la seule syntaxe a retenir pour ecrire une fiche.
   **gras** et __italique__ marchent aussi. */
export function stabilo(s){
  return esc(s)
    .replace(/==([^=]+)==/g,'<mark class="b-stabilo">$1</mark>')
    .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')
    .replace(/__([^_]+)__/g,'<i>$1</i>');
}
/* L'etiquette coloree posee au-dessus de chaque encadre, comme sur la maquette. */
export function pastille(bloc,couleurParDefaut){
  if(!bloc.titre)return '';
  var c=bloc.couleur||couleurParDefaut||'violet';
  return '<h2 class="b-pastille b-'+esc(c)+'">'
    +(bloc.ico?'<span class="b-ico" aria-hidden="true">'+esc(bloc.ico)+'</span>':'')
    +esc(bloc.titre)+'</h2>';
}
export function carte(bloc,couleur,corps){
  return '<section class="b-bloc">'+pastille(bloc,couleur)
    +'<div class="b-corps">'+corps+'</div></section>';
}
export function vignette(it){
  /* alt vide et fond lavande : si le fichier manque, il reste un carre propre
     a la place, jamais une icone d'image cassee au milieu de la lecon. */
  if(it.img)return '<img class="b-vignette" src="'+esc(it.img)+'" alt="" loading="lazy">';
  if(it.emoji)return '<span class="b-vignette b-vide" aria-hidden="true">'+esc(it.emoji)+'</span>';
  return '';
}
