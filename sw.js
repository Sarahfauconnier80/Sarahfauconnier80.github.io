/* Le classeur doit marcher sans réseau, mais il doit aussi se mettre à jour
   dès qu'il y a du réseau. Deux stratégies, pas une seule :

   - la page et la liste des chapitres : le réseau d'abord. Si on est hors
     ligne, on retombe sur la copie. C'est ce qui fait qu'un nouveau chapitre
     apparaît tout de suite au lieu d'attendre une deuxième ouverture.
   - les fiches, l'icône, le reste : la copie d'abord, c'est instantané, et on
     rafraîchit en arrière-plan. Une fiche ne change presque jamais.
*/
var CACHE='classeur5e-stardust-5';
var BASE=['./','./assets/stardust-signature.js?v=58','./assets/stardust-art/signature-cerveau.webp','./assets/stardust-art/signature-cristal.webp','./assets/stardust-sauvegarde.js?v=1','./assets/learning-semaine.js?v=57','./assets/stardust-scapin.js?v=58','./data/scapin-scenes.json?v=2','./data/math-fractions.json','./data/ang-christmas.json','./assets/learning-b.css?v=51','./assets/learning-b.js?v=20261215geo','./assets/learning-svt/voies-respiratoires.webp','./assets/learning-svt/alveoles.webp','./assets/stardust-parcours.js?v=53','./assets/stardust-quiz-save.js?v=55','./assets/stardust-learning.js?v=20261215geo','./assets/stardust-learning.css?v=5','./data/svt-respiration.json','./assets/learning-anglais/age.webp','./assets/learning-anglais/sac.webp','./assets/learning-anglais/chats.webp','./assets/learning-anglais/tennis.webp','./assets/learning-anglais/ang-c1.svg','./assets/learning-anglais/ang-c2.svg','./assets/learning-anglais/ang-c3.svg','./assets/learning-anglais/ang-c4.svg','./assets/learning-anglais/ang-vocabbox.svg','./assets/stardust-audio.js?v=32','./assets/stardust-glow.js?v=47','./assets/stardust-art/mood.webp','./assets/stardust-art/cristal-glow.svg','./assets/stardust-art/cerveau-glow.svg','./assets/stardust-art/pepites.webp','./assets/stardust-art/pouvoirs.webp','./assets/stardust-art/bulle.webp','./assets/stardust-art/energie.webp','./assets/stardust-art/victoires.webp','./assets/stardust-rewards.js?v=40','./assets/stardust-games.js?v=40','./assets/stardust-games.css?v=40','./assets/stardust-art/ballons.webp','./assets/stardust-art/mot.webp','./assets/stardust-art/fruits.webp','./assets/stardust-art/flechettes.webp','./assets/stardust-art/etoiles.webp','./assets/stardust-art/glacage.webp','./assets/stardust-art/galets.webp','./assets/stardust-art/miroir.webp','./assets/stardust-decodage.js?v=27','./assets/stardust-revision.js?v=39','./assets/stardust-grammaire.js?v=37','./assets/stardust-planning.js?v=50','./assets/stardust-school.js?v=19','./assets/stardust-piece.svg','./assets/stardust-home.css?v=47','./assets/stardust-home.js?v=47','./assets/fonts/lexend-latin.woff2','./index.html','./icone.png','./app.webmanifest','./data/manifest.json','./assets/logo.svg','./assets/logo-clair.svg','./icone-192.png','./icone-512.png','./assets/tigre.webp','./assets/souris.webp','./assets/singe.webp','./assets/dragon.webp','./assets/fusee.webp','./assets/planete.webp','./assets/lune.webp','./assets/etoile.webp','./assets/coeur.webp','./data/ang-vocabbox.json','./data/geo-c1.json','./data/esp-s3-mexico.json','./data/svt-c3-bilan.json','./data/fr-invariables.json','./data/fr-scapin.json','./data/mus-habanera.json','./data/fr-ponctuation.json','./data/esp-retrato.json','./data/svt-methode.json','./data/svt-c3.json','./data/hist-graphique.json','./data/hist-h2.json','./data/emc-c1.json','./data/pc-c1.json','./data/math-c3.json','./data/math-symetrie.json','./data/fr-lc1.json','./data/fr-lc2.json','./data/esp-u2.json','./data/ang-c1.json','./data/ang-c2.json','./data/ang-c3.json','./data/ang-c4.json','./data/fr-theatre.json','./data/math-axiale.json'];
BASE=BASE.concat(['./assets/learning-ivoire.css?v=58', './assets/learning-ivoire.js?v=59', './assets/learning-ivoire/agenda.webp', './assets/learning-ivoire/maths.webp', './assets/learning-ivoire/francais.webp', './assets/learning-ivoire/anglais.webp', './assets/learning-ivoire/svt.webp', './assets/learning-ivoire/espagnol.webp', './assets/learning-ivoire/histoire.webp', './assets/learning-ivoire/geographie.webp', './assets/learning-ivoire/emc.webp', './assets/learning-ivoire/physique.webp', './assets/learning-ivoire/musique.webp', './assets/learning-ivoire/cartable.webp', './assets/learning-ivoire/eclair.webp', './assets/learning-ivoire/methode.webp', './assets/learning-ivoire/lune.webp', './assets/learning-ivoire/jeux.webp']);
BASE=BASE.concat(['./assets/learning-theatre.js?v=55','./assets/learning-evaluations.js?v=1','./assets/learning-theatre/plateau.webp','./assets/learning-theatre/aparte.webp','./assets/learning-theatre/valises.webp']);
BASE=BASE.concat(['./assets/stardust-flash-langues.js?v=1']);
BASE=BASE.concat(['./assets/learning-anglais.js?v=1']);
BASE=BASE.concat(['./data/fr-imperatif-20261210.json','./data/ang-be-ing-20261211.json','./data/esp-comida-mexicana.json']);
BASE=BASE.concat(['./data/esp-muertos-20261214.json','./data/svt-digestion.json','./data/fr-scapin-sac.json']);
BASE=BASE.concat(['./data/tech-impression-3d.json','./data/tech-numerique.json']);
/* Ces deux fichiers portent la mise en page des revisions et de la page
   d'accueil : ils changent souvent, et une page d'hier avec le moteur
   d'aujourd'hui, ou l'inverse, donne un ecran de travers. Ils passent donc
   par le reseau d'abord, et la copie ne sert que hors ligne. */
BASE=BASE.concat(['./assets/geo-parcours.js?v=1','./assets/geo-parcours.css?v=1','./assets/geo-monde.svg','./apercu-geo/illustrations/cartoon-ville.webp','./data/geo-c1.json']);
var FRAIS=/\/$|index\.html$|manifest\.json$|scapin-scenes\.json$|geo-c1\.json$|learning-(?:semaine|ivoire)\.js$|ang-(?:christmas|vocabbox)\.json$/;   /* ce qui doit être à jour */

self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(BASE.map(function(u){return c.add(u).catch(function(){});}));
  }));
});

self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(n){return n.startsWith('classeur5e-')&&n!==CACHE;}).map(function(n){return caches.delete(n);}));
  }).then(function(){return self.clients.claim();}));
});

self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  var scope=new URL(self.registration.scope);
  if(u.pathname.startsWith('/brainer-test/'))return;
  if(u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;

  var doitEtreFrais = FRAIS.test(u.pathname) || r.mode==='navigate';

  if(doitEtreFrais){
    e.respondWith(
      fetch(r,{cache:'no-store'}).then(function(rep){
        if(rep&&rep.status===200){
          var copie=rep.clone();
          caches.open(CACHE).then(function(c){c.put(r,copie);});
        }
        return rep;
      }).catch(function(){
        return caches.open(CACHE).then(function(c){
          return c.match(r).then(function(hit){return hit||c.match('./index.html');});
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.open(CACHE).then(function(c){return c.match(r);}).then(function(hit){
      var reseau=fetch(r).then(function(rep){
        if(rep&&rep.status===200){
          var copie=rep.clone();
          caches.open(CACHE).then(function(c){c.put(r,copie);});
        }
        return rep;
      }).catch(function(){return hit;});
      return hit||reseau;
    })
  );
});
