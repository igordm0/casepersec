// Ranking online i feed – Firebase (anonimowe logowanie + Firestore)
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {getAuth,signInAnonymously,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {getFirestore,doc,setDoc,addDoc,collection,query,orderBy,limit,onSnapshot,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';
const G=window.G;
const app=initializeApp({apiKey:"AIzaSyAcpEjzgHYEjebDj_KB5O8Pdkry1LFZRsQ",authDomain:"casepersec.firebaseapp.com",projectId:"casepersec",storageBucket:"casepersec.firebasestorage.app",messagingSenderId:"929532223559",appId:"1:929532223559:web:b2510dd91534c40f091162"});
const auth=getAuth(app),db=getFirestore(app);
let started=false;
onAuthStateChanged(auth,u=>{
  if(!u){signInAnonymously(auth).catch(G.netErr);return}
  G.uid=u.uid;if(started)return;started=true;
  onSnapshot(query(collection(db,'players'),orderBy('worth','desc'),limit(30)),s=>G.setRank(s.docs.map(d=>({id:d.id,...d.data()}))),G.netErr);
  onSnapshot(query(collection(db,'feed'),orderBy('t','desc'),limit(20)),s=>G.setFeed(s.docs.map(d=>d.data())),G.netErr);
  let last='';
  const push=force=>{const S=G.S();if(!S.nick)return;const w=Math.round(G.worth()*100)/100,k=S.nick+'|'+w+'|'+S.opened+'|'+S.lvl;if(k===last&&!force)return;last=k;
    setDoc(doc(db,'players',G.uid),{nick:S.nick,worth:w,opened:S.opened|0,lvl:S.lvl|0,best:S.best?S.best.v:0,bestName:S.best?String(S.best.name).slice(0,80):'',updated:serverTimestamp()}).catch(G.netErr)};
  G.net={push,drop:e=>addDoc(collection(db,'feed'),{uid:G.uid,nick:String(e.nick).slice(0,16),name:String(e.name).slice(0,60),r:e.r|0,v:Math.round(e.v*100)/100,t:serverTimestamp()}).catch(G.netErr)};
  push(true);setInterval(push,15000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')push()});
});
