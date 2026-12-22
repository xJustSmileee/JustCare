"use strict";
// Nur Internet-Fassung (iPhone): läuft nach app.js
const WEB={
de:{t:"JustCare auf den Homebildschirm",s:["Diese Seite in Safari öffnen.","Auf das Teilen-Symbol tippen (Viereck mit Pfeil nach oben, manchmal erst hinter „…“).","„Zum Home-Bildschirm“ wählen, dann „Hinzufügen“.","Ab dann nur noch über das neue Symbol öffnen, denn dort wird dein Lernstand gespeichert."],ok:"Verstanden",rem:"Die tägliche Erinnerung gibt es nur in der Android-App."},
en:{t:"Add JustCare to your Home Screen",s:["Open this page in Safari.","Tap the Share icon (square with an arrow pointing up, sometimes behind “…”).","Choose “Add to Home Screen”, then “Add”.","From then on, always open it with the new icon, because your progress is saved there."],ok:"Got it",rem:"The daily reminder is only available in the Android app."},
it:{t:"JustCare nella schermata Home",s:["Apri questa pagina in Safari.","Tocca l'icona Condividi (quadrato con freccia in su, a volte dietro «…»).","Scegli «Aggiungi alla schermata Home», poi «Aggiungi».","Da quel momento apri l'app solo con la nuova icona: lì vengono salvati i tuoi progressi."],ok:"Ho capito",rem:"Il promemoria quotidiano c'è solo nell'app Android."},
fr:{t:"JustCare sur l'écran d'accueil",s:["Ouvre cette page dans Safari.","Touche l'icône Partager (carré avec une flèche vers le haut, parfois derrière « … »).","Choisis « Sur l'écran d'accueil », puis « Ajouter ».","Ensuite, ouvre toujours l'app avec la nouvelle icône : c'est là que ta progression est enregistrée."],ok:"Compris",rem:"Le rappel quotidien existe seulement dans l'app Android."},
lt:{t:"„JustCare“ pradžios ekrane",s:["Atidaryk šį puslapį naršyklėje „Safari“.","Paliesk mygtuką „Bendrinti“ (kvadratas su rodykle aukštyn, kartais už „…“).","Pasirink „Įtraukti į pradžios ekraną“, tada „Įtraukti“.","Nuo tada visada atidaryk per naująją piktogramą, nes ten išsaugoma tavo pažanga."],ok:"Supratau",rem:"Kasdienis priminimas veikia tik „Android“ programėlėje."}};
document.body.insertAdjacentHTML("beforeend",'<div class="leiste"></div>');

// Hinweis, solange die Seite auf dem iPhone oder iPad noch im Browser läuft
const APFEL=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1;
const ALSAPP=navigator.standalone===true||matchMedia("(display-mode:standalone)").matches;
if(APFEL&&!ALSAPP){
  const w=WEB[LANG],d=document.createElement("div");d.id="hinweis";d.setAttribute("data-roh","");
  d.innerHTML=`<p class="b">${esc(w.t)}</p><ol class="sm">${w.s.map(x=>`<li>${esc(x)}</li>`).join("")}</ol><button class="btn p" style="margin-top:.8rem">${esc(w.ok)}</button>`;
  d.querySelector("button").onclick=()=>d.remove();document.body.append(d);
}

const einst=V.settings;
V.settings=n=>einst(n).replace("Die Erinnerung gibt es nur in der installierten App.",()=>esc(WEB[LANG].rem));

// Sicherungen über das Teilen-Menü speichern, denn Homebildschirm-Apps haben keine Downloads
const ladeDatei=saveFile;
window.saveFile=(name,txt)=>{
  if(APFEL&&navigator.canShare){
    const f=new File([txt],name,{type:"application/json"});
    if(navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(e=>{if(e.name!=="AbortError")ladeDatei(name,txt)});return}
  }
  ladeDatei(name,txt);
};

if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

// Bleibt die App lange im Hintergrund, holt sie beim Zurückkehren die neueste Fassung
const START=Date.now();
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&navigator.onLine&&Date.now()-START>36e5&&view().v==="home"&&$("#ov").hidden&&save(true))location.reload()});
