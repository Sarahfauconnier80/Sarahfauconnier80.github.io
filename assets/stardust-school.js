var MATIERES_STARDUST={
  MATH:['Maths','#202124'], FR:['Français','#4E9ED4'], ANG:['Anglais','#E9C4B7'],
  ESP:['Espagnol','#82CDBB','#70C1AE'], HIST:['Histoire','#8D5BB7'], GEO:['Géographie','#8D5BB7'],
  SVT:['SVT','#D85A5A'], PC:['Physique-chimie','#79AFD0'], EMC:['EMC','#C96F58'],
  MUS:['Éducation musicale','#294F7A'], TECH:['Technologie','#A7AFB5'],
  ARTS:['Arts plastiques','#3E7067'], EPS:['EPS','#93D0D4'], DS:['DS','#F2F2F2'],
  ACC:['Accompagnement','#D4DE76'], VIE:['Vie de classe','#E5E2D5'], FHS:['FHS','#EBC98E']
};

function couleurScolaire(code,groupe){
  var m=MATIERES_STARDUST[code];
  return Array.isArray(m)?m[groupe==='2'&&m[2]?2:1]:null;
}
