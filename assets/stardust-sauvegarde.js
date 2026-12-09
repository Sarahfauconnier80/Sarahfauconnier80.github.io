var FORMAT_SAUVEGARDE='brainer-sauvegarde-v1';
var LIMITE_SAUVEGARDE=4*1024*1024;
var SUFFIXE_SAUVEGARDE=/^:(?:quiz|constellation|pepites|planning|theatre|cartable:[0-9]{4}-[0-9]{2}-[0-9]{2})$/;

function encoderSauvegarde(octets){
  var blocs=[];
  for(var i=0;i<octets.length;i+=8192)blocs.push(String.fromCharCode.apply(null,octets.subarray(i,i+8192)));
  return btoa(blocs.join(''));
}
function decoderSauvegarde(texte){
  if(typeof texte!=='string')throw Error('Format');
  return Uint8Array.from(atob(texte),function(c){return c.charCodeAt(0);});
}
async function cleSauvegarde(secret,sel){
  var materiel=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:sel,iterations:600000,hash:'SHA-256'},
    materiel,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
function instantaneProfil(){
  var prefixe=CLE(), raw=localStorage.getItem(prefixe);
  if(!raw)throw Error('Profil absent');
  var profil=JSON.parse(raw);
  if(!profil||typeof profil!=='object'||Array.isArray(profil))throw Error('Profil invalide');
  profil.sdNom=nomProfil(profil,QUI);
  var annexes={};
  for(var i=0;i<localStorage.length;i++){
    var cle=localStorage.key(i);
    if(cle&&cle.startsWith(prefixe)){
      var suffixe=cle.slice(prefixe.length);
      if(SUFFIXE_SAUVEGARDE.test(suffixe))annexes[suffixe]=localStorage.getItem(cle);
    }
  }
  return {profil:profil,annexes:annexes};
}
async function exporterProfil(secret){
  var sel=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
  var contenu=new TextEncoder().encode(JSON.stringify(instantaneProfil()));
  if(contenu.byteLength>LIMITE_SAUVEGARDE)throw Error('Taille');
  var cle=await cleSauvegarde(secret,sel);
  var chiffre=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},cle,contenu));
  return JSON.stringify({format:FORMAT_SAUVEGARDE,sel:encoderSauvegarde(sel),iv:encoderSauvegarde(iv),contenu:encoderSauvegarde(chiffre)});
}
async function lireFichierProfil(texte,secret){
  var enveloppe=JSON.parse(texte);
  if(enveloppe.format!==FORMAT_SAUVEGARDE)throw Error('Format');
  var sel=decoderSauvegarde(enveloppe.sel), iv=decoderSauvegarde(enveloppe.iv), contenu=decoderSauvegarde(enveloppe.contenu);
  if(sel.length!==16||iv.length!==12||contenu.length>LIMITE_SAUVEGARDE+16)throw Error('Format');
  var cle=await cleSauvegarde(secret,sel);
  var clair=await crypto.subtle.decrypt({name:'AES-GCM',iv:iv},cle,contenu);
  var sauvegarde=JSON.parse(new TextDecoder().decode(clair)), profil=sauvegarde.profil;
  if(!profil||typeof profil.sdNom!=='string'||profil.sdNom.length<1||profil.sdNom.length>32
    ||!Number.isSafeInteger(profil.pts)||profil.pts<0)throw Error('Profil');
  if(!sauvegarde.annexes||Array.isArray(sauvegarde.annexes)||typeof sauvegarde.annexes!=='object')throw Error('Annexes');
  Object.keys(sauvegarde.annexes).forEach(function(suffixe){
    if(!SUFFIXE_SAUVEGARDE.test(suffixe)||typeof sauvegarde.annexes[suffixe]!=='string')throw Error('Annexe');
  });
  return sauvegarde;
}
function restaurerCopieProfil(sauvegarde){
  var id='profil:'+Array.from(crypto.getRandomValues(new Uint8Array(16)),function(b){return b.toString(16).padStart(2,'0');}).join('');
  var prefixe='classeur5e:'+id, clefs=Object.keys(sauvegarde.annexes).map(function(s){return prefixe+s;});
  clefs.push(prefixe);
  if(clefs.some(function(c){return localStorage.getItem(c)!==null;}))throw Error('Identifiant déjà présent');
  try{
    Object.keys(sauvegarde.annexes).forEach(function(suffixe){localStorage.setItem(prefixe+suffixe,sauvegarde.annexes[suffixe]);});
    localStorage.setItem(prefixe,JSON.stringify(sauvegarde.profil));
  }catch(e){clefs.forEach(function(c){localStorage.removeItem(c);});throw e;}
  return id;
}
function vueSauvegardeProfil(){
  stopVoix();
  if(!window.isSecureContext||!crypto.subtle){
    APP.innerHTML=stardustSettings('Sauvegarde locale','<p>Le chiffrement est indisponible sur cet appareil.</p>','#qui');
    return;
  }
  APP.innerHTML=stardustSettings('Sauvegarde locale','<form class="sd-welcome-form">'
    +'<p>La sauvegarde chiffrée concerne le profil actif. Garde sa phrase secrète séparément.</p>'
    +'<label>Phrase secrète <input name="secret" type="password" minlength="12" maxlength="160" autocomplete="off" required></label>'
    +'<button type="submit" name="action" value="exporter">Télécharger la sauvegarde</button>'
    +'<label>Fichier de sauvegarde <input name="fichier" type="file" accept=".brainer,application/json"></label>'
    +'<button type="submit" name="action" value="ouvrir">Vérifier le fichier</button>'
    +'<p role="status"></p><button id="sdValiderCopie" type="button" hidden>Créer une copie du profil</button>'
    +'</form>','#qui');
  var form=APP.querySelector('form'), statut=form.querySelector('[role=status]'), copie=form.querySelector('#sdValiderCopie');
  var sauvegarde=null;
  form.oninput=function(){sauvegarde=null;copie.hidden=true;};
  form.onsubmit=async function(e){
    e.preventDefault();
    var bouton=e.submitter, secret=form.elements.secret.value;
    sauvegarde=null;copie.hidden=true;bouton.disabled=true;
    try{
      if(bouton.value==='exporter'){
        var texte=await exporterProfil(secret);
        var url=URL.createObjectURL(new Blob([texte],{type:'application/json'}));
        var lien=document.createElement('a');lien.href=url;lien.download='sauvegarde-brainer.brainer';lien.click();
        setTimeout(function(){URL.revokeObjectURL(url);},1000);
        statut.textContent='Sauvegarde chiffrée téléchargée.';
      }else{
        var fichier=form.elements.fichier.files[0];
        if(!fichier||fichier.size>LIMITE_SAUVEGARDE*2)throw Error('Fichier absent ou trop volumineux');
        sauvegarde=await lireFichierProfil(await fichier.text(),secret);
        statut.textContent=nomProfil(sauvegarde.profil,'')+' · '+sauvegarde.profil.pts+' étoiles. La copie laisse les profils existants intacts.';
        copie.hidden=false;
      }
    }catch(err){statut.textContent='Impossible de traiter la sauvegarde. Vérifie le profil, le fichier et la phrase secrète.';}
    finally{bouton.disabled=false;}
  };
  copie.onclick=function(){
    if(!sauvegarde)return;
    try{
      restaurerCopieProfil(sauvegarde);
      sauvegarde=null;copie.hidden=true;form.reset();
      statut.textContent='Copie créée. Elle est disponible dans Changer de profil.';
    }catch(e){statut.textContent='Espace insuffisant pour créer la copie. Le profil actif reste inchangé.';}
  };
}
