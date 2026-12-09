function diagrammeSymetrie(axiale,triangle){
  var trace=axiale?'<path stroke="#7052a0" stroke-dasharray="5 4" d="M140 10v100"/><path d="M133 53h7v7"/>':'';
  var image=triangle
    ?(axiale?'<polygon points="65,60 95,28 102,87"/><polygon points="215,60 185,28 178,87"/>':'<polygon points="65,60 95,28 102,87"/><polygon points="215,60 185,92 178,33"/>'):'';
  var texte=axiale?'La droite (d) coupe [AA′] à angle droit en H. AH = HA′.':'A, O et A′ sont alignés. O est au milieu de [AA′] : OA = OA′.';
  if(triangle)texte+=axiale?' Les deux triangles ont la même taille et sont disposés en miroir.':' Le second triangle s’obtient par un demi-tour du premier autour de O.';
  return '<figure class="lb-schema-semaine"><svg width="280" height="114" viewBox="0 0 280 114" aria-hidden="true">'
    +'<g fill="#e1d6f5" stroke="#7052a0" stroke-width="2">'+image+'</g><g stroke="#342950" fill="none" stroke-width="2">'
    +trace+'<path d="M65 60h150m-112-5v10m73-10v10"/></g>'
    +'<g fill="#342950"><circle cx="65" cy="60" r="4"/><circle cx="140" cy="60" r="4"/><circle cx="215" cy="60" r="4"/>'
    +'<text x="54" y="52">A</text><text x="216" y="52">A′</text><text x="145" y="75">'+(axiale?'H':'O')+'</text>'
    +(axiale?'<text x="148" y="21">(d)</text>':'')+'</g></svg><figcaption>'+texte+'</figcaption></figure>';
}

function rappelEvaluation(sources,question,choix,correct,indice,explication){
  return {sources:sources,question:question,choix:choix,correct:[correct],indice:[indice],explication:explication};
}

PARCOURS_FICHES_LEARNING['math-axiale']={
  titre:'Maths · Symétrie axiale',
  fiches:[
    {titre:'Où placer le point miroir ?',diagramme:function(){return diagrammeSymetrie(true,false);},
      chaine:['Trace la perpendiculaire','Repère H sur l’axe','Reporte AH de l’autre côté'],
      definitions:[['Axe','Droite du miroir. Un point placé sur l’axe reste à sa place.'],['Médiatrice','Droite perpendiculaire au segment qui passe par son milieu. Ici, (d) est la médiatrice de [AA′] quand A est hors de l’axe.']],
      exemple:'A est à 3 cm de l’axe. Sur la même perpendiculaire, A′ est à 3 cm de l’autre côté.'},
    {titre:'Comment construire une figure miroir ?',diagramme:function(){return diagrammeSymetrie(true,true);},
      chaine:['Construis chaque sommet','Relie les points dans le même ordre','Vérifie comme au miroir'],
      definitions:[['Ce qui reste','Longueurs, angles, aires, alignement et parallélisme.'],['Ce qui change','Le sens d’orientation est inversé. Deux figures peuvent être superposables après un retournement.']],
      exemple:'Le segment image d’un segment de 7 cm mesure 7 cm.'},
    {titre:'Axe ou centre ?',diagramme:function(){return diagrammeSymetrie(true,true)+diagrammeSymetrie(false,true);},
      definitions:[['Symétrie axiale','Pliage autour d’une droite. Le carré a quatre axes, le rectangle non carré en a deux et le triangle équilatéral en a trois.'],['Symétrie centrale','Demi-tour autour d’un point. Un parallélogramme a un centre à l’intersection des diagonales ; un parallélogramme quelconque peut n’avoir aucun axe.']],
      exemple:'Un cercle a une infinité d’axes. Chacun passe par son centre.'}
  ],
  rappels:[
    rappelEvaluation([0,2,5,11,12],'Quelle droite traces-tu d’abord par A ?',['Une parallèle à l’axe','Une perpendiculaire à l’axe','Une droite au hasard'],1,'Cherche la droite qui coupe l’axe à angle droit.','[AA′] doit être perpendiculaire à l’axe.'),
    rappelEvaluation([3,14,15,18,19],'L’image d’un segment de 7 cm mesure…',['3,5 cm','14 cm','7 cm'],2,'Au miroir, la figure garde sa taille.','Une symétrie axiale conserve les longueurs.'),
    rappelEvaluation([6,7,9,10,17],'Combien d’axes a un rectangle qui n’est pas carré ?',['Deux','Quatre','Aucun'],0,'Essaie les droites passant par les milieux des côtés.','Les deux axes passent par les milieux de côtés opposés.')
  ]
};

PARCOURS_FICHES_LEARNING['math-symetrie']={
  titre:'Maths · Symétrie centrale',
  fiches:[
    {titre:'Que fait un demi-tour ?',diagramme:function(){return diagrammeSymetrie(false,false);},
      chaine:['Aligne A, O et A′','Place A′ de l’autre côté de O','Vérifie OA = OA′'],
      definitions:[['Centre O','Point autour duquel la figure tourne de 180°. O reste à sa place.'],['Milieu','O est sur [AA′] et les deux distances au centre sont égales.']],
      exemple:'Si A est à 4 cm de O, A′ se trouve à 4 cm de O dans la direction opposée.'},
    {titre:'Comment construire la figure ?',diagramme:function(){return diagrammeSymetrie(false,true);},
      chaine:['Trace la droite par A et O','Reporte OA au-delà de O','Recommence pour les autres sommets'],
      definitions:[['Au compas','Pique en O, ouvre jusqu’à A, puis marque A′ sur la droite de l’autre côté.'],['Au quadrillage','Si tu vas de A vers O de deux carreaux à droite et un vers le haut, refais ce déplacement depuis O.']],
      exemple:'Relie les sommets images dans le même ordre que sur la figure de départ.'},
    {titre:'Quelles propriétés restent ?',diagramme:function(){return diagrammeSymetrie(false,true);},
      definitions:[['Mesures','Les longueurs, angles et aires sont conservés. Une droite image est parallèle à la droite initiale ou confondue avec elle si elle passe par O.'],['Centre de la figure','Après un demi-tour, la figure se superpose à elle-même. Pour un parallélogramme, le centre est l’intersection des diagonales.'],['Axe et centre','Un axe repose sur un pliage. Un centre repose sur un demi-tour.']],
      exemple:'Un cercle reste de même rayon ; le centre de son image est le symétrique de son centre.'
    }
  ],
  rappels:[
    rappelEvaluation([0,1,2,8],'Quel point est au milieu de [AA′] ?',['A','A′','O'],2,'Le centre est à égale distance du point et de son image.','O est le milieu de [AA′].'),
    rappelEvaluation([16,19],'De A à O : 3 carreaux à droite. Depuis O, comment atteindre A′ ?',['Encore 3 à droite','3 à gauche','1 à droite'],0,'Continue dans le même sens après O.','On reproduit le même déplacement depuis O.'),
    rappelEvaluation([11,12,13,14,18],'Où se trouve le centre d’un parallélogramme ?',['Au milieu d’un côté','À l’intersection des diagonales','Sur un sommet'],1,'Cherche le milieu commun des deux diagonales.','Les diagonales du parallélogramme se coupent en leur milieu.')
  ]
};

function diagrammeScapin(){
  return '<figure class="lb-schema-semaine"><img class="lb-theatre-image" src="assets/learning-theatre/aparte.webp" width="260" height="140" alt="">'
    +'<figcaption>Illustration du décalage d’information, sans reproduire une mise en scène précise.</figcaption></figure>';
}

PARCOURS_FICHES_LEARNING['fr-scapin']={
  titre:'Français · Scapin, II.7',
  fiches:[
    {titre:'Qui connaît la vérité ?',diagramme:diagrammeScapin,
      chaine:['Scapin invente','Géronte croit','Le public comprend la ruse'],
      definitions:[['Enjeu','Scapin veut obtenir cinq cents écus de Géronte pour Léandre. Il invente une histoire d’enlèvement.'],['Comique de situation','Le spectateur voit le piège alors que Géronte croit le récit.']],
      exemple:'Pour justifier, associe le décalage entre les personnages à l’effet produit sur le public.'},
    {titre:'Comment Scapin construit-il sa ruse ?',diagramme:diagrammeScapin,
      chaine:['Il feint la panique','Il raconte une promenade','La galère s’éloigne','Il exige une rançon'],
      definitions:[['Suspense','Scapin retarde l’explication pour inquiéter Géronte.'],['Caractère et répétition','L’avarice de Géronte nourrit le comique. Le retour de la question sur la galère montre qu’il reste fixé sur le même problème.']],
      exemple:'Cherche dans le cours un moment où Géronte s’intéresse davantage à la somme qu’au danger raconté.'},
    {titre:'Comment la scène rend-elle la ruse visible ?',diagramme:diagrammeScapin,
      definitions:[['Mise en scène','Le jeu du corps, les objets et le rythme modifient l’effet produit par le texte.'],['La bourse','Dans la mise en scène étudiée, les gestes autour de la bourse rendent visible l’attachement de Géronte à l’argent.'],['Méthode','Nomme le procédé, indique un détail précis, puis explique l’effet sur le spectateur.']],
      exemple:'Retarder le moment où la bourse change de main traduit l’hésitation de Géronte et prolonge le comique.'}
  ],
  rappels:[
    rappelEvaluation([2,3,8,19],'Qui croit que Léandre est retenu sur une galère ?',['Scapin','Géronte','Le public informé'],1,'Scapin invente le récit. Qui en est la cible ?','Scapin convainc Géronte ; le public comprend que le récit est faux.'),
    rappelEvaluation([5,6,16],'Pourquoi Scapin retarde-t-il son explication ?',['Pour inquiéter Géronte','Pour quitter la scène','Pour avouer tout de suite'],0,'Observe l’effet de son jeu sur Géronte.','Il crée du suspense et prépare sa demande d’argent.'),
    rappelEvaluation([11,13,14,18],'Quel détail de mise en scène montre le rapport de Géronte à l’argent ?',['Le rideau','La couleur du plateau','Son jeu avec la bourse'],2,'Pense à l’objet qu’il hésite à céder.','Les gestes autour de la bourse mettent l’avarice en évidence.')
  ]
};
