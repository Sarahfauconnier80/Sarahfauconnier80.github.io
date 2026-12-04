/* Le classeur doit marcher sans réseau, mais il doit aussi se mettre à jour
   dès qu'il y a du réseau. Deux stratégies, pas une seule :

   - la page et la liste des chapitres : le réseau d'abord. Si on est hors
     ligne, on retombe sur la copie. C'est ce qui fait qu'un nouveau chapitre
     apparaît tout de suite au lieu d'attendre une deuxième ouverture.
   - les fiches, l'icône, le reste : la copie d'abord, c'est instantané, et on
     rafraîchit en arrière-plan. Une fiche ne change presque jamais.
*/
var CACHE='classeur-v15';
var BASE=['./','./index.html','./icone.png','./app.webmanifest','./data/manifest.json'];
var FRAIS=/\/$|index\.html$|manifest\.json$/;   /* ce qui doit être à jour */

self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(BASE.map(function(u){return c.add(u).catch(function(){});}));
  }));
});

self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(n){return n!==CACHE;}).map(function(n){return caches.delete(n);}));
  }).then(function(){return self.clients.claim();}));
});

self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin!==location.origin)return;        /* la police vient d'ailleurs */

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
        return caches.match(r).then(function(hit){
          return hit||caches.match('./index.html');
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(r).then(function(hit){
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
