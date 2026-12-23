// Ranking online, feed i wspólne konto – Firebase (Auth + Firestore)
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {getAuth,signInAnonymously,onAuthStateChanged,EmailAuthProvider,linkWithCredential,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {getFirestore,doc,setDoc,getDoc,addDoc,updateDoc,deleteDoc,increment,collection,query,orderBy,limit,onSnapshot,serverTimestamp,runTransaction} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';
const G=window.G;
const app=initializeApp({apiKey:"AIzaSyCrezC89iANZtEqAmB7LLGJpEHpl9Y8pwE",authDomain:"casepersec2.firebaseapp.com",projectId:"casepersec2",storageBucket:"casepersec2.firebasestorage.app",messagingSenderId:"557273622962",appId:"1:557273622962:web:d67fc7648bfb95aae85cab"});
const auth=getAuth(app),db=getFirestore(app);
const mail=l=>`${l.toLowerCase()}@casepersec.app`;
let DEV='';try{DEV=localStorage.getItem('casepersec-dev')||'';if(!DEV){DEV=Math.random().toString(36).slice(2,10);localStorage.setItem('casepersec-dev',DEV)}}catch(e){DEV=Math.random().toString(36).slice(2,10)}

/* ---- zapis w chmurze ---- */
let user=null,baseRev=0,unsubSave=null,pendingLogin=false;
const linked=()=>user&&!user.isAnonymous;
function upload(force){
  if(!linked()||G.away)return Promise.resolve();const S=G.SS();
  if(!force&&!(S.rev>baseRev))return Promise.resolve();
  const rev=S.rev||Date.now();baseRev=rev;
  return setDoc(doc(db,'saves2',user.uid),{data:JSON.stringify(S),rev,dev:DEV,updated:serverTimestamp()}).then(()=>G.syncInfo()).catch(G.netErr);
}
function watchSave(){
  unsubSave&&unsubSave();if(!linked())return;
  let first=true;
  unsubSave=onSnapshot(doc(db,'saves2',user.uid),s=>{
    const wasFirst=first;first=false;
    if(!s.exists()||pendingLogin)return;const d=s.data();
    if(d.dev===DEV){if(wasFirst&&G.SS().rev>d.rev)upload(true);G.syncInfo();return}
    if(wasFirst){if(d.rev>baseRev){try{G.applyCloud(JSON.parse(d.data));baseRev=d.rev;G.syncInfo('☁️ Wczytano postęp z konta')}catch(e){console.warn(e)}}upload(true);return}
    // inne urządzenie przejęło grę: wczytaj jego stan i uśpij to urządzenie
    try{G.applyCloud(JSON.parse(d.data));baseRev=d.rev}catch(e){console.warn(e)}G.setAway&&G.setAway(true);
  },G.netErr);
}
setInterval(()=>{if(document.visibilityState==='visible'&&G.active())upload()},20000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&G.active())upload()});

addEventListener('pagehide',()=>{upload()});
G.claim=()=>upload(true);
G.acct={
  register:(l,p)=>linkWithCredential(auth.currentUser,EmailAuthProvider.credential(mail(l),p)).then(c=>{user=c.user;G.login=l;baseRev=0;return upload(true)}).then(()=>{watchSave();push(true)}),
  login:(l,p)=>{pendingLogin=true;return signInWithEmailAndPassword(auth,mail(l),p).then(async c=>{
      user=c.user;G.uid=user.uid;G.login=l;
      const s=await getDoc(doc(db,'saves2',user.uid));
      if(s.exists()){const d=s.data();G.applyCloud(JSON.parse(d.data));baseRev=d.rev}else{baseRev=0;await upload(true)}
      pendingLogin=false;watchSave();push(true);G.syncInfo()}).finally(()=>{pendingLogin=false})},
  logout:()=>signOut(auth).then(()=>G.wipe())
};

/* ---- ranking i feed ---- */
let started=false,last='';
let lastPush=0;
function push(force){const S=G.S();if(!S.nick||!G.uid||G.away)return;const w=Math.round(G.worth()*100)/100,st=G.stats(),k=G.uid+'|'+S.nick+'|'+w+'|'+S.opened+'|'+S.lvl+'|'+JSON.stringify(Object.assign({},st,{play:0,pt:0}))+'|'+JSON.stringify(G.pub?G.pub():{});if(k===last&&!force)return;if(!force&&Date.now()-lastPush<110000)return;last=k;lastPush=Date.now();
  setDoc(doc(db,'players2',G.uid),{nick:S.nick,worth:w,opened:S.opened|0,lvl:S.lvl|0,best:S.best?S.best.v:0,bestName:S.best?String(S.best.name).slice(0,80):'',st,...(G.pub?G.pub():{}),updated:serverTimestamp()}).catch(G.netErr)}
onAuthStateChanged(auth,u=>{
  let arid=null;try{arid=localStorage.getItem('casepersec-arid')}catch(e){}
  if(arid!==G.RID){try{localStorage.setItem('casepersec-arid',G.RID)}catch(e){}if(u&&!u.isAnonymous){signOut(auth).catch(()=>{});return}}
  if(!u){signInAnonymously(auth).catch(G.netErr);return}
  user=u;G.uid=u.uid;G.login=u.isAnonymous?null:(u.email||'').split('@')[0];
  if(linked()&&!pendingLogin){baseRev=G.loadRev||0;watchSave()}
  if(G.login)G.syncInfo();
  G.authReady&&G.authReady();
  if(started)return;started=true;
  onSnapshot(query(collection(db,'players2'),orderBy('worth','desc'),limit(20)),s=>G.setRank(s.docs.map(d=>({id:d.id,...d.data()}))),G.netErr);
  onSnapshot(query(collection(db,'feed2'),orderBy('t','desc'),limit(15)),s=>G.setFeed(s.docs.map(d=>({id:d.id,...d.data()}))),G.netErr);
  onSnapshot(query(collection(db,'cases2'),orderBy('t','desc'),limit(40)),s=>G.setCustom&&G.setCustom(s.docs.map(d=>({id:d.id,...d.data()}))),G.netErr);
  onSnapshot(query(collection(db,'chat2'),orderBy('t','desc'),limit(25)),s=>G.setChat&&G.setChat(s.docs.map(d=>d.data())),G.netErr);
  onSnapshot(collection(db,'jack2'),s=>{const m={};s.docs.forEach(d=>m[d.id]=d.data());G.setJack&&G.setJack(m)},G.netErr);
  onSnapshot(doc(db,'rou2','cur'),s=>G.setRou&&G.setRou(s.exists()?s.data():null),G.netErr);
  onSnapshot(query(collection(db,'flips2'),orderBy('t','desc'),limit(20)),s=>G.setFlips&&G.setFlips(s.docs.map(d=>({id:d.id,...d.data()}))),G.netErr);
  onSnapshot(query(collection(db,'battles2'),orderBy('t','desc'),limit(15)),s=>G.setBattles&&G.setBattles(s.docs.map(d=>({id:d.id,...d.data()}))),G.netErr);
  G.net={push,
    // transakcja: fn(obecne dane|null) -> nowe dane | undefined (przerwij)
    tx:(col,id,fn)=>runTransaction(db,async tr=>{const ref=doc(db,col+'2',id),s=await tr.get(ref),nx=fn(s.exists()?s.data():null);if(nx===undefined)throw new Error('abort');tr.set(ref,nx);return nx}),
    add:(col,data)=>addDoc(collection(db,col+'2'),{...data,t:serverTimestamp()}).then(r=>r.id),
    createCase:(name,items)=>addDoc(collection(db,'cases2'),{uid:G.uid,nick:String(G.S().nick||'?').slice(0,16),name:String(name).slice(0,30),items,opens:0,t:serverTimestamp()}),
    openCustom:(id,k)=>updateDoc(doc(db,'cases2',id),{opens:increment(Math.max(1,Math.min(5,k|0)))}).catch(()=>{}),
    delCase:id=>deleteDoc(doc(db,'cases2',id)),
    react:(id,k)=>updateDoc(doc(db,'feed2',id),{['re.'+k]:increment(1)}),
    chat:txt=>addDoc(collection(db,'chat2'),{uid:G.uid,nick:String(G.S().nick||'?').slice(0,16),txt:String(txt).slice(0,200),t:serverTimestamp()}),
    drop:e=>addDoc(collection(db,'feed2'),{uid:G.uid,nick:String(e.nick).slice(0,16),name:String(e.name).slice(0,60),r:e.r|0,v:Math.round(e.v*100)/100,t:serverTimestamp()}).catch(G.netErr)};
  push(true);setInterval(()=>push(),30000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')push()});
});
