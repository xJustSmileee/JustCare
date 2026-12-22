"use strict";
const NAT=window.PflegeLernNative||null;
const $=s=>document.querySelector(s);
const val=s=>{const e=$(s);return e?e.value.trim():""};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pad=n=>String(n).padStart(2,"0");
const dnum=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const iso=n=>new Date(n*864e5).toISOString().slice(0,10);
const today=()=>dnum();
const isoNum=s=>Math.floor(Date.parse(s+"T00:00:00Z")/864e5);
/* ---------- Sprachen ---------- */
// Deutsch ist die Grundsprache. Beim Anzeigen wird jeder Text über das Wörterbuch in sprachen.js ersetzt,
// gespeicherte Karten bleiben deutsch. {n} steht für eine Zahl, {s} für beliebigen Text.
// [a|b|c] wählt die litauische Form nach der letzten Zahl davor: 1, 21 … | 2–9, 22 … | 0, 10–20, 30 …
const SPRACHEN=[["de","Deutsch","de-DE"],["en","English","en-GB"],["it","Italiano","it-IT"],["fr","Français","fr-FR"],["lt","Lietuvių","lt-LT"]];
let LANG="de",LOC="de-DE",DICT=null,RULES=[];
function setLang(l){
  if(l===LANG)return;
  LANG=l;LOC=SPRACHEN.find(x=>x[0]===l)[2];DICT=null;RULES=[];if(l==="de")return;
  DICT=new Map();
  TEXTE.forEach((d,i)=>{const t=UEBER[l][i];if(!t)return;DICT.set(d,t);
    if(/\{[ns]\}/.test(d))RULES.push([new RegExp("^"+d.replace(/[.*+?^$()|[\]\\]/g,"\\$&").replace(/\{n\}/g,"([-−]?\\d(?:[\\d.,\\u202f\\u00a0]*\\d)?)").replace(/\{s\}/g,"([^]+?)")+"$"),t,d.replace(/\{[ns]\}/g,"").length])});
  RULES.sort((a,b)=>b[2]-a[2]);RULES.push([/^(\d+) · ([^]+)$/,"{n} · {s}",0]);
}
function formen(t){
  return t.includes("|")?t.replace(/\[([^|\]]*)\|([^|\]]*)\|([^\]]*)\]/g,(m,a,b,c,i)=>{
    const z=t.slice(0,i).match(/\d[\d.,\u202f\u00a0]*/g),n=z?z[z.length-1].replace(/[.,\u202f\u00a0]+$/,""):"1",e=+n.slice(-1),v=n.slice(-2,-1)==="1";
    return v||e===0?c:e===1?a:b}):t;
}
function tr(s){
  if(!DICT||s==null)return s;s=String(s);const k=s.trim(),put=t=>s.replace(k,()=>t);if(!k)return s;
  if(DICT.has(k))return put(DICT.get(k));
  if(!/[a-zäöü]/i.test(k))return s;
  if(k.includes("\n"))return k.split("\n").map(tr).join("\n");
  for(const [r,t] of RULES){const m=r.exec(k);if(m){let i=1;return put(formen(t.replace(/\{[ns]\}/g,()=>tr(m[i++]))))}}
  return s;
}
// Zurück zum deutschen Original, damit unveränderte Texte beim Speichern übersetzbar bleiben
const keep=(neu,alt)=>neu===tr(alt)?alt:neu;
// Eigene Karten werden nie übersetzt
const roh=c=>c.demo?"":" data-roh",trC=(c,t)=>c.demo?tr(t):t,keepC=(c,neu,alt)=>c.demo?keep(neu,alt):neu;
function trNode(n){
  if(n.nodeType===3){const t=tr(n.nodeValue);if(t!==n.nodeValue)n.nodeValue=t;return}
  if(n.nodeType!==1||n.tagName==="svg")return;
  for(const a of["aria-label","placeholder","alt"])if(n.hasAttribute(a)){const v=n.getAttribute(a),t=tr(v);if(t!==v)n.setAttribute(a,t)}
  if(n.tagName!=="TEXTAREA"&&!n.hasAttribute("data-roh"))n.childNodes.forEach(trNode);
}
new MutationObserver(L=>{if(DICT)L.forEach(m=>{if(!m.target.closest||!m.target.closest("[data-roh],textarea"))m.addedNodes.forEach(trNode)})}).observe(document.body,{childList:true,subtree:true});

const de=(n,k=2)=>Number(n).toLocaleString(LOC,{maximumFractionDigits:k});
const dateDe=s=>{const p=s.split("-");return LANG==="lt"?s:[p[2],p[1],p[0]].join(LANG==="de"?".":"/")};
const pl=(n,a,b)=>de(n)+" "+(n===1?a:b);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const COLORS=["#b3364b","#a85311","#7a6410","#1f7a53","#1a7288","#2b4acb","#6a45b0","#8a3a86","#4d5b75","#a3221f"];
const P={video:'<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z"/>',dice:'<rect x="4" y="4" width="16" height="16" rx="4"/><path stroke-width="2.8" d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>',home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',cards:'<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M6 8V5h12v3M3 12h18"/>',train:'<path d="M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10"/>',book:'<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>',more:'<path d="M4 7h16M4 12h16M4 17h16"/>',back:'<path d="M15 5l-7 7 7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',star:'<path d="M12 4l2.500 5.200 5.500.800-4 4 1 5.700-5-2.700-5 2.700 1-5.700-4-4 5.500-.8z"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',go:'<path d="M9 5l7 7-7 7"/>',undo:'<path d="M8 5L4 9l4 4M4 9h10a5 5 0 010 10h-3"/>',chart:'<path d="M5 20V11M12 20V4M19 20v-6"/>',clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',note:'<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0"/>',quiz:'<path d="M4 6l1.500 1.500L8 5M4 13l1.500 1.500L8 12M12 6h8M12 13h8M12 19h8"/>',exam:'<path d="M3 9l9-4 9 4-9 4zM7 11v5c3 2 7 2 10 0v-5"/>',scale:'<path d="M4 18a8 8 0 1116 0M12 18l4-6"/>'};
const I=(n,f)=>'<svg viewBox="0 0 24 24" aria-hidden="true"'+(f?' class="f"':"")+">"+P[n]+"</svg>";

/* ---------- Designs ---------- */
// [Kennung, Name, Farbe hinter der Statusleiste hell, dunkel]
const DESIGNS=[["blumen","Blumenwiese","#f7dcd6","#3f1020"],["nacht","Sternennacht","#170b38","#170b38"],["meer","Meer","#8fdcd8","#0a3a4c"],["teddy","Teddy-Praxis","#f8e6cb","#45200f"]];
const PICS=["home","cards","train","book","more","star","edit","quiz","exam","calc","cal","clock","note","chart","gear","scale"];
const picPos=i=>`background-position:${i%4*33.3333}% ${Math.floor(i/4)*33.3333}%`;
// Gemaltes Symbol des gewählten Designs, sonst das schlichte
const Pic=n=>{const i=PICS.indexOf(n);return S.set.design!=="klassisch"&&i>=0?`<i class="pic" style="${picPos(i)}" aria-hidden="true"></i>`:I(n)};

/* ---------- Daten ---------- */
const VERSION=$('meta[name="app-version"]').content;
const SET0={lang:"de",design:"meer",theme:"dark",size:16,goal:20,newPer:15,remOn:false,remTime:"18:00"};
const LS="pflegelern_";
// Neue Installationen starten in der Sprache des Handys, falls es sie gibt
const sysLang=()=>{const l=(navigator.language||"").slice(0,2).toLowerCase();return SPRACHEN.some(x=>x[0]===l)?l:"de"};
let S,IMG={};
function fresh(){return{v:1,ver:VERSION,packN:START_CARDS.length,run:[],cats:START_CATS.map(c=>({id:c[0],name:c[1],color:c[2]})),cards:START_CARDS.map((c,i)=>({id:"s"+i,cat:c[0],topic:c[1],q:c[2],a:c[3],n:c[4],w:c.slice(5),demo:1})),notes:[],events:[],hours:[],log:{},calc:{n:0,ok:0},set:{...SET0,lang:sysLang()}}}
const str=(x,m=20000)=>x==null?"":String(x).slice(0,m);
const fin=(x,d=0)=>Number.isFinite(+x)?+x:d;
const arr=x=>Array.isArray(x)?x.filter(e=>e&&typeof e==="object"):[];
const okDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(Date.parse(s));
// Berichtigte Texte mitgelieferter Karten: gespeicherter Wortlaut → neuer Wortlaut
const NEUTEXT={"Puls, Ekg, Sättigung, Reflexe":"Puls, EKG, Sättigung, Reflexe","Immer am linken Arm nicht":"Nie am linken Arm","Sehstörung, Taubheit, Blasenschwäche":"Sehstörung, Taubheitsgefühle, Blasenschwäche","Bei Verdacht: Bettruhe bis zur Abklärung, sofort ärztlich melden, nicht massieren.":"Bei Verdacht sofort ärztlich melden und nicht massieren. Strenge Bettruhe ist heute kein Standard mehr: Bewegung nach ärztlicher Anordnung.","Blutung fördern, spülen und desinfizieren, sofort melden und ärztlich vorstellen":"Bluten lassen, nicht ausdrücken, mit Wasser und Seife spülen, desinfizieren, sofort melden und ärztlich vorstellen","Als Arbeitsunfall dokumentieren. Schnelligkeit zählt, falls eine vorbeugende HIV-Behandlung nötig ist.":"Als Arbeitsunfall dokumentieren. Falls eine vorbeugende HIV-Behandlung (PEP) nötig ist, am besten innerhalb von 2 Stunden beginnen.","Beispiel: Sturzgefahr, bedingt durch Schwindel, zeigt sich durch unsicheren Gang, kann mit Rollator gehen.":"Beispiel: Beeinträchtigte Gehfähigkeit, bedingt durch Schwindel, zeigt sich durch unsicheren Gang, kann mit Rollator gehen.","Mehr als drei ungeformte Stühle am Tag.":"Drei oder mehr ungeformte Stühle am Tag.","Infizierte Wunden traditionell von außen nach innen. Für jeden Wisch einen neuen Tupfer.":"Heute wird das auch für infizierte Wunden empfohlen. Viele Lehrbücher nennen dort noch: von außen nach innen. Für jeden Wisch einen neuen Tupfer.","Beispiel: Sturzgefahr.":"Beispiel: Beeinträchtigte Gehfähigkeit.","Sturzgefahr, bedingt durch Schwindel, erkennbar an unsicherem Gang; kann Rollator nutzen":"Beeinträchtigte Gehfähigkeit, bedingt durch Schwindel, erkennbar an unsicherem Gang; kann Rollator nutzen","P = Sturzgefahr, E = Schwindel, S = unsicherer Gang, R = Rollator.":"P = beeinträchtigte Gehfähigkeit, E = Schwindel, S = unsicherer Gang, R = Rollator."};
// Prüft und repariert Daten aus Speicher oder Sicherung
function clean(d){
  const cats=arr(d.cats).map(c=>({id:str(c.id,60)||uid(),name:str(c.name,80)||"Ohne Namen",color:/^#[0-9a-f]{6}$/i.test(c.color)?c.color:COLORS[8]}));
  if(!cats.length)cats.push({id:uid(),name:"Allgemein",color:COLORS[5]});
  const ids=new Set(cats.map(c=>c.id)),st={...SET0,...(d.set||{})},log={};
  for(const k in d.log||{}){const l=d.log[k]||{};if(/^\d+$/.test(k))log[k]={n:fin(l.n),ok:fin(l.ok),neu:fin(l.neu)}}
  return{v:1,ver:str(d.ver,20),packN:Math.max(0,fin(d.packN,67)),run:(Array.isArray(d.run)?d.run:[]).map(x=>str(x,60)),cats,
    cards:arr(d.cards).map(c=>{const o={id:str(c.id,60)||uid(),cat:ids.has(c.cat)?c.cat:cats[0].id,topic:str(c.topic,80),q:str(c.q),a:str(c.a),n:str(c.n),w:(Array.isArray(c.w)?c.w:[]).map(x=>str(x)).filter(Boolean).slice(0,3)};if(c.fav)o.fav=1;if(c.demo){o.demo=1;const t=x=>NEUTEXT[x]||x;o.a=t(o.a);o.n=t(o.n);o.w=o.w.map(t)}if(c.s&&Number.isFinite(c.s.d))o.s={i:fin(c.s.i),e:Math.min(3,Math.max(1.3,fin(c.s.e,2.5))),d:c.s.d,l:fin(c.s.l)};return o}),
    notes:arr(d.notes).map(n=>({id:str(n.id,60)||uid(),title:str(n.title,200),text:str(n.text,100000),t:fin(n.t)})),
    events:arr(d.events).filter(e=>okDate(e.date)).map(e=>({id:str(e.id,60)||uid(),title:str(e.title,200),date:e.date})),
    hours:arr(d.hours).filter(h=>okDate(h.date)&&BEREICHE.some(b=>b[0]===h.area)).map(h=>({id:str(h.id,60)||uid(),date:h.date,area:h.area,h:Math.max(0,fin(h.h)),note:str(h.note,500)})),
    log,calc:{n:fin(d.calc&&d.calc.n),ok:fin(d.calc&&d.calc.ok)},
    set:{lang:SPRACHEN.some(x=>x[0]===st.lang)?st.lang:"de",design:DESIGNS.some(x=>x[0]===st.design)?st.design:"meer",theme:!DESIGNS.some(x=>x[0]===st.design)?"dark":["auto","light","dark"].includes(st.theme)?st.theme:"auto",size:[14,16,18,20].includes(+st.size)?+st.size:16,goal:Math.min(500,Math.max(1,fin(st.goal,20))),newPer:Math.min(500,Math.max(0,fin(st.newPer,15))),remOn:!!st.remOn,remTime:/^\d\d:\d\d$/.test(st.remTime)?st.remTime:"18:00"}}
}
function cleanImg(o){const r={};for(const k in o||{})if(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(o[k]))r[k]=o[k];return r}
const readStore=n=>NAT?NAT.load(n):localStorage.getItem(LS+n);
function writeStore(n,o){
  try{const t=JSON.stringify(o);if(NAT){if(!NAT.save(n,t))throw 0}else localStorage.setItem(LS+n,t);return true}
  catch(e){toast("Speichern fehlgeschlagen. Bitte Speicherplatz prüfen.");return false}
}
// Neue mitgelieferte Karten ergänzen, ohne vorhandene, geänderte oder gelöschte Karten anzufassen
function addNew(all){
  const f=fresh(),from=all?0:S.packN,had=S.cards.some(c=>c.demo),ids=new Set(S.cards.map(c=>c.id));let n=0;
  if(all||had)f.cards.forEach((c,i)=>{
    if(i<from||ids.has(c.id))return;
    if(!S.cats.some(k=>k.id===c.cat)){if(!all&&START_CATS.findIndex(k=>k[0]===c.cat)<9)return;S.cats.push(f.cats.find(k=>k.id===c.cat))}
    S.cards.push(c);n++});
  S.packN=START_CARDS.length;return n;
}
const missing=()=>{const ids=new Set(S.cards.map(c=>c.id));return START_CARDS.filter((_,i)=>!ids.has("s"+i)).length};
let saveT;
function save(now){clearTimeout(saveT);if(now)return writeStore("daten",S);saveT=setTimeout(()=>writeStore("daten",S),250)}
document.addEventListener("visibilitychange",()=>{if(document.hidden){save(true)}else if(NAV.length&&view().v==="home")render()});
window.addEventListener("pagehide",()=>save(true));
function load(){
  try{const t=readStore("daten");S=t?clean(JSON.parse(t)):fresh()}catch(e){S=fresh()}
  try{IMG=cleanImg(JSON.parse(readStore("bilder")||"{}"))}catch(e){IMG={}}
}

/* ---------- Lernlogik ---------- */
const cat=id=>S.cats.find(c=>c.id===id)||{id:"",name:"Ohne Kategorie",color:"#4d5b75"};
const card=id=>S.cards.find(c=>c.id===id);
const logT=()=>S.log[today()]||(S.log[today()]={n:0,ok:0,neu:0});
const level=c=>!c.s?0:c.s.i<7?1:c.s.i<30?2:3;
const LV=["Neu","Am Lernen","Gefestigt","Sitzt"];
function dueList(cid){
  const t=today(),L=S.cards.filter(c=>!cid||c.cat===cid);
  const rep=L.filter(c=>c.s&&c.s.d<=t),left=Math.max(0,S.set.newPer-((S.log[t]||{}).neu||0));
  return shuffle(rep).concat(L.filter(c=>!c.s).slice(0,left));
}
// 0 Nochmal, 1 Schwer, 2 Gut, 3 Einfach
function plan(c,r){
  const s=c.s||{i:0,e:2.5,d:0,l:0};let i,e=s.e,l=s.l;
  if(r===0){i=0;if(c.s&&s.i>0){e-=.2;l++}}
  else if(s.i<1)i=[0,1,2,4][r];
  else if(r===1){i=Math.max(s.i+1,Math.round(s.i*1.2));e-=.15}
  else if(r===2)i=Math.max(s.i+2,Math.round(s.i*e));
  else{i=Math.max(s.i+3,Math.round(s.i*e*1.3));e+=.15}
  return{i:Math.min(i,365),e:Math.min(3,Math.max(1.3,e)),d:today()+Math.min(i,365),l};
}
const spanDe=i=>i===0?"gleich":i<31?pl(i,"Tag","Tage"):i<360?pl(Math.round(i/30),"Monat","Monate"):"1 Jahr";
function count(ok){const l=logT();l.n++;if(ok)l.ok++;save()}
function streak(){let d=today(),n=0;if(!(S.log[d]&&S.log[d].n))d--;while(S.log[d]&&S.log[d].n){n++;d--}return n}
function wrongFor(c){
  const w=c.w.filter(x=>x.trim()&&x!==c.a);
  if(w.length>=3)return shuffle(w).slice(0,3);
  const seen=new Set([c.a,...w]);
  for(const pool of [S.cards.filter(x=>x.cat===c.cat&&x.topic===c.topic),S.cards.filter(x=>x.cat===c.cat),S.cards])
    for(const x of shuffle(pool)){if(w.length>=3)return w;if(x.a&&!seen.has(x.a)){seen.add(x.a);w.push(x.a)}}
  return w;
}
const quizCards=cid=>S.cards.filter(c=>c.a&&(!cid||c.cat===cid)&&wrongFor(c).length);

/* ---------- Navigation ---------- */
let updReady=false,NAV=[{v:"home"}],sess=null,tick=null;
const view=()=>NAV[NAV.length-1];
const TABS=[["home","Heute","home"],["cats","Karten","cards"],["train","Üben","train"],["know","Wissen","book"],["more","Mehr","more"]];
function go(v,p){view().y=scrollY;NAV.push({v,...p});render();scrollTo(0,0)}
function tab(v){NAV=v==="home"?[{v}]:[{v:"home"},{v,tab:1}];render();scrollTo(0,0)}
function back(){if(NAV.length<2)return false;NAV.pop();render();scrollTo(0,view().y||0);return true}
const FULL=["learn","quiz","calc"];
function render(){
  const n=view(),full=FULL.includes(n.v);
  if(n.v!=="quiz"){clearInterval(tick);tick=null}
  $("#app").className=full?"full":["cats","cat","notes","events","hours"].includes(n.v)?"fab-room":"";
  $("#app").innerHTML=V[n.v](n);
  if(updReady&&n.v==="home"&&$("#ov").hidden){updReady=false;save(true);NAT.applyUpdate();return}
  const act=[...NAV].reverse().find(x=>x.tab||x.v==="home").v;
  $("#navw").innerHTML=full?"":"<nav><div>"+TABS.map(t=>`<button data-a="tab" data-v="${t[0]}" class="${t[0]===act?"on":""}"${t[0]===act?' aria-current="page"':""}>${Pic(t[2])}${t[1]}</button>`).join("")+"</div></nav>";
}
const head=(t,r="")=>`<div class="head"><button class="ic" data-a="back" aria-label="Zurück">${I("back")}</button><h1 class="grow" style="font-size:1.35rem">${esc(t)}</h1>${r}</div>`;
const item=(ic,t,s,a,x="")=>`<button class="item" data-a="${a}" ${x}>${ic?Pic(ic):""}<span class="grow"><span class="b">${esc(t)}</span>${s?`<br><span class="dim sm">${esc(s)}</span>`:""}</span>${I("go")}</button>`;
const fab=(t,a,x="")=>`<button class="fab" data-a="${a}" ${x}>${I("plus")}${t}</button>`;
function bar(L){const n=[0,0,0,0];L.forEach(c=>n[level(c)]++);return`<span class="bar">${[3,2,1,0].map(k=>n[k]?`<i class="k${k}" style="flex:${n[k]}"></i>`:"").join("")}</span>`}
const legend=()=>`<div class="leg">${[3,2,1,0].map(k=>`<span><i class="k${k}"></i>${LV[k]}</span>`).join("")}</div>`;
const starBtn=(c,a)=>`<button class="ic" data-a="${a}" data-id="${esc(c.id)}" aria-label="Als Favorit markieren" aria-pressed="${!!c.fav}">${I("star",c.fav)}</button>`;
const favs=()=>S.cards.filter(c=>c.fav);
const runLeft=()=>S.run.filter(card).length;
const allItem=()=>item("cards","Alle Fragen lernen",runLeft()?`Noch ${runLeft()} von ${S.cards.length} offen`:pl(S.cards.length,"Frage","Fragen")+" bunt gemischt","allGo");
const favItem=()=>item("star","Favoriten lernen",favs().length?pl(favs().length,"Frage mit Stern","Fragen mit Stern"):"Tippe bei einer Karte auf den Stern","favGo");
const inDays=n=>n===0?"heute":n===1?"morgen":"in "+n+" Tagen";

// Alle Sprüche kommen einmal dran, bevor sich einer wiederholt
let spruch="",sprRest=[];
function neuSpruch(){if(!sprRest.length)sprRest=shuffle(SPRUECHE.filter(x=>x!==spruch));spruch=sprRest.pop()}
neuSpruch();

/* ---------- Ansichten ---------- */
const V={
home(){
  const due=dueList().length,l=S.log[today()]||{n:0},st=streak(),g=S.set.goal;
  const ev=S.events.filter(e=>isoNum(e.date)>=today()).sort((a,b)=>a.date<b.date?-1:1)[0];
  const h=new Date().getHours(),hi=h<11?"Guten Morgen":h<18?"Guten Tag":"Guten Abend";
  return`<h1 style="margin:.4rem 0 .7rem">${hi}!</h1><div class="spruch"><p aria-live="polite">${esc(spruch)}</p><button data-a="spruch" aria-label="Anderen Spruch zeigen">${S.set.design==="klassisch"?I("dice"):`<i class="pic wu" style="background-image:url(${BILDER[S.set.design].wu})" aria-hidden="true"></i>`}</button></div>
  <div class="card" style="--c:#b3364b"><div class="top"><span class="grow">${new Date().toLocaleDateString(LOC,{weekday:"long",day:"numeric",month:"long"})}</span></div><div class="in">
  ${due?`<div class="big num">${due}</div><p class="dim" style="margin:.2rem 0 1rem">${due===1?"Karte ist":"Karten sind"} heute dran</p><button class="btn p" data-a="learn">Jetzt lernen</button>`
  :`<p class="q">${S.cards.length?"Für heute ist alles gelernt.":"Du hast noch keine Karten."}</p><p class="dim" style="margin:.4rem 0 1rem">${S.cards.length?"Du kannst trotzdem frei üben, ohne den Lernplan zu verändern.":"Schreib deine erste Karteikarte."}</p><button class="btn p" data-a="${S.cards.length?"free":"cardNew"}">${S.cards.length?"Frei üben":"Karte schreiben"}</button>`}</div></div>
  <div class="box" style="margin-top:.9rem"><div class="row"><span class="grow b">Tagesziel</span><span class="num dim">${l.n} von ${g} Antworten</span></div><div class="prog" style="margin:.6rem 0 0;height:8px"><i style="width:${Math.min(100,l.n/g*100)}%"></i></div>
  <p class="dim sm" style="margin-top:.6rem">${st?`${pl(st,"Tag","Tage")} in Folge gelernt`:"Beantworte eine Karte, um eine Lernserie zu starten."}</p></div>
  ${ev?`<button class="box row" style="width:100%;margin-top:.9rem" data-a="go" data-v="events">${Pic("cal")}<span class="grow"><span class="b" data-roh>${esc(ev.title)}</span><br><span class="dim sm">${dateDe(ev.date)}</span></span><span class="b">${inDays(isoNum(ev.date)-today())}</span></button>`:""}
  <h2>Schnell starten</h2><div class="list">${allItem()}${favItem()}${item("edit","Karte schreiben","","cardNew")}${item("quiz","Quiz","Fragen mit vier Antworten","quizSetup")}${item("calc","Medikamentenrechnen","Dosis, Tropfen und Laufraten","calcList")}</div>`;
},
cats(){
  return`<div class="head"><h1 class="grow">Karteikarten</h1><button class="ic" data-a="import" aria-label="Karten einlesen">${I("note")}</button></div>
  <input id="gs" type="search" placeholder="Alle Karten durchsuchen" aria-label="Alle Karten durchsuchen" data-i="gsearch"><div id="gres"></div>
  <div id="catl"><div class="list" style="margin-top:.9rem">${item("star","Meine Favoriten",pl(favs().length,"Frage","Fragen"),"go",'data-v="favs"')}</div>${S.cats.map(c=>{const L=S.cards.filter(x=>x.cat===c.id),d=L.filter(x=>x.s&&x.s.d<=today()).length;
  return`<button class="reg" style="--c:${c.color}" data-a="go" data-v="cat" data-id="${esc(c.id)}"><span class="tab">${esc(c.name)}</span><span class="bd"><span class="row"><span class="grow">${pl(L.length,"Karte","Karten")}</span>${d?`<span class="b sm">${d} zu wiederholen</span>`:""}</span>${bar(L)}</span></button>`}).join("")}${legend()}
  <button class="btn" style="margin-top:1.2rem" data-a="catEdit">${I("plus")}Neue Kategorie</button></div>${fab("Karte","cardNew")}`;
},
cat(n){
  const c=cat(n.id);if(!c.id){return head("Kategorie")+'<p class="empty">Diese Kategorie gibt es nicht mehr.</p>'}
  const all=S.cards.filter(x=>x.cat===c.id),topics=[...new Set(all.map(x=>x.topic).filter(Boolean))].sort((a,b)=>tr(a).localeCompare(tr(b),LANG));
  if(n.t&&n.t!=="*fav"&&!topics.includes(n.t))n.t="";
  const chip=(k,t)=>`<button class="chip ${(n.t||"")===k?"on":""}" data-a="topic" data-t="${esc(k)}">${esc(t)}</button>`;
  return head(c.name,`<button class="ic" data-a="catEdit" data-id="${esc(c.id)}" aria-label="Kategorie bearbeiten">${I("edit")}</button>`)+
  (all.length?`<div class="btns" style="margin:0 0 1rem"><button class="btn p" data-a="learn" data-id="${esc(c.id)}">Lernen</button><button class="btn" data-a="free" data-id="${esc(c.id)}">Frei üben</button><button class="btn" data-a="quizSetup" data-id="${esc(c.id)}">Quiz</button></div>
  <input id="cs" type="search" placeholder="In dieser Kategorie suchen" aria-label="In dieser Kategorie suchen" data-i="csearch" value="${esc(n.s||"")}">
  <div class="chips" style="margin-top:.6rem">${chip("","Alle")}${chip("*fav","Favoriten")}${topics.map(t=>chip(t,t)).join("")}</div><div id="cl">${cardList(n)}</div>`
  :`<div class="empty">Hier sind noch keine Karten.<button class="btn p" data-a="cardNew" data-id="${esc(c.id)}">Erste Karte schreiben</button></div>`)+fab("Karte","cardNew",`data-id="${esc(c.id)}"`);
},
favs(){const L=favs();return head("Meine Favoriten")+(L.length?`<div class="btns" style="margin:0 0 1rem"><button class="btn p" data-a="favGo">Lernen</button><button class="btn" data-a="favQuiz">Quiz</button></div><div class="list">${L.map(cardRow).join("")}</div>`:`<div class="empty">Noch keine Favoriten. Tippe bei einer Karte auf den Stern, in der Liste, beim Lernen oder im Quiz.</div>`)},
train(){return`<h1 style="margin:.4rem 0 1.1rem">Üben</h1><div class="list">
  ${item("cards","Lernen nach Plan",`${dueList().length} Karten heute dran`,"learn")}${allItem()}${favItem()}${item("edit","Frei üben","Kategorie und Anzahl selbst wählen","free")}${item("quiz","Quiz","Vier Antworten, sofort mit Lösung","quizSetup")}${item("exam","Prüfung simulieren","Mit Zeitlimit, Auswertung am Ende","examSetup")}${item("calc","Medikamentenrechnen","Immer neue Aufgaben mit Rechenweg","calcList")}</div>`},
know(){return`<h1 style="margin:.4rem 0 1.1rem">Wissen</h1><input type="search" placeholder="Nachschlagen, z. B. Puls" aria-label="Nachschlagen" data-i="ksearch">
  <h2>Skalen und Rechner</h2><div class="list">${Object.keys(SKALEN).map(k=>item("scale",SKALEN[k].name,SKALEN[k].info,"go",`data-v="scale" data-k="${k}"`)).join("")}${item("calc","BMI-Rechner","Gewicht und Größe","go",'data-v="bmi"')}</div>
  <h2>Nachschlagen</h2><div id="kl">${knowList("")}</div><p class="dim sm" style="margin-top:1rem">Zum Lernen gedacht. In der Praxis gelten die Vorgaben deiner Einrichtung, deiner Schule und ärztliche Anordnungen.</p>`},
scale(n){
  const k=SKALEN[n.k];n.p=n.p||[];const done=k.f.every((_,i)=>n.p[i]),sum=n.p.reduce((a,b)=>a+(b||0),0),r=done&&k.r(sum);
  return head(k.name)+`<p class="dim">${esc(k.info)}</p>`+k.f.map((f,i)=>`<h2>${esc(f[0])}</h2><div class="chips w">${f[1].map((t,j)=>`<button class="chip ${n.p[i]===j+1?"on":""}" data-a="scalePick" data-i2="${i}" data-j="${j+1}" aria-pressed="${n.p[i]===j+1}">${j+1} · ${esc(t)}</button>`).join("")}</div>`).join("")+
  (done?`<div class="msg ${r[0]}"><span class="big num">${sum}</span> <span class="b">Punkte</span><p>${esc(r[1])}</p></div>`:`<p class="dim" style="margin-top:1rem">Wähle in jedem Bereich eine Antwort (${n.p.filter(Boolean).length} von ${k.f.length}).</p>`)+
  vids(k.name)+'<p class="dim sm" style="margin-top:.8rem">Eine Skala ergänzt die fachliche Einschätzung, sie ersetzt sie nicht.</p>';
},
bmi(){return head("BMI-Rechner")+`<label class="lab" for="kg" style="margin-top:0">Gewicht in kg</label><input id="kg" inputmode="decimal" data-i="bmi"><label class="lab" for="cm">Größe in cm</label><input id="cm" inputmode="decimal" data-i="bmi"><div id="bmi"></div>`},
more(){return`<h1 style="margin:.4rem 0 1.1rem">Mehr</h1><div class="list">${item("chart","Statistik","Lernfortschritt ansehen","go",'data-v="stats"')}${item("cal","Prüfungen und Termine","Mit Countdown","go",'data-v="events"')}${item("clock","Ausbildungsstunden","Schule und Praxiseinsätze","go",'data-v="hours"')}${item("note","Notizen","Zusammenfassungen und Merksätze","go",'data-v="notes"')}${item("star","Design wählen",DESIGNS.find(d=>d[0]===S.set.design)[1],"go",'data-v="design"')}${item("book","Sprache","Language · Lingua · Langue · Kalba","go",'data-v="lang"')}${item("gear","Einstellungen","Erinnerung, Darstellung, Sicherung","go",'data-v="settings"')}</div>`},
lang(){return head("Sprache")+`<div class="list">${SPRACHEN.map(l=>`<button class="item" data-a="lang" data-k="${l[0]}" aria-pressed="${S.set.lang===l[0]}" data-roh lang="${l[0]}"><span class="grow b">${l[1]}</span>${S.set.lang===l[0]?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>':""}</button>`).join("")}</div><p class="dim sm" style="margin-top:1rem">Eigene Karten und Notizen bleiben so, wie du sie geschrieben hast. Videos werden in der gewählten Sprache gesucht. Rechtliche Angaben beziehen sich auf Deutschland.</p>`},
design(){return head("Design wählen")+`<div class="designs">${DESIGNS.map(d=>{const b=BILDER[d[0]];return`<button data-a="design" data-k="${d[0]}" class="${S.set.design===d[0]?"on":""}" aria-pressed="${S.set.design===d[0]}"><span class="v" style="${b?`background-image:url(${b.bg})`:"background:linear-gradient(#eef1f6 50%,#111724 50%)"}">${b?`<span class="pics ${d[0]==="nacht"?"nachtp":""}">${[0,1,5].map(i=>`<i class="pic" style="background-image:url(${b.ic});${picPos(i)}"></i>`).join("")}</span>`:""}</span><span class="t">${d[1]}</span></button>`}).join("")}</div><p class="dim sm" style="margin-top:1rem">Hell oder Dunkel stellst du unter Einstellungen → Darstellung ein. Die Sternennacht ist immer dunkel.</p>`},
stats(){
  const t=today(),D=[...Array(14)].map((_,i)=>t-13+i),mx=Math.max(1,...D.map(d=>(S.log[d]||{n:0}).n));
  const all=Object.values(S.log).reduce((a,l)=>[a[0]+l.n,a[1]+l.ok],[0,0]);
  const hard=S.cards.filter(c=>c.s&&c.s.l>1).sort((a,b)=>b.s.l-a.s.l).slice(0,5);
  return head("Statistik")+`<div class="cols"><div class="box"><div class="b num">${streak()}</div><span class="dim sm">Tage in Folge</span></div><div class="box"><div class="b num">${de(all[0])}</div><span class="dim sm">Antworten</span></div><div class="box"><div class="b num">${all[0]?Math.round(all[1]/all[0]*100)+" %":"–"}</div><span class="dim sm">gewusst</span></div></div>
  <h2>Antworten der letzten 14 Tage</h2><div class="box"><div class="chart">${D.map(d=>{const n=(S.log[d]||{n:0}).n;return`<div aria-label="${dateDe(iso(d))}: ${n}">${n||""}<i style="height:${n/mx*78}%"></i>${+iso(d).slice(8)}</div>`}).join("")}</div></div>
  <h2>Lernstand nach Kategorie</h2><div class="box">${S.cats.map(c=>{const L=S.cards.filter(x=>x.cat===c.id);return L.length?`<div style="margin-bottom:.9rem"><div class="row"><span class="dot" style="--c:${c.color}"></span><span class="grow">${esc(c.name)}</span><span class="dim sm">${L.filter(x=>level(x)>1).length} von ${L.length} gefestigt</span></div>${bar(L)}</div>`:""}).join("")}${legend()}</div>
  ${hard.length?`<h2>Schwierige Karten</h2><div class="list">${hard.map(cardRow).join("")}</div>`:""}`;
},
events(){
  const L=S.events.slice().sort((a,b)=>a.date<b.date?-1:1),t=today(),A=L.filter(e=>isoNum(e.date)>=t),B=L.filter(e=>isoNum(e.date)<t).reverse();
  const r=e=>{const n=isoNum(e.date)-t;return`<button class="item" data-a="eventEdit" data-id="${esc(e.id)}"><span class="grow"><span class="b" data-roh>${esc(e.title)}</span><br><span class="dim sm">${dateDe(e.date)}</span></span>${n>=0?`<span class="b">${inDays(n)}</span>`:""}</button>`};
  return head("Prüfungen und Termine")+(L.length?(A.length?`<div class="list">${A.map(r).join("")}</div>`:"")+(B.length?`<h2>Vorbei</h2><div class="list">${B.map(r).join("")}</div>`:""):'<div class="empty">Trag deine nächste Klausur ein. Der Countdown erscheint dann auf der Startseite.</div>')+fab("Termin","eventEdit");
},
hours(){
  const sum=a=>S.hours.filter(h=>h.area===a).reduce((x,h)=>x+h.h,0),pr=BEREICHE.slice(1).reduce((x,b)=>x+sum(b[0]),0);
  const L=S.hours.slice().sort((a,b)=>a.date<b.date?1:-1),nm=a=>BEREICHE.find(b=>b[0]===a)[1];
  const row=(n,h,z)=>`<div style="margin-bottom:1rem"><div class="row"><span class="grow">${esc(n)}</span><span class="dim sm num">${de(h)} von ${de(z)} h</span></div><div class="prog" style="margin:.4rem 0 0"><i style="width:${Math.min(100,h/z*100)}%"></i></div></div>`;
  return head("Ausbildungsstunden")+`<div class="box">${row("Schule",sum("theorie"),2100)}${row("Praxis gesamt",pr,2500)}</div><h2>Praxiseinsätze</h2><div class="box">${BEREICHE.slice(1).map(b=>row(b[1],sum(b[0]),b[2])).join("")}<p class="dim sm">Richtwerte der generalistischen Ausbildung. Dein Ausbildungsplan kann abweichen. Diese Übersicht ersetzt nicht den offiziellen Nachweis.</p></div>
  ${L.length?`<h2>Einträge</h2><div class="list">${L.map(h=>`<button class="item" data-a="hourEdit" data-id="${esc(h.id)}"><span class="grow"><span class="b">${esc(nm(h.area))}</span><br><span class="dim sm" data-roh>${dateDe(h.date)}${h.note?" · "+esc(h.note):""}</span></span><span class="b num">${de(h.h)} h</span></button>`).join("")}</div>`:""}`+fab("Stunden","hourEdit");
},
notes(){
  const L=S.notes.slice().sort((a,b)=>b.t-a.t);
  return head("Notizen")+(L.length?`<div class="list">${L.map(n=>`<button class="item" data-a="noteEdit" data-id="${esc(n.id)}"><span class="grow"><span class="b"${n.title?" data-roh":""}>${esc(n.title||"Ohne Titel")}</span><br><span class="dim sm clip" data-roh>${esc(n.text.slice(0,160))}</span></span></button>`).join("")}</div>`:'<div class="empty">Halte hier Zusammenfassungen, Merksätze oder Fragen für den Unterricht fest. Bitte keine Daten von Patientinnen und Patienten eintragen.</div>')+fab("Notiz","noteEdit");
},
settings(){
  const s=S.set,sel=(k,v,t)=>`<button class="chip ${s[k]===v?"on":""}" data-a="set" data-k="${k}" data-val="${v}">${t}</button>`,demo=S.cards.filter(c=>c.demo).length;
  return head("Einstellungen")+`<h2 style="margin-top:0">Lernen</h2><div class="box"><label class="lab" style="margin-top:0" for="goal">Tagesziel (Antworten)</label><input id="goal" type="number" inputmode="numeric" min="1" max="500" value="${s.goal}" data-c="num" data-k="goal"><label class="lab" for="np">Neue Karten pro Tag</label><input id="np" type="number" inputmode="numeric" min="0" max="500" value="${s.newPer}" data-c="num" data-k="newPer"></div>
  <h2>Tägliche Erinnerung</h2><div class="box">${NAT?`<button class="row" style="width:100%;min-height:48px" data-a="rem" role="switch" aria-checked="${s.remOn}"><span class="grow">Ans Lernen erinnern</span><span class="sw ${s.remOn?"on":""}"></span></button><label class="lab" for="rt">Uhrzeit</label><input id="rt" type="time" value="${s.remTime}" data-c="time">`:'<p class="dim">Die Erinnerung gibt es nur in der installierten App.</p>'}</div>
  <h2>Darstellung</h2><div class="box"><div class="lab" style="margin-top:0">Design</div><button class="btn" data-a="go" data-v="design">${DESIGNS.find(d=>d[0]===s.design)[1]} ändern</button>${s.design!=="nacht"?`<div class="lab">Helligkeit</div><div class="chips w">${sel("theme","auto","Wie am Handy")}${sel("theme","light","Hell")}${sel("theme","dark","Dunkel")}</div>`:""}<div class="lab">Schriftgröße</div><div class="chips w">${sel("size",14,"Klein")}${sel("size",16,"Normal")}${sel("size",18,"Groß")}${sel("size",20,"Sehr groß")}</div></div>
  <h2>Sicherung</h2><div class="box"><p class="dim sm">Alles bleibt nur auf diesem Gerät. Speichere ab und zu eine Sicherung und kopiere sie auf ein anderes Gerät.</p><div class="btns"><button class="btn p" data-a="backup">Sichern</button><button class="btn" data-a="restore">Wiederherstellen</button></div></div>
  ${NAT&&NAT.checkUpdate?`<h2>Updates</h2><div class="list">${item("clock","Nach Updates suchen","Neue Versionen kommen auch von selbst","update")}</div>`:""}
  <h2>Karten und Daten</h2><div class="list">${item("note","Karten einlesen","Aus Text, Excel oder einer Kartendatei","import")}${missing()?item("plus","Mitgelieferte Karten ergänzen",pl(missing(),"Karte fehlt","Karten fehlen"),"addDemo"):""}${demo?item("x","Mitgelieferte Karten löschen",pl(demo,"Karte","Karten"),"delDemo"):""}${item("x","Alles zurücksetzen","Löscht Karten, Notizen und Fortschritt","reset")}</div>
  <p class="dim sm" style="margin-top:1.2rem">JustCare ${esc(VERSION)}. Funktioniert ohne Internet, es wird nur für Updates genutzt. Deine Karten werden nie übertragen. Die Inhalte dienen dem Lernen und ersetzen keine Fachliteratur.</p>`;
},
learn(){
  const s=sess;if(!s)return head("Lernen");
  const id=s.q[0];
  if(!id)return head(s.free?"Frei üben":"Lernen")+`<div class="card" style="--c:#1f7a53"><div class="top">Runde beendet</div><div class="in"><div class="big num">${s.good} von ${s.n}</div><p class="dim">Antworten gewusst</p>${s.bad.size?`<p style="margin-top:.8rem">${pl(s.bad.size,"Karte war","Karten waren")} noch unsicher.</p>`:""}</div></div><div class="btns">${s.bad.size?'<button class="btn" data-a="badAgain">Unsichere üben</button>':""}<button class="btn p" data-a="back">Fertig</button></div>${s.hist.length?`<button class="btn" style="margin-top:.6rem" data-a="undo">Letzte Bewertung ändern</button>`:""}`;
  const c=card(id),k=cat(c.cat),rev=s.rev,pc=s.done/(s.done+s.q.length)*100;
  const q=rev?c.a:c.q,a=rev?c.q:c.a,im=IMG[c.id]?`<img src="${IMG[c.id]}" alt="Bild zur Karte">`:"";
  return`<div class="head"><button class="ic" data-a="back" aria-label="Beenden">${I("x")}</button><span class="grow dim num">Noch ${s.q.length}</span>${s.hist.length?`<button class="ic" data-a="undo" aria-label="Letzte Bewertung rückgängig">${I("undo")}</button>`:""}${starBtn(c,"fav")}<button class="ic" data-a="cardEdit" data-id="${esc(c.id)}" aria-label="Karte bearbeiten">${I("edit")}</button></div><div class="prog"><i style="width:${pc}%"></i></div>
  <button class="card study" style="--c:${k.color}" data-a="flip"><span class="top"><span class="grow">${esc(k.name)}</span>${esc(c.topic)}</span><span class="in"${roh(c)}><span class="q pre">${esc(q)}</span>${rev?"":im}${s.open?`<span class="a pre" style="display:block">${esc(a)}</span>${rev?im:""}${c.n?`<span class="n pre" style="display:block">${esc(c.n)}</span>`:""}`:""}</span></button>
  ${s.open?`<div class="rate">${s.free?`<button class="r0" style="grid-column:span 2" data-a="rate" data-r="0">Nicht gewusst</button><button class="r2" style="grid-column:span 2" data-a="rate" data-r="2">Gewusst</button>`:["Nochmal","Schwer","Gut","Einfach"].map((t,r)=>`<button class="r${r}" data-a="rate" data-r="${r}">${t}<small>${spanDe(plan(c,r).i)}</small></button>`).join("")}</div>`:`<button class="btn p" style="margin-top:1rem;min-height:62px" data-a="flip">Antwort zeigen</button>`}`;
},
quiz(){
  const s=sess;if(!s||!s.qs)return head("Quiz");
  if(s.end)return quizEnd(s);
  const q=s.qs[s.i],c=q.c,ex=s.exam,done=!ex&&q.pick!=null;
  return`<div class="head"><button class="ic" data-a="quizQuit" aria-label="Beenden">${I("x")}</button><span class="grow dim num">Frage ${s.i+1} von ${s.qs.length}</span>${ex?`<span class="b num" id="tm">${mmss(s.until-Date.now())}</span>`:""}${card(c.id)?starBtn(card(c.id),"fav"):""}</div><div class="prog"><i style="width:${(s.i+(done?1:0))/s.qs.length*100}%"></i></div>
  <div class="card" style="--c:${cat(c.cat).color}"><div class="top">${esc(cat(c.cat).name)}</div><div class="in" style="min-height:5rem"><div class="q pre"${roh(c)}>${esc(c.q)}</div>${IMG[c.id]?`<img src="${IMG[c.id]}" alt="Bild zur Frage">`:""}</div></div>
  ${q.o.map((o,j)=>`<button class="opt ${done?(j===q.ok?"ok":j===q.pick?"no":""):q.pick===j?"sel":""}" data-a="pick" data-j="${j}" ${done?"disabled":""}><span class="grow">${esc(o)}</span>${done&&j===q.ok?'<span class="b sm">Richtig</span>':done&&j===q.pick?'<span class="b sm">Falsch</span>':""}</button>`).join("")}
  ${done&&c.n?`<div class="msg" style="background:var(--soft)"${roh(c)}>${esc(c.n)}</div>`:""}
  ${ex?`<div class="btns"><button class="btn" data-a="qPrev" ${s.i?"":"disabled"}>Zurück</button><button class="btn p" data-a="qNext">${s.i<s.qs.length-1?"Weiter":"Abgeben"}</button></div>`:done?`<button class="btn p" style="margin-top:1rem" data-a="qNext">${s.i<s.qs.length-1?"Weiter":"Ergebnis zeigen"}</button>`:""}`;
},
calcList(){return head("Medikamentenrechnen")+`<div class="list">${item("train","Gemischte Aufgaben","Alle Themen durcheinander","calcGo",'data-k="*"')}${Object.keys(CALC).map(k=>item("calc",CALC[k].t,"","calcGo",`data-k="${k}"`)).join("")}</div>${S.calc.n?`<p class="dim" style="margin-top:1rem">Bisher ${S.calc.ok} von ${S.calc.n} Aufgaben richtig gelöst.</p>`:""}<p class="dim sm" style="margin-top:.6rem">Alle Aufgaben sind erfundene Übungen, keine Dosierungsempfehlungen.</p>`},
calc(n){
  const q=n.q;return head(CALC[q.k].t)+`<div class="card" style="--c:#2b4acb"><div class="top">Aufgabe</div><div class="in"><div class="q" style="font-size:1.12rem">${esc(q.txt)}</div></div></div>
  <label class="lab" for="ca">Ergebnis in ${esc(q.u)}</label><input id="ca" inputmode="${q.neg?"text":"decimal"}" autocomplete="off" value="${esc(n.in||"")}" ${n.res!=null?"disabled":""}>${q.hint?`<p class="dim sm" style="margin-top:.4rem">${esc(q.hint)}</p>`:""}
  ${n.res==null?`<div class="btns"><button class="btn" data-a="calcShow">Lösung zeigen</button><button class="btn p" data-a="calcCheck">Prüfen</button></div>`
  :`<div class="msg ${n.res?"ok":"no"}"><p class="b">${n.res?"Richtig!":"Lösung:"} ${de(q.a)} ${esc(q.u)}</p><p class="pre" style="margin-top:.5rem">${esc(q.s)}</p></div><button class="btn p" style="margin-top:1rem" data-a="calcNext">Nächste Aufgabe</button>`}`;
}
};
const cardRow=c=>`<div class="item" style="padding:0 .3rem 0 0"><button class="row grow" style="padding:.7rem 0 .7rem 1rem;min-height:58px" data-a="cardEdit" data-id="${esc(c.id)}"><span class="dot" style="--c:${cat(c.cat).color}"></span><span class="grow"><span class="b clip"${roh(c)}>${esc(c.q)}</span><span class="dim sm clip"${roh(c)}>${esc(c.a)}</span></span></button>${starBtn(c,"fav")}</div>`;
const hit=(c,s)=>!s||[c.q,c.a,c.n,c.topic].map(tr).join(" ").toLowerCase().includes(s.toLowerCase());
function cardList(n){const L=S.cards.filter(c=>c.cat===n.id&&(!n.t||(n.t==="*fav"?c.fav:c.topic===n.t))&&hit(c,n.s));return L.length?`<div class="list">${L.map(cardRow).join("")}</div>`:'<p class="empty">Keine passende Karte gefunden.</p>'}
// Videoknöpfe: öffnen YouTube mit einer passenden Suche
const vids=t=>VIDEOS[t]?`<div class="vids"><div class="lab">Videos dazu</div>${VIDEOS[t].map(v=>`<button class="btn" data-a="video" data-k="${esc(v[1])}">${I("video")}${esc(v[0])}</button>`).join("")}</div>`:"";
// Ring zum Pflegeprozess: Schrift und Pfeile zeichnet die App, nur das Bild in der Mitte ist gemalt
const RING={de:["Informations-|sammlung","Probleme &|Ressourcen|erkennen","Ziele|festlegen","Maßnahmen|planen","Pflege|durchführen","Wirkung|beurteilen"],
en:["Collect|information","Identify|problems &|resources","Set|goals","Plan|the care","Provide|the care","Evaluate|the effect"],
it:["Raccolta|informazioni","Problemi|e risorse","Definire|gli obiettivi","Pianificare|gli interventi","Attuare|l'assistenza","Valutare|l'effetto"],
fr:["Recueil|d'informations","Problèmes et|ressources","Fixer|les objectifs","Planifier|les soins","Réaliser|les soins","Évaluer|l'effet"],
lt:["Informacijos|rinkimas","Problemos|ir ištekliai","Tikslų|nustatymas","Priemonių|planavimas","Slaugos|atlikimas","Poveikio|vertinimas"]};
const RFARBE=[["#d8e8ee","#12303f"],["#b3d8ea","#12303f"],["#93c6e0","#12303f"],["#2f7699","#fff"],["#276585","#fff"],["#1d4f6b","#fff"]];
function ring(){
  const p=(r,g)=>{const w=(g-90)*Math.PI/180;return(200+r*Math.cos(w)).toFixed(1)+" "+(200+r*Math.sin(w)).toFixed(1)},R=197,r=88,M=(R+r)/2;
  return`<svg class="ring" viewBox="0 0 400 400" role="img" aria-label="${esc(tr("Kreislauf des Pflegeprozesses in 6 Schritten"))}">${RING[LANG].map((t,i)=>{
    const a=i*60-30+1,b=i*60+30-1,z=t.split("|"),[x,y]=p(M+4,i*60+3).split(" ").map(Number),y0=y-(z.length*17+20)/2+16;
    return`<path fill="${RFARBE[i][0]}" d="M${p(R,a)}A${R} ${R} 0 0 1 ${p(R,b)}L${p(M,b+7)}L${p(r,b)}A${r} ${r} 0 0 0 ${p(r,a)}L${p(M,a+7)}Z"/><text fill="${RFARBE[i][1]}" text-anchor="middle"><tspan x="${x}" y="${y0}" font-size="20" font-weight="700">${i+1}</tspan>${z.map((q,j)=>`<tspan x="${x}" y="${y0+19+j*17}">${esc(q)}</tspan>`).join("")}</text>`}).join("")}${typeof PROZESSBILD==="string"?`<clipPath id="rk"><circle cx="200" cy="200" r="82"/></clipPath><image href="${PROZESSBILD}" x="118" y="118" width="164" height="164" clip-path="url(#rk)"/>`:""}</svg>`;
}
function knowList(s){const q=s.toLowerCase(),L=WISSEN.map(w=>[w[0],!q||tr(w[0]).toLowerCase().includes(q)?w[1]:w[1].filter(r=>r.map(tr).join(" ").toLowerCase().includes(q))]).filter(w=>w[1].length);
  return L.length?L.map(w=>`<details ${q?"open":""}><summary>${esc(w[0])}</summary><div>${w[0]==="Pflegeprozess nach Fiechter und Meier"?ring():""}<table>${w[1].map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</table>${vids(w[0])}</div></details>`).join(""):'<p class="empty">Dazu gibt es keinen Eintrag.</p>'}
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+":"+pad(s%60)};
function quizEnd(s){
  const ok=s.qs.filter(q=>q.pick===q.ok).length,p=Math.round(ok/s.qs.length*100),bad=s.qs.filter(q=>q.pick!==q.ok);
  const g=p>=92?1:p>=81?2:p>=67?3:p>=50?4:p>=30?5:6;
  return head(s.exam?"Prüfungsergebnis":"Quiz beendet")+`<div class="card" style="--c:${p>=50?"#1f7a53":"#b3364b"}"><div class="top">${s.late?"Die Zeit ist abgelaufen":"Auswertung"}</div><div class="in" style="min-height:0"><div class="big num">${p} %</div><p>${ok} von ${s.qs.length} richtig${s.exam?`, etwa Note ${g}`:""}</p>${s.exam?'<p class="dim sm">Richtwert nach einem üblichen 100-Punkte-Schlüssel. Deine Schule kann anders bewerten.</p>':""}</div></div>
  <div class="btns">${bad.length?'<button class="btn" data-a="badQuiz">Fehler üben</button>':""}<button class="btn p" data-a="back">Fertig</button></div>
  ${bad.length?`<h2>Das solltest du wiederholen</h2>${bad.map(q=>`<div class="box" style="margin-top:.6rem"><p class="b"${roh(q.c)}>${esc(q.c.q)}</p><p class="sm" style="color:var(--bad);margin-top:.3rem">${q.pick==null?"Nicht beantwortet":"Deine Antwort: "+esc(q.o[q.pick])}</p><p class="sm" style="color:var(--ok)">Richtig: ${esc(q.o[q.ok])}</p></div>`).join("")}`:""}`;
}

/* ---------- Medikamentenrechnen ---------- */
const CALC={
tropf:{t:"Tropfgeschwindigkeit",g(){const v=pick([250,500,1000]),h=pick([2,3,4,5,6,8,10]),x=v*20/(h*60);return{txt:`Eine Infusion mit ${de(v)} ml soll in ${h} Stunden einlaufen. Wie viele Tropfen pro Minute stellst du ein? (1 ml = 20 Tropfen)`,a:Math.round(x),u:"Tropfen/min",hint:"Runde auf ganze Tropfen.",s:`${de(v)} ml × 20 = ${de(v*20)} Tropfen\n${h} h × 60 = ${h*60} Minuten\n${de(v*20)} ÷ ${h*60} = ${de(x)}${Number.isInteger(x)?"":" ≈ "+Math.round(x)}`}}},
pumpe:{t:"Laufrate der Infusionspumpe",g(){const m=pick([15,20,30,45,60,120,240]),r=pick([40,60,80,100,120,200]),v=r*m/60;return{txt:`${de(v)} ml sollen in ${m} Minuten über eine Infusionspumpe laufen. Welche Laufrate stellst du ein?`,a:r,u:"ml/h",s:`${de(v)} ml ÷ ${m} min × 60 min = ${r} ml/h`}}},
volumen:{t:"Volumen aus der Ampulle",g(){const c=pick([2,4,5,10,20,50]),ml=pick([1,2,5,10]),x=pick([.5,.6,.8,1,1.5,2,2.5].filter(z=>z<ml||z===ml));return{txt:`Angeordnet sind ${de(c*x)} mg eines Wirkstoffs. Die Ampulle enthält ${de(c*ml)} mg in ${ml} ml. Wie viel ml ziehst du auf?`,a:x,u:"ml",s:`${de(c*ml)} mg ÷ ${ml} ml = ${c} mg pro ml\n${de(c*x)} mg ÷ ${c} mg/ml = ${de(x)} ml`}}},
tablette:{t:"Anzahl der Tabletten",g(){const t=pick([5,10,20,50,100,250]),x=pick([.5,1.5,2,2.5,3]);return{txt:`Angeordnet sind ${de(t*x)} mg. Eine teilbare Tablette enthält ${t} mg. Wie viele Tabletten sind das?`,a:x,u:"Tabletten",s:`${de(t*x)} mg ÷ ${t} mg = ${de(x)}`}}},
gewicht:{t:"Dosis nach Körpergewicht",g(){const kg=pick([12,15,18,20,24,30,60]),d=pick([10,15,20,30]),n=pick([2,3]);return{txt:`Ein Mensch wiegt ${kg} kg. Angeordnet sind ${d} mg pro kg Körpergewicht am Tag, verteilt auf ${n} gleiche Gaben. Wie viel mg hat eine Gabe?`,a:kg*d/n,u:"mg",s:`${kg} kg × ${d} mg = ${de(kg*d)} mg am Tag\n${de(kg*d)} mg ÷ ${n} = ${de(kg*d/n)} mg pro Gabe`}}},
perfusor:{t:"Spritzenpumpe",g(){const c=pick([1,2,5,10]),r=pick([.5,1,1.5,2,3,4]);return{txt:`Eine 50-ml-Spritze enthält ${de(c*50)} mg eines Wirkstoffs. Angeordnet sind ${de(c*r)} mg pro Stunde. Welche Laufrate stellst du ein?`,a:r,u:"ml/h",s:`${de(c*50)} mg ÷ 50 ml = ${c} mg pro ml\n${de(c*r)} mg/h ÷ ${c} mg/ml = ${de(r)} ml/h`}}},
desinf:{t:"Desinfektionslösung ansetzen",g(){const p=pick([.25,.5,1,2,3]),l=pick([2,4,5,8,10]);return{txt:`Du sollst ${l} Liter einer ${de(p)}-prozentigen Desinfektionslösung ansetzen. Wie viel ml Konzentrat brauchst du?`,a:Math.round(l*p*10*100)/100,u:"ml",s:`${l} Liter = ${de(l*1000)} ml\n${de(l*1000)} ml × ${de(p)} ÷ 100 = ${de(l*p*10)} ml Konzentrat\nDazu ${de(l*1000-l*p*10)} ml Wasser.`}}},
bilanz:{t:"Flüssigkeitsbilanz",g(){const a=pick([800,1000,1200,1500]),b=pick([500,750,1000]),c=pick([1100,1300,1400,1800,2100]),d=pick([100,150,200]);return{txt:`Einfuhr: ${de(a)} ml getrunken, ${de(b)} ml Infusion. Ausfuhr: ${de(c)} ml Urin, ${d} ml Drainage. Wie lautet die Bilanz?`,a:a+b-c-d,u:"ml",neg:1,hint:"Bei negativer Bilanz ein Minus davor setzen.",s:`Einfuhr: ${de(a)} + ${de(b)} = ${de(a+b)} ml\nAusfuhr: ${de(c)} + ${d} = ${de(c+d)} ml\n${de(a+b)} − ${de(c+d)} = ${de(a+b-c-d)} ml`}}}
};
function newCalc(k){const kk=k==="*"?pick(Object.keys(CALC)):k;return{k:kk,...CALC[kk].g()}}
function numDe(t){t=t.replace(/[\s+]/g,"").replace(/[−–]/g,"-");if(LANG==="en")t=/^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(t)?t.replace(/,/g,""):t.replace(",",".");else if(LANG==="fr")t=t.replace(",",".");else if(t.includes(","))t=t.replace(/\./g,"").replace(",",".");else if(LANG!=="en"&&LANG!=="fr"&&/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(t))t=t.replace(/\./g,"");return/^-?\d*\.?\d+$/.test(t)?parseFloat(t):NaN}

/* ---------- Fenster und Meldungen ---------- */
let undoFn=null,toT,okFn=null,dirty=false;
function toast(t,u){undoFn=u||null;$("#toast").innerHTML=`<span class="grow">${esc(t)}</span>${u?'<button data-a="toastUndo">Rückgängig</button>':""}`;$("#toast").hidden=false;clearTimeout(toT);toT=setTimeout(()=>{$("#toast").hidden=true},u?6000:3200)}
function sheet(h){dirty=false;$("#ov").innerHTML=`<div class="sheet" role="dialog" aria-modal="true">${h}</div>`;$("#ov").hidden=false;document.body.classList.add("lock")}
function closeSheet(){$("#ov").hidden=true;$("#ov").innerHTML="";document.body.classList.remove("lock");okFn=null;dirty=false}
const sh=t=>`<div class="row"><h2 class="grow" style="margin:0;font-size:1.25rem">${esc(t)}</h2><button class="ic" data-a="close" aria-label="Schließen">${I("x")}</button></div>`;
function ask(t,p,b,f){sheet(`<h2 style="margin:0 0 .5rem;font-size:1.25rem">${esc(t)}</h2><p>${esc(p)}</p><div class="btns"><button class="btn" data-a="close">Abbrechen</button><button class="btn d" data-a="ok">${esc(b)}</button></div>`);okFn=f}
// Fenster mit ungespeicherten Eingaben nicht versehentlich schließen
function tryClose(){if(dirty&&!$("#keep")){const d=document.createElement("div");d.id="keep";d.className="msg w";d.innerHTML='<p class="b">Eingaben verwerfen?</p><div class="btns"><button class="btn" data-a="keep">Weiter schreiben</button><button class="btn d" data-a="close">Verwerfen</button></div>';$(".sheet").append(d);d.scrollIntoView()}else if(!$("#keep"))closeSheet()}

let ed=null;
function cardSheet(id,cid){
  const c=id?card(id):{cat:cid||(ed&&cat(ed.last).id&&ed.last)||S.cats[0].id,topic:"",q:"",a:"",n:"",w:[]};
  ed={id,cat:c.cat,img:id?IMG[id]||"":"",last:c.cat};
  sheet(sh(id?"Karte bearbeiten":"Neue Karte")+`<label for="eq">Frage oder Begriff</label><textarea id="eq">${esc(trC(c,c.q))}</textarea><label for="ea">Antwort</label><textarea id="ea">${esc(trC(c,c.a))}</textarea>
  <div class="lab">Kategorie</div><div class="chips w" id="ecats">${S.cats.map(k=>`<button class="chip ${k.id===c.cat?"on":""}" data-a="edCat" data-id="${esc(k.id)}">${esc(k.name)}</button>`).join("")}</div>
  <label for="et">Thema (freiwillig)</label><input id="et" value="${esc(tr(c.topic))}" placeholder="z. B. Herz" maxlength="80"><div class="chips" id="etops" style="margin-top:.4rem">${topicChips(c.cat)}</div>
  <label for="en">Erklärung oder Eselsbrücke (freiwillig)</label><textarea id="en">${esc(trC(c,c.n))}</textarea>
  <div class="lab">Bild (freiwillig)</div><div id="eimg">${edImg()}</div>
  <details ${c.w.length?"open":""}><summary>Falsche Antworten fürs Quiz</summary><div><p class="dim sm">Lässt du sie leer, nimmt das Quiz Antworten von anderen Karten.</p>${[0,1,2].map(i=>`<input id="ew${i}" style="margin-top:.5rem" aria-label="Falsche Antwort ${i+1}" placeholder="Falsche Antwort ${i+1}" value="${esc(trC(c,c.w[i]||""))}">`).join("")}</div></details>
  <p id="eerr" role="alert" style="color:var(--bad);margin-top:.8rem"></p>
  <div class="btns">${id?`<button class="btn d" data-a="cardDel">Löschen</button>`:`<button class="btn" data-a="cardSaveNext">Speichern + nächste</button>`}<button class="btn p" data-a="cardSave">Speichern</button></div>`);
}
const topicChips=cid=>[...new Set(S.cards.filter(c=>c.cat===cid&&c.topic).map(c=>c.topic))].map(t=>`<button class="chip" data-a="edTopic" data-t="${esc(t)}">${esc(t)}</button>`).join("");
const edImg=()=>ed.img?`<img class="prev" src="${ed.img}" alt="Ausgewähltes Bild"><button class="btn" style="margin-top:.5rem" data-a="imgDel">Bild entfernen</button>`:'<button class="btn" data-a="imgAdd">Bild auswählen</button>';
function saveCard(){
  const q=val("#eq"),a=val("#ea");if(!q||!a){$("#eerr").textContent="Bitte Frage und Antwort ausfüllen.";(q?$("#ea"):$("#eq")).focus();return false}
  let c=ed.id&&card(ed.id);const o=c||{q:"",a:"",n:"",w:[]};
  const th=val("#et"),tk=S.cards.find(x=>x.topic&&tr(x.topic)===th);
  const f={cat:ed.cat,topic:c&&tr(c.topic)===th?c.topic:tk?tk.topic:th,q:keepC(o,q,o.q),a:keepC(o,a,o.a),n:keepC(o,val("#en"),o.n),w:[0,1,2].map(i=>keepC(o,val("#ew"+i),o.w[i]||"")).filter(Boolean)};
  if(c)Object.assign(c,f);else{c={id:uid(),...f};S.cards.push(c)}
  if((IMG[c.id]||"")!==ed.img){const old=IMG[c.id];if(ed.img)IMG[c.id]=ed.img;else delete IMG[c.id];if(!writeStore("bilder",IMG)){if(old)IMG[c.id]=old;else delete IMG[c.id]}}
  save(true);ed.last=ed.cat;return true;
}
function chooseFile(accept,f){const i=document.createElement("input");i.type="file";i.accept=accept;i.style.display="none";document.body.append(i);i.onchange=()=>{const x=i.files[0];i.remove();if(x)f(x)};i.oncancel=()=>i.remove();i.click()}
const readAs=(f,m)=>new Promise((y,n)=>{const r=new FileReader();r.onload=()=>y(r.result);r.onerror=n;r[m](f)});
async function shrink(f){const u=await readAs(f,"readAsDataURL"),im=new Image();await new Promise((y,n)=>{im.onload=y;im.onerror=n;im.src=u});const k=Math.min(1,1100/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.78)}
function saveFile(name,txt){
  if(NAT){const p=NAT.backup(name,txt);toast(p?"Gespeichert unter "+p:"Die Datei konnte nicht gespeichert werden.")}
  else{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"application/json"}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast("Datei wird heruntergeladen")}
}
const stamp=()=>{const d=new Date();return iso(dnum(d))+"_"+pad(d.getHours())+pad(d.getMinutes())};
function readJson(f,done){readAs(f,"readAsText").then(t=>done(JSON.parse(t.replace(/^\uFEFF/,"")))).catch(()=>toast("Diese Datei kann nicht gelesen werden."))}
function importDeck(d){
  const names=arr(d.cats),n0=S.cards.length,map={};
  names.forEach(c=>{let k=S.cats.find(x=>x.name.toLowerCase()===str(c.name,80).toLowerCase());if(!k){k={id:uid(),name:str(c.name,80)||"Importiert",color:/^#[0-9a-f]{6}$/i.test(c.color)?c.color:pick(COLORS)};S.cats.push(k)}map[c.id]=k.id});
  const tmp=clean({cats:names,cards:d.cards}),im=cleanImg(d.img);let bi=false;
  tmp.cards.forEach(c=>{const k=map[c.cat]||S.cats[0].id;if(S.cards.some(x=>x.cat===k&&x.q===c.q&&x.a===c.a))return;const id=uid();S.cards.push({id,cat:k,topic:c.topic,q:c.q,a:c.a,n:c.n,w:c.w});if(im[c.id]){IMG[id]=im[c.id];bi=true}});
  if(bi)writeStore("bilder",IMG);save(true);closeSheet();render();const z=S.cards.length-n0;toast(z?pl(z,"Karte","Karten")+" eingelesen":"Keine neuen Karten gefunden");
}
function applySet(){
  setLang(S.set.lang);document.documentElement.lang=LANG;if(NAT&&NAT.lang)NAT.lang(LANG);
  const d=S.set.design,deco=d!=="klassisch",dk=d==="nacht"||S.set.theme==="dark"||S.set.theme==="auto"&&matchMedia("(prefers-color-scheme:dark)").matches,r=document.documentElement;
  r.className=(dk?"dark ":"")+(deco?"deco d-"+d:"");r.style.fontSize=S.set.size+"px";
  if(deco){r.style.setProperty("--bild",`url(${dk&&BILDER[d].bgd||BILDER[d].bg})`);r.style.setProperty("--symbole",`url(${BILDER[d].ic})`)}
  if(NAT){if(NAT.color)NAT.color(dk,deco?DESIGNS.find(x=>x[0]===d)[dk?3:2]:dk?"#111724":"#eef1f6");else NAT.theme(dk)}
}
matchMedia("(prefers-color-scheme:dark)").addEventListener("change",applySet);
const setRem=()=>{if(NAT){const t=S.set.remTime.split(":");NAT.reminder(S.set.remOn,+t[0],+t[1])}};
window.pflegelernRemDenied=()=>{S.set.remOn=false;setRem();save();if(view().v==="settings")render();toast("Bitte Benachrichtigungen in den Handy-Einstellungen erlauben.")};

/* ---------- Updates ---------- */
// Eine geladene Version wird übernommen, sobald die Startseite offen ist. So unterbricht sie kein Lernen.
window.pflegelernUpdate=(r,hand)=>{
  if(r==="neu"){updReady=true;if(hand)toast("Neue Version geladen. Sie startet auf der Seite „Heute“.");else if(view().v==="home"&&$("#ov").hidden)render()}
  else if(hand)toast(r==="aktuell"?"Du hast schon die neueste Version.":"Updates sind gerade nicht erreichbar. Prüfe bitte die Internetverbindung.");
};

/* ---------- Sitzungen ---------- */
function startLearn(ids,free,rev,all){sess={q:ids,free,rev,all,done:0,n:0,good:0,bad:new Set(),hist:[],open:false};if(view().v==="learn")render();else go("learn")}
let su=null;
function setup(kind,cid){
  su={kind,cid:cid||"",n:kind==="exam"?20:10,min:20,f:"all",rev:false};drawSetup();
}
function pool(){
  return (su.kind==="free"?S.cards:quizCards(su.cid)).filter(c=>(!su.cid||c.cat===su.cid)&&(su.f==="all"||su.f==="fav"&&c.fav||su.f==="hard"&&c.s&&(c.s.l>0||c.s.i<7)));
}
function drawSetup(){
  const n=pool().length,ch=(k,v,t)=>`<button class="chip ${su[k]===v?"on":""}" data-a="su" data-k="${k}" data-val="${esc(v)}">${esc(t)}</button>`;
  const y=$(".sheet")?$(".sheet").scrollTop:0;
  sheet(sh({free:"Frei üben",quiz:"Quiz",exam:"Prüfung simulieren"}[su.kind])+`<div class="lab">Kategorie</div><div class="chips w">${ch("cid","","Alle")}${S.cats.map(c=>ch("cid",c.id,c.name)).join("")}</div>
  <div class="lab">Welche Karten?</div><div class="chips w">${ch("f","all","Alle")}${ch("f","fav","Favoriten")}${ch("f","hard","Noch unsichere")}</div>
  ${su.kind==="free"?`<div class="lab">Richtung</div><div class="chips w">${ch("rev",false,"Frage zuerst")}${ch("rev",true,"Antwort zuerst")}</div>`:""}
  <div class="lab">Anzahl</div><div class="chips w">${[10,20,30,50].map(x=>ch("n",x,String(x))).join("")}${ch("n",9999,"Alle")}</div>
  ${su.kind==="exam"?`<div class="lab">Zeit</div><div class="chips w">${[10,20,30,60].map(x=>ch("min",x,x+" Minuten")).join("")}</div>`:""}
  <button class="btn p" style="margin-top:1.4rem" data-a="suGo" ${n?"":"disabled"}>${n?`Mit ${pl(Math.min(n,su.n),"Karte","Karten")} starten`:"Keine passenden Karten"}</button>`);
  $(".sheet").scrollTop=y;
}
function startQuiz(L,exam,min){
  sess={exam,i:0,until:Date.now()+min*6e4,qs:L.map(c=>{const o=shuffle([c.a,...wrongFor(c)]);return{c:{...c},o,ok:o.indexOf(c.a),pick:null}})};
  if(view().v==="quiz")render();else go("quiz");
  if(exam){clearInterval(tick);tick=setInterval(()=>{const m=sess.until-Date.now();if(m<=0){sess.late=true;closeSheet();endQuiz()}else if($("#tm"))$("#tm").textContent=mmss(m)},500)}
}
function endQuiz(){clearInterval(tick);if(sess.end)return;if(sess.exam)sess.qs.forEach(q=>{if(q.pick!=null)count(q.pick===q.ok)});sess.end=true;render();scrollTo(0,0)}
function calcDone(r,given){const n=view();n.in=given;n.res=r;S.calc.n++;if(r)S.calc.ok++;count(r);render()}

/* ---------- Aktionen ---------- */
const delWith=(list,id,name)=>{const i=S[list].findIndex(x=>x.id===id);if(i<0)return;const o=S[list].splice(i,1)[0];save(true);closeSheet();render();toast(name+" gelöscht",()=>{S[list].splice(i,0,o);save(true);render()})};
const A={
tab(d){if(d.v==="home")neuSpruch();tab(d.v)},spruch(){neuSpruch();render()},back:()=>goBack(),go:d=>go(d.v,{id:d.id,k:d.k}),close:()=>closeSheet(),keep:()=>$("#keep").remove(),
ok(){const f=okFn;closeSheet();if(f)f()},toastUndo(){$("#toast").hidden=true;const f=undoFn;undoFn=null;if(f)f()},
topic(d){view().t=d.t;render()},
fav(d){const c=card(d.id);if(c.fav)delete c.fav;else c.fav=1;save();render()},
allGo(){const n=runLeft();if(!S.cards.length)return toast("Du hast noch keine Karten.");if(!n)return A.allNew();
  sheet(sh("Alle Fragen lernen")+`<p>Von der letzten Runde sind noch ${pl(n,"Frage","Fragen")} offen.</p><div class="btns"><button class="btn" data-a="allNew">Neu beginnen</button><button class="btn p" data-a="allOn">Weiterlernen</button></div>`)},
allNew(){closeSheet();S.run=shuffle(S.cards.map(c=>c.id));save();startLearn(S.run.slice(),true,false,true)},
allOn(){closeSheet();S.run=S.run.filter(card);startLearn(S.run.slice(),true,false,true)},
favGo(){const L=favs();if(L.length)startLearn(shuffle(L.map(c=>c.id)),true,false);else toast("Noch keine Favoriten. Tippe bei einer Karte auf den Stern.")},
favQuiz(){setup("quiz");su.f="fav";drawSetup()},
cardNew:d=>cardSheet(null,d.id),cardEdit:d=>cardSheet(d.id),
edCat(d){ed.cat=d.id;dirty=true;document.querySelectorAll("#ecats .chip").forEach(b=>b.classList.toggle("on",b.dataset.id===d.id));$("#etops").innerHTML=topicChips(d.id)},
edTopic(d){$("#et").value=tr(d.t);dirty=true},
imgAdd(){chooseFile("image/*",f=>shrink(f).then(u=>{if(!$("#eimg"))return;ed.img=u;dirty=true;$("#eimg").innerHTML=edImg()}).catch(()=>toast("Dieses Bild kann nicht geöffnet werden.")))},
imgDel(){ed.img="";dirty=true;$("#eimg").innerHTML=edImg()},
cardSave(){if(saveCard()){closeSheet();render();toast("Karte gespeichert")}},
cardSaveNext(){const t=val("#et");if(saveCard()){render();cardSheet(null,ed.last);$("#et").value=t;$("#eq").focus();toast("Gespeichert")}},
cardDel(){const id=ed.id,i=S.cards.findIndex(c=>c.id===id),c=S.cards[i],im=IMG[id],q0=sess&&sess.q;S.cards.splice(i,1);if(q0)sess.q=q0.filter(x=>x!==id);if(sess&&sess.hist)sess.hist=sess.hist.filter(h=>h.id!==id);if(im){delete IMG[id];writeStore("bilder",IMG)}if(sess)sess.open=false;save(true);closeSheet();render();
  toast("Karte gelöscht",()=>{S.cards.splice(i,0,c);if(im){IMG[id]=im;writeStore("bilder",IMG)}save(true);render()})},
catEdit(d){const c=d.id?cat(d.id):{name:"",color:COLORS[S.cats.length%COLORS.length]};ed={cid:d.id,color:c.color,last:d.id};
  sheet(sh(d.id?"Kategorie bearbeiten":"Neue Kategorie")+`<label for="cn">Name</label><input id="cn" maxlength="80" value="${esc(tr(c.name))}"><div class="lab">Farbe</div><div class="colors">${COLORS.map((k,i)=>`<button style="--c:${k}" class="${k===c.color?"on":""}" data-a="color" data-k="${k}" aria-label="Farbe ${i+1}"></button>`).join("")}</div><p id="eerr" role="alert" style="color:var(--bad);margin-top:.8rem"></p><button class="btn p" style="margin-top:.6rem" data-a="catSave">Speichern</button>${d.id?`<div class="btns"><button class="btn" data-a="catShare">Als Datei teilen</button><button class="btn d" data-a="catDel">Löschen</button></div>`:""}`)},
color(d,b){ed.color=d.k;dirty=true;document.querySelectorAll(".colors button").forEach(x=>x.classList.toggle("on",x===b))},
catSave(){const n=keep(val("#cn"),ed.cid?cat(ed.cid).name:"");if(!n){$("#eerr").textContent="Bitte einen Namen eingeben.";return}if(S.cats.some(c=>c.id!==ed.cid&&tr(c.name).toLowerCase()===tr(n).toLowerCase())){$("#eerr").textContent="Diese Kategorie gibt es schon.";return}if(ed.cid)Object.assign(cat(ed.cid),{name:n,color:ed.color});else S.cats.push({id:uid(),name:n,color:ed.color});save(true);closeSheet();render()},
catShare(){const c=cat(ed.cid),L=S.cards.filter(x=>x.cat===c.id),im={};L.forEach(x=>{if(IMG[x.id])im[x.id]=IMG[x.id]});saveFile("Karten_"+c.name.replace(/[^\wäöüÄÖÜß-]+/g,"_")+".json",JSON.stringify({typ:"pflegelern-karten",cats:[c],cards:L.map(({s,fav,demo,...r})=>r),img:im}));closeSheet()},
catDel(){const id=ed.cid,n=S.cards.filter(c=>c.cat===id).length;if(S.cats.length<2){$("#eerr").textContent="Die letzte Kategorie kann nicht gelöscht werden.";return}
  ask("Kategorie löschen?",n?`„${cat(id).name}“ und ${n===1?"die eine Karte":"alle "+n+" Karten"} darin werden gelöscht. Das kann nicht rückgängig gemacht werden.`:`„${cat(id).name}“ wird gelöscht.`,"Löschen",()=>{S.cards.filter(c=>c.cat===id).forEach(c=>delete IMG[c.id]);S.cards=S.cards.filter(c=>c.cat!==id);S.cats=S.cats.filter(c=>c.id!==id);writeStore("bilder",IMG);save(true);tab("cats")})},
learn(d){const L=dueList(d.id).map(c=>c.id);if(L.length)startLearn(L,false,false);else if(S.cards.some(c=>!d.id||c.cat===d.id)){toast("Heute ist hier nichts mehr dran. Du kannst frei üben.");setup("free",d.id)}else toast("Hier sind noch keine Karten.")},
free:d=>setup("free",d.id),quizSetup:d=>setup("quiz",d.id),examSetup:()=>setup("exam"),
su(d){su[d.k]=d.k==="rev"?d.val==="true":d.k==="n"||d.k==="min"?+d.val:d.val;drawSetup()},
suGo(){const L=shuffle(pool()).slice(0,su.n),s=su;if(!L.length)return;closeSheet();if(s.kind==="free")startLearn(L.map(c=>c.id),true,s.rev);else startQuiz(L,s.kind==="exam",s.min)},
flip(){sess.open=!sess.open;render()},
rate(d){const r=+d.r,s=sess,id=s.q.shift(),c=card(id),neu=!c.s;
  s.hist.push({id,s:c.s?{...c.s}:null,bad:new Set(s.bad),q:[id,...s.q],done:s.done,n:s.n,good:s.good,day:today(),neu:neu&&!s.free,ok:r>0});
  if(!s.free){c.s=plan(c,r);if(neu)logT().neu++}
  s.n++;if(r>0){s.good++;s.done++}else{s.bad.add(id);s.q.splice(Math.min(4,s.q.length),0,id)}
  if(s.all)S.run=s.q.slice();
  s.open=false;count(r>0);render();scrollTo(0,0)},
undo(){const s=sess,h=s.hist.pop();if(!h)return;const c=card(h.id),l=S.log[h.day];if(!s.free){if(h.s)c.s=h.s;else delete c.s}l.n--;if(h.ok)l.ok--;if(h.neu)l.neu--;Object.assign(s,{q:h.q.filter(card),bad:h.bad,done:h.done,n:h.n,good:h.good,open:true});if(s.all)S.run=s.q.slice();save();render()},
badAgain(){startLearn(shuffle([...sess.bad].filter(card)),true,sess.rev)},
badQuiz(){const L=sess.qs.filter(q=>q.pick!==q.ok).map(q=>q.c.id).filter(card);NAV.pop();if(L.length)startLearn(shuffle(L),true,false);else render()},
pick(d){const q=sess.qs[sess.i];if(!sess.exam&&q.pick!=null)return;q.pick=+d.j;if(!sess.exam)count(q.pick===q.ok);render()},
qPrev(){if(sess.i){sess.i--;render()}},
qNext(){if(sess.i<sess.qs.length-1){sess.i++;render();scrollTo(0,0)}else{const o=sess.exam?sess.qs.filter(q=>q.pick==null).length:0;if(o)ask("Prüfung abgeben?",(o===1?"Eine Frage ist":o+" Fragen sind")+" noch nicht beantwortet.","Abgeben",endQuiz);else endQuiz()}},
quizQuit(){if(sess.exam&&!sess.end)ask("Prüfung abbrechen?","Deine Antworten werden nicht ausgewertet.","Abbrechen und verlassen",()=>{sess.end=true;back()});else back()},
calcList:()=>go("calcList"),calcGo(d){go("calc",{k:d.k,q:newCalc(d.k)})},
calcCheck(){const t=val("#ca"),x=numDe(t);if(isNaN(x)){toast("Bitte eine Zahl eingeben.");return}calcDone(Math.abs(x-view().q.a)<.0051,t)},
calcShow(){calcDone(false,val("#ca"))},
calcNext(){const n=view();NAV[NAV.length-1]={v:"calc",k:n.k,q:newCalc(n.k)};render();scrollTo(0,0)},
scalePick(d){view().p[+d.i2]=+d.j;render()},
eventEdit(d){const e=S.events.find(x=>x.id===d.id)||{title:"",date:""};ed={id:d.id};sheet(sh(d.id?"Termin bearbeiten":"Neuer Termin")+`<label for="vt">Was steht an?</label><input id="vt" value="${esc(e.title)}" placeholder="z. B. Klausur Anatomie" maxlength="200"><label for="vd">Datum</label><input id="vd" type="date" value="${e.date}"><p id="eerr" role="alert" style="color:var(--bad);margin-top:.8rem"></p><div class="btns">${d.id?'<button class="btn d" data-a="eventDel">Löschen</button>':""}<button class="btn p" data-a="eventSave">Speichern</button></div>`)},
eventSave(){const t=val("#vt"),d=val("#vd");if(!t||!okDate(d)){$("#eerr").textContent="Bitte Titel und Datum eingeben.";return}const e=S.events.find(x=>x.id===ed.id);if(e)Object.assign(e,{title:t,date:d});else S.events.push({id:uid(),title:t,date:d});save(true);closeSheet();render()},
eventDel(){delWith("events",ed.id,"Termin")},
hourEdit(d){const e=S.hours.find(x=>x.id===d.id)||{area:(S.hours[S.hours.length-1]||{area:"theorie"}).area,date:iso(today()),h:"",note:""};ed={id:d.id};sheet(sh(d.id?"Stunden bearbeiten":"Stunden eintragen")+`<label for="ha">Bereich</label><select id="ha">${BEREICHE.map(b=>`<option value="${b[0]}" ${b[0]===e.area?"selected":""}>${esc(b[1])}</option>`).join("")}</select><label for="hd">Datum</label><input id="hd" type="date" value="${e.date}"><label for="hh">Stunden</label><input id="hh" inputmode="decimal" value="${e.h===""?"":LANG==="en"?e.h:String(e.h).replace(".",",")}" placeholder="z. B. 7,7"><p class="dim sm" style="margin-top:.4rem">Du kannst auch einen ganzen Block auf einmal eintragen.</p><label for="hn">Notiz (freiwillig)</label><input id="hn" value="${esc(e.note)}" maxlength="500"><p id="eerr" role="alert" style="color:var(--bad);margin-top:.8rem"></p><div class="btns">${d.id?'<button class="btn d" data-a="hourDel">Löschen</button>':""}<button class="btn p" data-a="hourSave">Speichern</button></div>`)},
hourSave(){const h=numDe(val("#hh")),d=val("#hd");if(!(h>0&&h<=2500)||!okDate(d)){$("#eerr").textContent="Bitte Datum und Stunden eingeben.";return}const o={area:$("#ha").value,date:d,h:Math.round(h*100)/100,note:val("#hn")},e=S.hours.find(x=>x.id===ed.id);if(e)Object.assign(e,o);else S.hours.push({id:uid(),...o});save(true);closeSheet();render()},
hourDel(){delWith("hours",ed.id,"Eintrag")},
noteEdit(d){const n=S.notes.find(x=>x.id===d.id)||{title:"",text:""};ed={id:d.id};sheet(sh(d.id?"Notiz":"Neue Notiz")+`<label for="nt">Titel</label><input id="nt" value="${esc(n.title)}" maxlength="200"><label for="nx">Text</label><textarea id="nx" style="min-height:40vh">${esc(n.text)}</textarea><div class="btns">${d.id?'<button class="btn d" data-a="noteDel">Löschen</button>':""}<button class="btn p" data-a="noteSave">Speichern</button></div>`)},
noteSave(){const t=val("#nt"),x=val("#nx");if(!t&&!x){closeSheet();return}const n=S.notes.find(y=>y.id===ed.id),o={title:t,text:x,t:Date.now()};if(n)Object.assign(n,o);else S.notes.push({id:uid(),...o});save(true);closeSheet();render()},
noteDel(){delWith("notes",ed.id,"Notiz")},
video(d){const k=tr(d.k),u="https://www.youtube.com/results?search_query="+encodeURIComponent(k);
  if(NAT&&NAT.video)NAT.video(k);else if(!NAT)window.open(u,"_blank","noopener");else toast("Für Videos bitte einmal die neue JustCare-APK installieren.")},
lang(d){S.set.lang=d.k;save(true);applySet();render()},
design(d){S.set.design=d.k;save(true);applySet();render()},
set(d){S.set[d.k]=d.k==="size"?+d.val:d.val;save();applySet();render()},
rem(){S.set.remOn=!S.set.remOn;save();setRem();render()},
backup(){saveFile("JustCare_Sicherung_"+stamp()+".json",JSON.stringify({typ:"pflegelern-sicherung",daten:S,bilder:IMG}))},
restore(){chooseFile(".json,application/json",f=>readJson(f,d=>{if(d.typ==="pflegelern-karten"){importDeck(d);return}if(d.typ!=="pflegelern-sicherung"||!d.daten||!Array.isArray(d.daten.cards)){toast("Das ist keine JustCare-Sicherung.");return}
  const n=clean(d.daten);if(!(d.daten.set&&d.daten.set.lang))n.set.lang=LANG;ask("Sicherung einspielen?",`Sie enthält ${pl(n.cards.length,"Karte","Karten")} und ${pl(n.notes.length,"Notiz","Notizen")}. Alles, was jetzt in der App ist, wird ersetzt.`,"Ersetzen",()=>{S=n;S.ver=VERSION;addNew();IMG=cleanImg(d.bilder);sess=null;writeStore("bilder",IMG);save(true);applySet();setRem();tab("home");toast("Sicherung eingespielt")})}))},
update(){toast("Suche nach Updates …");NAT.checkUpdate()},
import(){ed={cat:view().v==="cat"?view().id:S.cats[0].id};sheet(sh("Karten einlesen")+`<p class="dim">Schreib pro Zeile eine Karte. Trenne Frage und Antwort mit einem Semikolon. Zwei Spalten aus Excel kannst du direkt einfügen.</p><label for="it">Karten</label><textarea id="it" style="min-height:26vh" placeholder="Dyspnoe; Atemnot\nHämaturie; Blut im Urin"></textarea><div class="lab">In welche Kategorie?</div><div class="chips w" id="ecats">${S.cats.map(k=>`<button class="chip ${k.id===ed.cat?"on":""}" data-a="impCat" data-id="${esc(k.id)}">${esc(k.name)}</button>`).join("")}</div><button class="btn p" style="margin-top:1rem" data-a="impGo">Einlesen</button><button class="btn" style="margin-top:.6rem" data-a="impFile">Kartendatei öffnen</button>`)},
impCat(d){ed.cat=d.id;document.querySelectorAll("#ecats .chip").forEach(b=>b.classList.toggle("on",b.dataset.id===d.id))},
impGo(){let bad=0;const L=[];val("#it").split(/\r?\n/).forEach(z=>{if(!z.trim())return;const i=z.includes("\t")?z.indexOf("\t"):z.indexOf(";"),q=z.slice(0,i).trim(),a=z.slice(i+1).trim();if(i<1||!q||!a)bad++;else L.push({id:uid(),cat:ed.cat,topic:"",q,a,n:"",w:[]})});if(!L.length){toast("Keine Zeile mit Frage; Antwort gefunden.");return}S.cards.push(...L);save(true);closeSheet();render();toast(pl(L.length,"Karte","Karten")+" eingelesen"+(bad?", "+pl(bad,"Zeile","Zeilen")+" übersprungen":""))},
impFile(){chooseFile(".json,application/json",f=>readJson(f,d=>d.typ==="pflegelern-karten"?importDeck(d):toast("Das ist keine Kartendatei. Sicherungen spielst du in den Einstellungen ein.")))},
delDemo(){ask("Mitgelieferte Karten löschen?","Alle mitgelieferten Karten und ihr Lernstand werden gelöscht, auch von dir bearbeitete. Deine eigenen Karten und alle Kategorien bleiben.","Löschen",()=>{S.cards.filter(c=>c.demo).forEach(c=>delete IMG[c.id]);S.cards=S.cards.filter(c=>!c.demo);writeStore("bilder",IMG);save(true);render()})},
addDemo(){const n=addNew(true);save(true);render();toast(pl(n,"Karte","Karten")+" ergänzt")},
reset(){ask("Wirklich alles löschen?","Karten, Notizen, Termine, Stunden und Lernfortschritt werden gelöscht. Das kann nicht rückgängig gemacht werden. Speichere vorher am besten eine Sicherung.","Alles löschen",()=>{S=fresh();S.set.lang=LANG;IMG={};sess=null;writeStore("bilder",IMG);save(true);applySet();setRem();tab("home")})}
};
function goBack(){if(!$("#ov").hidden){tryClose();return true}if(view().v==="quiz"&&sess&&sess.exam&&!sess.end){A.quizQuit();return true}return back()}
window.pflegelernBack=goBack;
document.addEventListener("click",e=>{if(e.target.id==="ov"){tryClose();return}const b=e.target.closest("[data-a]");if(!b||b.disabled)return;const k=b.dataset.a;if(k==="close"&&dirty&&!b.closest("#keep")){tryClose();return}if(A[k])A[k](b.dataset,b)});
document.addEventListener("input",e=>{const v=e.target.value;if(e.target.closest(".sheet"))dirty=true;
  switch(e.target.dataset.i){
  case"gsearch":{const s=v.trim(),L=s?S.cards.filter(c=>hit(c,s)):[];$("#catl").hidden=!!s;$("#gres").innerHTML=s?`<p class="dim sm" style="margin:.8rem 0 .5rem">${pl(L.length,"Treffer","Treffer")}</p>${L.length?`<div class="list">${L.slice(0,100).map(cardRow).join("")}</div>`:""}`:"";break}
  case"csearch":view().s=v.trim();$("#cl").innerHTML=cardList(view());break;
  case"ksearch":$("#kl").innerHTML=knowList(v.trim());break;
  case"bmi":{const k=numDe(val("#kg")),c=numDe(val("#cm")),ok=k>0&&k<500&&c>=50&&c<260,b=k/(c/100)**2;$("#bmi").innerHTML=ok?`<div class="msg" style="background:var(--soft)"><span class="big num">${de(b,1)}</span> <span class="b">kg/m²</span><p>${b<18.5?"Untergewicht":b<25?"Normalgewicht":b<30?"Übergewicht":"Adipositas"} nach WHO-Einteilung für Erwachsene</p><p class="dim sm">Bei älteren Menschen gelten oft andere Richtwerte. Muskeln und Ödeme verfälschen den Wert.</p></div>`:""}
  }});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.c==="num"){const k=t.dataset.k,n=Math.round(+t.value);S.set[k]=Math.min(500,Math.max(k==="goal"?1:0,t.value===""||!Number.isFinite(n)?SET0[k]:n));t.value=S.set[k];save()}else if(t.dataset.c==="time"&&/^\d\d:\d\d$/.test(t.value)){S.set.remTime=t.value;save();if(S.set.remOn)setRem()}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="ca"){e.preventDefault();A.calcCheck()}else if(e.key==="Escape")goBack()});
load();applySet();render();
if(S.ver!==VERSION||S.packN<START_CARDS.length){const n=addNew();S.ver=VERSION;save(true);render();toast("JustCare "+VERSION+(n?": "+pl(n,"neue Frage ist","neue Fragen sind")+" dabei":" ist da"))}
if(NAT&&NAT.ready)NAT.ready();
