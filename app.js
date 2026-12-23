// CASEperSEC – logika gry
{
const VERSION='v0.38.0';
// czas serwera (z nagłówka Date) – wspólne rundy liczą się tak samo na każdym urządzeniu, nawet przy złym zegarze
let SKEW=0;const NOW=()=>Date.now()+SKEW;
// zmiana RESET_ID = pełny reset postępu wszystkich graczy (zostaje tylko nick i konto)
const RESET_ID='r3-2026-12-11';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fm=n=>'$'+(+n||0).toLocaleString('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2});
const r2=x=>Math.round(x*100)/100;
/* podpis zapisu – wykrywa ręczną edycję zapisu, kodu i danych z chmury */
const _K=[99,112,115,45,52,55,120,113,33,107].map(c=>String.fromCharCode(c)).join('')+'|v1';
const fnv=t=>{let a=2166136261,b=0x9747b28c;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a^=c;a=Math.imul(a,16777619);b^=c+i;b=Math.imul(b,0x5bd1e995);b^=b>>>13}return (a>>>0).toString(36)+(b>>>0).toString(36)};
const sigOf=o=>{const c=Object.assign({},o);delete c.last;delete c.rev;delete c.sig;return fnv(_K+JSON.stringify(c))};
const SIG_REQ=Date.parse('2026-12-11T12:00:00+01:00');let loadCheat=null;
const nf=n=>(+n||0).toLocaleString('pl-PL',{maximumFractionDigits:0});
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const RC=['#4b69ff','#8847ff','#d32ce6','#eb4b4b','#e4ae39','#b0c3d9','#5e98d9'];
const RK=r=>[2,3,4,5,6,0,1][r]??0;
const RN=['Mil-Spec','Restricted','Classified','Covert','★ Rzadki specjalny','Consumer','Industrial'];
const ODDS=[79.92,15.98,3.2,0.64,0.26];
const WORD=['FN','MW','FT','WW','BS'],WLO=[0,.07,.15,.38,.45],WHI=[.07,.15,.38,.45,1];
const WFULL={FN:'Factory New',MW:'Minimal Wear',FT:'Field-Tested',WW:'Well-Worn',BS:'Battle-Scarred',V:'Vanilla'};
const DEF=[.05,.3,1.5,6,120,.02,.03];
const BM=[null,[1,2,2.5,3,3],[1,3,4,5,6]];
const BMUL=[1,1.25,1.6,2],SUR=[0,.25,.6,1],BMUL2=[1,1.5,2.5,4],TOK_MAX=1000;
const boostKind=()=>{const cs=(typeof cur!=='undefined'&&cur!=null&&D)?D.cases[cur]:null,k=cs?(cs.kind||'case'):(typeof ckind!=='undefined'?ckind:'case');return k==='custom'?'none':k==='case'?'c':'o'};
const boostLvl=()=>{const k=AUT?'none':boostKind();return k==='none'?0:k==='c'?(S.bl|0):(S.bl2|0)};
function odds(){const b=boostLvl();if(!b)return ODDS;const w=ODDS.map((o,t)=>o*(t>=2?BMUL[b]:1)),sum=w.reduce((a,c)=>a+c,0);return w.map(x=>Math.round(x/sum*10000)/100)}
const KEY='casepersec-v2';let G0reset=false;
if(G0hardChk()){}
function G0hardChk(){try{if(localStorage.getItem('casepersec-arid')!==RESET_ID){localStorage.removeItem('casepersec-logged');return true}}catch(e){}return false}
const BASE={nick:'',money:5,cl:0,al:0,cr:0,inv:[],opened:0,clicks:0,best:null,uid:1,xp:0,lvl:1,ach:{},daily:{last:'',streak:0},last:0,st:{oCus:0,contracts:0,upgrades:0,bets:0,upW:0,upL:0,spent:0,knives:0,cov:0,dry:0,maxDry:0,dryC:0,maxDryC:0,crits:0,clkM:0,play:0,sold:0,casIn:0,casOut:0,crBest:0,bjH:0,bjW:0,bj21:0,jackW:0,rouG:0,oCase:0,oSt:0,oSv:0,oCol:0,stD:0,conK:0,misD:0,maxStreak:0},boost:{until:0,lvl:0},mis:null,got:{},cdone:{},jroom:0,unl:{},tok:0,bp:null,bl:0,mo:1,rid:RESET_ID};
let D=null,COLL={},CANDS=[];
let S=JSON.parse(JSON.stringify(BASE));
const BAK='casepersec-bak';
const loadRaw=()=>{for(const k of [KEY,BAK]){try{const raw=localStorage.getItem(k);if(raw){const o=JSON.parse(raw);if(o&&typeof o.money==='number')return o}}catch(e){}}return null};
try{let o=loadRaw();if(o){let mk=null;try{mk=localStorage.getItem('casepersec-sg')}catch(e){}if(o.sig?o.sig!==sigOf(o):(mk&&o.rid===RESET_ID)){loadCheat='ręcznie edytowany zapis gry';let b=null;try{b=JSON.parse(localStorage.getItem(BAK)||'null')}catch(e){}o=(b&&b.sig&&b.sig===sigOf(b)&&b.rid===RESET_ID)?b:{nick:o.nick||'',rid:RESET_ID,money:5,cheat:o.cheat|0,cheatL:o.cheatL||''};o.rev=Date.now()}}if(o&&o.rid!==RESET_ID){o={nick:'',rid:RESET_ID,rev:Date.now(),money:5};try{localStorage.removeItem(BAK)}catch(e){}G0reset=true}if(o){S=Object.assign(S,o);S.st=Object.assign({},BASE.st,o.st);S.daily=Object.assign({},BASE.daily,o.daily);S.ach=o.ach||{};S.boost=Object.assign({until:0,lvl:0},o.boost)}}catch(e){}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
let lastBak=0,lastSave=0,prevCore='',wiping=false;
const core=()=>{const o=Object.assign({},S);delete o.last;delete o.rev;delete o.sig;return JSON.stringify(o)};
prevCore=core();setTimeout(()=>{_M=S.money},0);
const save=()=>{if(wiping)return;S.last=Date.now();const c=core();if(c!==prevCore){S.rev=Date.now();prevCore=c}chkM();S.sig=sigOf(S);try{const j=JSON.stringify(S);localStorage.setItem('casepersec-sg','1');localStorage.setItem(KEY,j);lastSave=Date.now();if(Date.now()-lastBak>60000){localStorage.setItem(BAK,j);lastBak=Date.now()}}catch(e){}};
let _M=null;const syncM=()=>{_M=S.money};
function chkM(){if(_M!=null&&Math.abs(S.money-_M)>.005){const d=S.money;S.money=_M;flag(`ręczna zmiana kasy (${fm(d)})`)}}
const addMoney=v=>{chkM();S.money=r2(S.money+v);_M=S.money};
const pay=v=>{chkM();v=r2(v);if(v<=0||S.money<v)return false;S.money=r2(S.money-v);_M=S.money;return true};
const dstr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

/* ===== ekonomia ===== */
const mult=()=>1+0.02*(S.lvl-1);
const cMult=()=>1+0.06*(S.lvl-1);
const perClick=()=>r2((0.05+S.cl*0.05)*cMult()*(1+.08*sk('k1'))*presM()*evC()*fClk());
const sk=id=>(S&&S.sk&&S.sk[id])|0;
const pk=id=>(S&&S.pk&&S.pk[id])|0;
const presM=()=>(1+.03*sk('x4'))*(1+.15*pk('p1'));
/* ===== update 0.30: event, bonusy, wspólny boss (rdzeń) ===== */
const EV_A=Date.parse('2026-12-21T00:00:00+01:00'),EV_Z=Date.parse('2027-01-07T00:00:00+01:00');
const evOn=()=>false;// świąteczny event zakończony 23.12.2026; nagrody liczą się w kasie
const evS=()=>S.ev||(S.ev={sf:0,acc:0,cal:{},shop:{},ic:{},on:0,fs:3,ft:Date.now(),fxp:0,rush:0,coin:0,hunt:{},boss:null,pb:null});
const evDay=(t=NOW())=>{const d=new Date(t);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const HOLI=[1224,1225,1226,1231,101,106];
// Happy Hour: codziennie 19–21, w weekendy i święta 18–22
function hhInfo(){const n=new Date(NOW()),big=[0,6].includes(n.getDay())||HOLI.includes((n.getMonth()+1)*100+n.getDate()),a=big?18:19,b=big?22:21,h=n.getHours();
  const at=x=>new Date(n.getFullYear(),n.getMonth(),n.getDate(),x).getTime();return {on:h>=a&&h<b,a,b,left:h<a?at(a)-n:h<b?at(b)-n:0,done:h>=b}}
const evMs=p=>p&&p.updated?(p.updated.toMillis?p.updated.toMillis():+p.updated||0):0;
const evMates=()=>window.G&&G.rank?G.rank.filter(p=>p.id!==G.uid&&Date.now()-evMs(p)<240000):[];
const evOnl=()=>Math.min(5,evMates().length);
const evLag=()=>{if(!window.G||!G.rank)return false;const m=Math.max(0,...G.rank.filter(p=>p.id!==G.uid).map(p=>+p.lvl||0));return m>=15&&S.lvl<m*.4};
const evXP=()=>1+(hhInfo().on?1:0)+((S.ev&&S.ev.fxp>Date.now())?1:0)+(evLag()?.5:0)+.1*evOnl();
const evC=()=>(1+(hhInfo().on?1:0)+((S.ev&&S.ev.rush>Date.now())?2:0)+.1*evOnl())*(1+.05*((S.ev&&S.ev.coin)|0));
// baza nagród rosnąca z etapem gry (tyle, ile daje jedna misja)
const evM=()=>(4+S.lvl*1.1)*(1+myR()*.04)*(1+.5*(S.pres|0));
function sfAdd(n,quiet){if(!evOn()||!(n>0))return 0;const e=evS();e.acc=+((e.acc||0)+n).toFixed(3);const k=Math.floor(e.acc);if(k>0){e.acc=+(e.acc-k).toFixed(3);e.sf+=k;if(!quiet&&k>=5)toast(`❄️ +${k} śnieżynek`,1500);evTop()}return k}
const BDMG={click:1,open:6,con:20,upg:4,rou:3,jack:35,cwin:4,crash2:6,pink:15};
const perSec=()=>r2(S.al*0.08*mult()*(1+.08*sk('k4'))*presM()*evC()+fDiv());
const critCh=()=>Math.min(.35,S.cr*.025+.01*sk('k2')),CRITX0=5;let CRITX=5;const critX=()=>CRITX0+.4*sk('k3');
const upD=()=>1-.04*sk('i3');const c1=()=>r2(2*1.55**S.cl*upD()),c2=()=>r2(4*1.6**S.al*upD()),c3=()=>S.cr>=10?Infinity:r2(12*2.5**S.cr*upD());

/* ===== skiny ===== */
const vanilla=n=>n.startsWith('★')&&!n.includes(' | ');
const isNW=n=>vanilla(n)||!!(D&&D.skins[n]&&D.skins[n].nw);
const isSt=n=>!!(D&&D.skins[n]&&D.skins[n].k==='st');
const keyOf=cs=>{const k=cs.key??D.key;return k?r2(k*(1-.05*sk('c3'))):k};
// skrzynki: stała dopłata; pamiątki/kolekcje/kapsuły: dopłata = wzrost średniej wartości dropu ×1,1 (zawsze trochę na minus)
const oneCost=cs=>{const b=boostLvl(),base=(cs.price+keyOf(cs))*(isDay(cs)?.7:1);if(!b)return r2(base);const dsc=1-.07*sk('h2');if(kindOf(cs)==='case')return r2(base*(1+SUR[b]*dsc));const e0=evOf(cs,0),e1=evOf(cs,b);return r2(base*(1+(e0>0?(e1/e0-1)*1.1*dsc:0)))};
const wearOf=f=>WORD[Math.min(4,WHI.findIndex(h=>f<h)<0?4:WHI.findIndex(h=>f<h))];
function floatIn(n,w){const sk=D.skins[n];if(w==='V')return null;const i=WORD.indexOf(w);let lo=Math.max(WLO[i],sk.min),hi=Math.min(WHI[i],sk.max);if(lo>=hi){lo=sk.min;hi=sk.max}return lo+Math.random()*(hi-lo)}
/* ===== naklejki na broni ===== */
const isWpn=n=>!!(D&&D.skins[n])&&!n.startsWith('★')&&!isSt(n)&&/ \| /.test(n)&&!/^(Patch|Graffiti|Sealed Graffiti|Music Kit|Charm)/.test(n);
let STKP=null;const stkPool=()=>STKP||(STKP=Object.keys(D.skins).filter(n=>isSt(n)).sort((a,b)=>priceOf({n:a,w:'V',r:D.skins[a].r})-priceOf({n:b,w:'V',r:D.skins[b].r})));
const rndStk=k=>{const P=stkPool();if(!P.length)return undefined;const o=[];for(let i=0;i<k;i++)o.push(P[Math.min(P.length-1,Math.floor(Math.pow(Math.random(),2.6)*P.length))]);return o};
const stkP=n=>priceOf({n,w:'V',r:(D.skins[n]||{}).r|0});
const stkK=p=>p<1?.03:p<10?.06:p<100?.1:p<1000?.15:.22;
const stkBonus=it=>(it.stk||[]).reduce((a,n)=>a+stkP(n)*stkK(stkP(n)),0);
const stkRow=it=>it.stk&&it.stk.length?`<span class="stkr">${it.stk.map(n=>`<img src="${esc(imgOf(n))}" alt="" title="${esc(n)}" ${IMGERR}>`).join('')}</span>`:'';
/* ===== warianty: fazy Dopplera i % niebieskiego w Case Hardened ===== */
const DOPP=[['Phase 1',24.5,1.05,'#c08aa8'],['Phase 2',24.5,1.35,'#e07ab0'],['Phase 3',24.5,1,'#7ab0a0'],['Phase 4',24.5,1.25,'#6aa0e0'],['Ruby',.8,5,'#e0115f'],['Sapphire',.8,6,'#2f6bff'],['Black Pearl',.4,3.5,'#8a5cc8']];
const GAMP=[['Phase 1',24.8,1.05,'#5fbf7a'],['Phase 2',24.8,1.35,'#3fd38a'],['Phase 3',24.8,1,'#5fa0a0'],['Phase 4',24.8,1.25,'#3fa0d0'],['Emerald',.8,6,'#00e676']];
const DOPN=1.24125,GAMN=1.2012,CHN=1.135;
const isGam=n=>/\| Gamma Doppler/.test(n),isDop=n=>/\| Doppler/.test(n)&&!isGam(n),isCH=n=>/\| Case Hardened/.test(n);
const phT=n=>isGam(n)?GAMP:isDop(n)?DOPP:null,phRow=it=>{const T=it&&it.ph&&phT(it.n);return T?T.find(x=>x[0]===it.ph):null};
const chM=bp=>(bp<=50?.85+.6*(bp/50)**2:Math.min(200,1.45*Math.exp((bp-50)/9)))/CHN;
const varM=it=>{if(it.ph){const R=phRow(it);if(R)return R[2]/(isGam(it.n)?GAMN:DOPN)}if(it.bp!=null&&isCH(it.n))return chM(it.bp);return 1};
function rollVar(it){if(!D||!it||!it.n)return it;const T=phT(it.n),lk=1+.5*pk('p3');if(T&&!it.ph){const W=T.map(c=>c[1]<2?c[1]*lk:c[1]);let x=Math.random()*W.reduce((a,c)=>a+c,0);for(let k=0;k<T.length;k++){x-=W[k];if(x<=0){it.ph=T[k][0];break}}if(!it.ph)it.ph=T[0][0]}
  if(isCH(it.n)&&it.bp==null)it.bp=Math.min(95,Math.round(-Math.log(1-Math.random())*12*(1+.2*pk('p3'))));
  if(it.src&&['jack','bt','cf'].includes(it.src.k)&&isWpn(it.n)&&!it.stk&&Math.random()<.22)it.stk=rndStk(1+Math.floor(Math.random()*4));return it}
const varTxt=it=>it.ph?it.ph:it.bp!=null&&isCH(it.n)?it.bp+'% niebieskiego':'';
const varChip=it=>{if(it.ph){const R=phRow(it);return R?`<span class="vch${R[1]<2?' rare':''}" style="--vc:${R[3]}">${esc(it.ph)}</span>`:''}if(it.bp!=null&&isCH(it.n))return `<span class="vch${it.bp>=50?' rare':''}" style="--vc:${it.bp>=80?'#2f9bff':it.bp>=50?'#4ea8ff':'#6b7a90'}">🔵 ${it.bp}%</span>`;return ''};
const reItem=i=>{const it=mkItem(i.n,i.f,i.st,i.sv);if(i.stk)it.stk=i.stk.slice(0,4);if(i.ph)it.ph=i.ph;if(i.bp!=null)it.bp=i.bp;if(i.src)it.src=i.src;return it};
function priceOf(it){
  if(it.stk&&it.stk.length&&D){const b={...it};delete b.stk;return r2(priceOf(b)+stkBonus(it))}
  const sk=D&&D.skins[it.n];if(!sk)return it.v0||DEF[it.r]||.05;if(it.ph||it.bp!=null){const vm=varM(it);if(vm!==1){const b={...it};delete b.ph;delete b.bp;return r2(priceOf(b)*vm)}}
  const i=WORD.indexOf(it.w);
  const pick=t=>{if(!t)return null;if(t[it.w]!=null)return t[it.w];let b=null,bd=9;for(const k in t){const d=Math.abs((k==='V'?i:WORD.indexOf(k))-i);if(d<bd){bd=d;b=t[k]}}return b};
  if(it.sv&&sk.v){const sv=pick(sk.v);if(sv!=null)return sv}
  let v=it.st?pick(sk.s):null;if(v==null){v=pick(sk.p);if(v!=null&&it.st)v*=1.6}
  return v??DEF[sk.r];
}
function mkItem(n,f,st,sv){const sk=D.skins[n];let w='V';if(!isNW(n)){if(f==null)f=sk.min+Math.random()*(sk.max-sk.min);w=wearOf(f)}else f=null;const it={n,w,f,st:!!st&&!!sk.st&&!sv,r:sk.r};if(sv&&sk.v)it.sv=true;return it}
const kindOf=cs=>cs.kind||'case';
// wartość oczekiwana zawartości (bez podkręcenia) – na tej podstawie wyceniamy pamiątki i kolekcje
function expPrice(n,sv){const sk=D.skins[n];if(isNW(n))return priceOf({n,w:'V',sv,r:sk.r});const lo=sk.min,hi=Math.max(sk.max,lo+1e-6);let e=0;
  for(let i=0;i<5;i++){const ov=Math.max(0,Math.min(hi,WHI[i])-Math.max(lo,WLO[i]))/(hi-lo);if(ov>0)e+=ov*priceOf({n,w:WORD[i],sv:sv&&!!sk.v,r:sk.r})}return e}
function evOf(cs,b=0){cs._ev=cs._ev||{};if(cs._ev[b]!=null)return cs._ev[b];const sv=kindOf(cs)==='souvenir',ts=[...new Set(cs.items.map(n=>D.skins[n].r))].sort((a,b)=>RK(a)-RK(b));
  const w=ts.map((t,k)=>Math.pow(.2,k)*(b&&k>=ts.length-2?BMUL2[b]:1)),sum=w.reduce((a,c)=>a+c,0);let ev=0;
  ts.forEach((t,k)=>{const its=cs.items.filter(n=>D.skins[n].r===t);ev+=w[k]/sum*its.reduce((a,n)=>a+expPrice(n,sv),0)/its.length});return cs._ev[b]=ev}
function oddsFor(cs){
  if(kindOf(cs)==='case'){const od=odds().slice();if(!cs.rare.length)od[4]=0;return od.map((p,t)=>({t,p})).filter(x=>x.p>0)}
  const ts=[...new Set(cs.items.map(n=>D.skins[n].r))].sort((a,b)=>RK(a)-RK(b)),b=boostLvl();
  const w=ts.map((t,k)=>Math.pow(.2,k)*(b&&k>=ts.length-2?BMUL2[b]:1)),sum=w.reduce((a,c)=>a+c,0);
  return ts.map((t,k)=>({t,p:Math.round(w[k]/sum*10000)/100}));
}
function roll(cs){
  if(cs.kind==='custom'){let x=Math.random()*100,c=cs.ci[cs.ci.length-1];for(const e of cs.ci){x-=e.p;if(x<0){c=e;break}}const it=mkItem(c.n,floatIn(c.n,c.w),c.st);it.src={k:'case',p:c.p};return it}
  const od=oddsFor(cs);let x=Math.random()*od.reduce((a,c)=>a+c.p,0),t=od[od.length-1].t;for(const o of od){x-=o.p;if(x<0){t=o.t;break}}
  const pool=t===4?cs.rare:cs.items.filter(n=>D.skins[n].r===t),tp=(od.find(o=>o.t===t)||{p:0}).p/od.reduce((a,c)=>a+c.p,0)*100;
  const it=mkItem(rnd(pool.length?pool:cs.items),null,kindOf(cs)==='case'&&Math.random()<.1+.01*sk('c2'),kindOf(cs)==='souvenir');it.src={k:'case',p:tp/Math.max(1,pool.length||cs.items.length)};return it;
}
const fullName=it=>{const vt=varTxt(it)?' – '+varTxt(it):'';if(it.sv)return 'Souvenir '+it.n+vt+(it.w==='V'?'':` (${it.w})`);const n=it.st?(it.n.startsWith('★')?it.n.replace('★ ','★ StatTrak™ '):'StatTrak™ '+it.n):it.n;return n+vt+(it.w==='V'?'':` (${it.w})`)};
const IMG=u=>!u?'':/^https?:/.test(u)?u:((D&&D.cdn)||'https://community.akamai.steamstatic.com/economy/image/')+u;
const imgOf=n=>D&&D.skins[n]?IMG(D.skins[n].img):'';
const IMGERR=`onerror="this.style.visibility='hidden'"`;
function tile(it,attrs='',price=true,cls=''){
  const [wpn,skin]=it.n.split(' | ');
  return `<div class="it ${cls}" style="--rc:${RC[it.r]}" ${attrs}><img src="${esc(imgOf(it.n))}" alt="" loading="lazy" ${IMGERR}><b>${it.st?'<span class="st">ST</span> ':''}${it.sv?'<span class="sv">SV</span> ':''}${esc(wpn)}</b><small>${esc(skin||'Vanilla')}${it.w&&it.w!=='V'?' · '+it.w:''}</small>${varChip(it)}${price?`<em>${fm(priceOf(it))}</em>`:''}${srcTag(it)}${stkRow(it)}</div>`;
}
const SRCI={aut:'🤖',ev:'🎄',case:'📦',upg:'⬆️',con:'📜',cf:'🪙',jack:'💰',bt:'⚔️',coll:'🎁',bp:'🎖️'},SRCN={aut:'automat',ev:'event',case:'skrzynka',upg:'upgrader',con:'kontrakt',cf:'coinflip',jack:'jackpot',bt:'battle',coll:'nagroda za kolekcję',bp:'karnet'};
const fmtP=p=>p>=10?Math.round(p)+'%':p>=1?p.toFixed(1).replace('.0','')+'%':p>=.1?p.toFixed(2)+'%':p>=.01?p.toFixed(3)+'%':p.toPrecision(2)+'%';
const srcTag=it=>it&&it.src?`<i class="srcb${it.src.p!=null&&it.src.p<1?' rare':''}" title="Zdobyty: ${SRCN[it.src.k]||it.src.k}${it.src.p!=null?' – szansa '+fmtP(it.src.p):''}">${SRCI[it.src.k]||'❔'}${it.src.p!=null?' '+fmtP(it.src.p):''}</i>`:'';
const invVal=()=>S.inv.reduce((a,i)=>a+priceOf(i),0)+(S.gabI||[]).reduce((a,i)=>a+priceOf(i),0);
const GABR0=.005,GABR=GABR0;const gabR=()=>GABR0*(1+.3*pk('p4')),gabMax=()=>5+pk('p4'),gabPH=()=>(S.gabI||[]).reduce((a,i)=>a+priceOf(i),0)*gabR();
const worth=()=>S.money+invVal();
let SRCX=null;const withSrc=(src,fn)=>{SRCX=src;try{return fn()}finally{SRCX=null}};
const addInv=it=>{rollVar(it);if(SRCX&&!it.src)it.src={...SRCX};if(it.src&&it.src.p!=null)it.src.p=+(+it.src.p).toPrecision(3);const isNew=!S.got[it.n];S.got[it.n]=1;if(D&&isNew)checkColl(it.n);it.id=S.uid++;it.v0=priceOf(it);S.inv.push(it);if(it.src&&it.src.k==='case'&&!(cur!=null&&D.cases[cur]&&D.cases[cur].kind==='custom'))huntChk(it);if(!S.best||it.v0>S.best.v)S.best={name:fullName(it),v:it.v0,r:it.r};return it};
const takeInv=ids=>{const set=new Set(ids),out=S.inv.filter(i=>set.has(i.id));S.inv=S.inv.filter(i=>!set.has(i.id));return out};
let SELLK=.9;const sellK=()=>.9+.015*sk('i2'),sellVal=it=>r2(priceOf(it)*sellK());
const sellId=id=>{const i=S.inv.findIndex(x=>x.id===id);if(i<0)return 0;const v=sellVal(S.inv[i]);addMoney(v);S.st.sold=r2(S.st.sold+v);S.inv.splice(i,1);mis('sell',v);return v};
function trackDrop(w,cs){const t=S.st;if(kindOf(cs)==='case'){if(w.r===4){t.knives++;t.dry=0}else{t.dry++;t.maxDry=Math.max(t.maxDry,t.dry)}}
  if(w.r===3||w.r===4){t.cov+=w.r===3?1:0;t.dryC=0}else{t.dryC++;t.maxDryC=Math.max(t.maxDryC,t.dryC)}if(w.st)t.stD++}
function dropAch(it){ach('first');if(S.opened>=100)ach('c100');if(S.opened>=500)ach('c500');if(RK(it.r)>=4)ach('pink');if(RK(it.r)>=5)ach('red');if(it.r===4)ach('knife');if(it.st)ach('st');if(it.f!=null&&it.f<.01)ach('fn');if(it.f!=null&&it.f>.99)ach('bs')}

/* ===== UI ogólne ===== */
let tt;function toast(m,ms=2200){const t=$('toast');t.onclick=null;t.classList.remove('act');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)}
const mq=[];function msg(ico,t,b){mq.push([ico,t,b]);if(!$('m-msg').classList.contains('on'))nextMsg()}
function nextMsg(){const m=mq.shift();if(!m){$('m-msg').classList.remove('on');return}$('msgIco').textContent=m[0];$('msgT').textContent=m[1];$('msgB').textContent=m[2];$('m-msg').classList.add('on');const big=/^(🎖️|⭐|📚|👑|🥇|🥈|🥉)$/.test(m[0]);$('m-msg').classList.toggle('cel',big);if(big){FX.confetti(m[0]==='⭐'?60:130);sfx(m[0]==='⭐'?'win':'gold');vib([20,40,30])}}
$('msgOk').addEventListener('click',nextMsg);
const need=l=>Math.round(100*l**1.55);
const RANKS=[['Silver I','S1','#9aa4b5'],['Silver II','S2','#9aa4b5'],['Silver III','S3','#a9b3c3'],['Silver IV','S4','#a9b3c3'],['Silver Elite','SE','#b8c2d2'],['Silver Elite Master','SEM','#c8d2e2'],
 ['Gold Nova I','GN1','#e8c25a'],['Gold Nova II','GN2','#e8c25a'],['Gold Nova III','GN3','#f0c860'],['Gold Nova Master','GNM','#f5d06a'],
 ['Master Guardian I','MG1','#6fb1ff'],['Master Guardian II','MG2','#6fb1ff'],['Master Guardian Elite','MGE','#7cc0ff'],['Distinguished Master Guardian','DMG','#8ecaff'],
 ['Legendary Eagle','LE','#b98cff'],['Legendary Eagle Master','LEM','#c69cff'],['Supreme Master First Class','SMFC','#ff6b6b'],['Global Elite','GE','#f0b93a']];
const RK_T=[0,1,2,4,6,8,11,14,18,22,27,33,40,48,57,68,82,100];
const rankI=cd=>{let i=0;for(let k=0;k<RK_T.length;k++)if((cd|0)>=RK_T[k])i=k;return i};
const cdN=()=>Object.keys(S.cdone||{}).length;
const myR=()=>rankI(cdN());
const KN={case:'skrzynek',collection:'kolekcji',sticker:'kapsuł',souvenir:'pakietów pamiątkowych'};
const cdK=k=>D?D.cases.filter(c=>c.kind!=='custom'&&kindOf(c)===k&&S.cdone[c.name]).length:0;
const badge=(l,full)=>{const r=RANKS[rankI(l)];return `<span class="rk-b${rankI(l)===17?' ge':''}" style="--rkc:${r[2]}" title="${r[0]}">${full?r[0]:r[1]}</span>`};
function addXp(n){n=n*evXP()*(1+.06*sk('x1'))*(1+.2*pk('p6'));S.xp+=Math.max(1,Math.round(n));if(D){bpCheck();const L0=bpLvl();S.bp.xp+=Math.max(1,Math.round(n*(1+.06*sk('x3'))));if(bpLvl()>L0){toast(`🎖️ Poziom karnetu ${bpLvl()}! Odbierz nagrody w Profilu`,2600);$('profDot').classList.add('on')}}while(S.xp>=need(S.lvl)){S.xp-=need(S.lvl);S.lvl++;const rew=r2((1+S.lvl*.8)*(S.lvl%5===0?3:1));addMoney(rew);msg('⭐',`Poziom ${S.lvl}!`,`Nagroda: ${fm(rew)}. Moneta daje teraz +${Math.round((cMult()-1)*100)}% za klik (+6% co poziom), auto-klikacz +${Math.round((mult()-1)*100)}%.${S.lvl%5===0?' Co 5 poziomów nagroda ×3!':''}`);if(S.lvl>=10)ach('lvl10')}renderLvl()}
function renderLvl(){$('rankB').innerHTML=badge(cdN());$('lvlN').textContent=S.lvl;const x=Math.min(100,S.xp/need(S.lvl)*100);$('xpBar').style.width=x+'%';$('coinwrap').style.setProperty('--xp',x.toFixed(1));$('coinwrap').dataset.t=coinTier(myR())}
function setMon(v){const t=fm(v);$('money').textContent=t;$('money2').textContent=t}
const CHEV='<svg class="chev" viewBox="0 0 8 14" aria-hidden="true"><path d="M1.500 1.500L7 7l-5.500 5.500"/></svg>';
function renderTop(){requestAnimationFrame(tweenMoney);
  if(shownM==null)setMon(S.money);$('rate').textContent=`+${fm(perSec())}/s`;$('rate2').innerHTML=`<b>${fm(perClick())}</b> za klik<i></i><b>${fm(perSec())}</b> co sekundę`;
  $('u1').textContent=fm(c1());$('u1').disabled=S.money<c1();$('u1d').textContent=`Poz. ${S.cl} → ${fm(r2(perClick()*(S.cl+2)/(S.cl+1)))}`;
  $('u2').textContent=fm(c2());$('u2').disabled=S.money<c2();$('u2d').textContent=`Poz. ${S.al} → ${fm(r2((S.al+1)*0.08*mult()*(1+.08*sk('k4'))*presM()*evC()))}/s`;
  const m3=c3();$('u3').textContent=m3===Infinity?'MAX':fm(m3);$('u3').disabled=S.money<m3;$('u3d').textContent=`${(critCh()*100).toFixed(1).replace('.0','')}% na ×${critX().toFixed(1).replace('.0','')}${S.cr<10?` → ${(Math.min(.25,(S.cr+1)*.025)*100).toFixed(1).replace('.0','')}%`:''}`;
  $('m1').textContent=S.opened;$('m2').textContent=S.clicks;$('m3').textContent=fm(invVal());
  if(cur!=null&&D){const one=oneCost(D.cases[cur]),cost=r2(one*cnt);const cmp=innerWidth<1100;$('openBtn').textContent=spinning?'Losowanie…':cmp?`Otwórz · ${fm(cost)}`:`Otwórz ${cnt>1?cnt+'× ':''}· `+fm(cost);$('cvCost').innerHTML=cmp?(`<b>${fm(one)}</b>${keyOf(D.cases[cur])?' z kluczem':''}${boostLvl()?` · 🔥${Math.round(SUR[boostLvl()]*100)}%`:''}${cnt>1?` · ×${cnt}`:''}`):(keyOf(D.cases[cur])?`Skrzynka <b>${fm(D.cases[cur].price)}</b> + klucz <b>${fm(D.key)}</b>${boostLvl()?` + 🔥 ${Math.round(SUR[boostLvl()]*100)}%`:''} = <b>${fm(one)}</b>`:`${({souvenir:'Pakiet',collection:'Kolekcja',custom:'Skrzynka'})[kindOf(D.cases[cur])]||'Kapsuła'} <b>${fm(one)}</b>${boostLvl()?` (z 🍀 +${Math.round((one/(D.cases[cur].price+keyOf(D.cases[cur]))-1)*100)}%)`:''} · bez klucza${D.cases[cur].ev?` · cena wg zawartości (średnio wypada ${fm(D.cases[cur].ev)})`:''}`)+(cnt>1?` · ×${cnt} = <b>${fm(cost)}</b>`:'');$('openBtn').disabled=spinning||S.money<cost;const tk=$('tokBtn');tk.hidden=true;tk.textContent=`🎟️ Żeton (${S.tok|0})${D.cases[cur].price+keyOf(D.cases[cur])>TOK_MAX?' – pokrywa '+fm(TOK_MAX):''}`;tk.disabled=spinning}
  if(worth()>=1000)ach('k1');
}
let pane='click',lastMain='click';
const MAINP=['click','fab','ev','mis','cases','inv','work','casino','rank','prof'],TITLE={click:'Graj',fab:'Drużyna',ev:'Dziś',mis:'Misje',cases:'Skrzynki',inv:'Ekwipunek',work:'Warsztat',casino:'Kasyno',rank:'Ekipa',prof:'Profil'};
const go=p=>document.querySelector(`#rail [data-p=${p}]`).click();
function navSync(b){const det=!MAINP.includes(pane);document.body.classList.toggle('is-detail',det);document.body.className=document.body.className.replace(/\bpane-\w+/g,'').trim()+' pane-'+pane;$('navBack').hidden=!det;$('navT').textContent=TITLE[pane];
  document.querySelectorAll('#rail button').forEach(x=>x.classList.toggle('par',det&&x.dataset.p===lastMain));const p=$('p-'+pane);if(p&&!(pane==='cases'&&cur!=null))p.scrollTop=0;if(pane==='click')renderHome();navFx()}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(!g)return;go(g.dataset.go);if(g.dataset.gt){evTab=g.dataset.gt;evRender()}});
document.querySelectorAll('#rail button').forEach(b=>b.addEventListener('click',()=>{
  if(MAINP.includes(pane))lastMain=pane;pane=b.dataset.p;navSync(b);
  document.querySelectorAll('#rail button').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id==='p-'+pane));
  ({fab:fRender,inv:renderInv,work:renderWork,cases:()=>{if(cur==null)renderCases()},casino:()=>{renderJack();renderCLock()},rank:()=>{renderRank();renderChat()},prof:renderProf,mis:renderMis,ev:evRender})[pane]?.();renderBoostBtn();
}));

/* ===== efekty: jeden canvas na cząsteczki, liczniki, wibracje ===== */
let FXON=true;try{FXON=localStorage.getItem('casepersec-fx')!=='0'}catch(e){}
const lessM=matchMedia('(prefers-reduced-motion:reduce)');const fxOk=()=>FXON&&!lessM.matches;
const vib=p=>{try{fxOk()&&navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const FX={p:[],c:null,x:null,on:false,last:0,
  size(){const c=FX.c,d=Math.min(2,devicePixelRatio||1);c.width=innerWidth*d;c.height=innerHeight*d;FX.x.setTransform(d,0,0,d,0,0)},
  add(o){if(!fxOk())return;if(!FX.c){FX.c=$('fx');FX.x=FX.c.getContext('2d');FX.size();addEventListener('resize',FX.size)}if(FX.p.length<420)FX.p.push(o);if(!FX.on){FX.on=true;FX.last=performance.now();requestAnimationFrame(FX.tick)}},
  tick(t){const x=FX.x,dt=Math.min(.04,(t-FX.last)/1000);FX.last=t;x.clearRect(0,0,innerWidth,innerHeight);
    FX.p=FX.p.filter(p=>{p.l-=dt;if(p.l<=0||p.y>innerHeight+40)return false;p.vy+=p.g*dt;p.vx*=1-p.dr*dt;p.vy*=1-p.dr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
      x.save();x.globalAlpha=Math.min(1,p.l/p.fade);x.translate(p.x,p.y);x.rotate(p.r);
      if(p.k==='coin'){const w=Math.abs(Math.cos(p.r*2.2));x.rotate(-p.r);x.scale(Math.max(.15,w),1);x.fillStyle=p.c2;x.beginPath();x.arc(0,0,p.s,0,7);x.fill();x.fillStyle=p.c;x.beginPath();x.arc(0,0,p.s*.72,0,7);x.fill()}
      else if(p.k==='conf'){x.scale(1,Math.cos(p.r*3));x.fillStyle=p.c;x.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.2)}
      else{x.fillStyle=p.c;x.shadowColor=p.c;x.shadowBlur=p.s*2;x.beginPath();x.arc(0,0,p.s*Math.min(1,p.l/p.fade),0,7);x.fill()}
      x.restore();return true});
    if(FX.p.length)requestAnimationFrame(FX.tick);else{FX.on=false;x.clearRect(0,0,innerWidth,innerHeight)}},
  spark(x,y,c,n=20,v=260){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=v*(.3+Math.random()*.9);FX.add({k:'dot',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:260,dr:2.2,r:0,vr:0,s:2+Math.random()*3,c,l:.6+Math.random()*.5,fade:.4})}},
  coins(x,y,n,c,c2){for(let i=0;i<n;i++)FX.add({k:'coin',x,y,vx:(Math.random()-.5)*340,vy:-180-Math.random()*230,g:900,dr:.2,r:Math.random()*6,vr:3+Math.random()*6,s:5+Math.random()*4,c,c2,l:1.1,fade:.3})},
  confetti(n=110,cs){const C=cs||['#FF8A54','#FFC95C','#6FE3A2','#8DBDFF','#BBA6FF','#FF7A9A'];for(let i=0;i<n;i++){const L=i%2;FX.add({k:'conf',x:L?-10:innerWidth+10,y:innerHeight*(.55+Math.random()*.3),vx:(L?1:-1)*(260+Math.random()*620),vy:-420-Math.random()*520,g:720,dr:1,r:Math.random()*6,vr:(Math.random()-.5)*9,s:4+Math.random()*4,c:C[i%C.length],l:2.2+Math.random()*1.2,fade:.6})}}};
const cssCol=c=>{const m=/^var\((--[\w-]+)\)/.exec(c||'');return m?getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim():c||'#38C27F'};
const cntT=new Map();function countUp(el,to,ms=700,f=fm,from=0){cancelAnimationFrame(cntT.get(el));if(!fxOk()){el.textContent=f(to);return}const t0=performance.now();const st=t=>{const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,4);el.textContent=f(from+(to-from)*e);if(k<1)cntT.set(el,requestAnimationFrame(st))};cntT.set(el,requestAnimationFrame(st))}
function burst(el,col,n=28){const r=el.getBoundingClientRect();FX.spark(r.left+r.width/2,r.top+r.height/2,cssCol(col),Math.min(60,Math.round(n*1.3)),Math.max(220,Math.min(520,r.width*1.4)))}
/* ===== dźwięki (WebAudio, bez plików) ===== */
let SND_ON=true;try{SND_ON=localStorage.getItem('casepersec-snd')!=='0'}catch(e){}
let ACX=null;const actx=()=>{if(!ACX){try{ACX=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ACX&&ACX.state==='suspended')ACX.resume();return ACX};
function tone(f,d,type='sine',vol=.08,when=0,slide=0){const c=actx();if(!c)return;const t=c.currentTime+when,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02)}
function sfx(k){if(!SND_ON)return;try{switch(k){
  case 'tick':tone(1400,.03,'square',.025);break;
  case 'open':tone(320,.12,'triangle',.07,0,1.8);break;
  case 'drop':tone(660,.12,'triangle',.07);tone(880,.16,'triangle',.06,.08);break;
  case 'pink':[660,830,990].forEach((f,i)=>tone(f,.2,'triangle',.07,i*.07));break;
  case 'red':[520,660,780,1040].forEach((f,i)=>tone(f,.25,'sawtooth',.045,i*.08));break;
  case 'gold':[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.45,'triangle',.08,i*.09));tone(2093,.9,'sine',.05,.55);break;
  case 'win':tone(784,.12,'triangle',.07);tone(1047,.22,'triangle',.07,.1);break;
  case 'lose':tone(300,.35,'sawtooth',.05,0,.5);break;
  case 'crit':tone(1200,.08,'square',.05);tone(1800,.12,'square',.04,.05);break;
  case 'msg':tone(990,.08,'sine',.05);tone(1320,.1,'sine',.04,.07);break;
  case 'tap':tone(520,.045,'sine',.03,0,1.3);break;
  case 'nav':tone(420,.06,'sine',.028);tone(630,.07,'sine',.022,.035);break;
  case 'charge':[0,1,2,3,4,5,6].forEach(i=>tone(110+i*38,.09,'triangle',.05,i*.115));break;
  case 'shot':noise(.11,.12);tone(180,.05,'square',.03,0,.4);break;
  case 'hs':noise(.09,.1);tone(1250,.05,'triangle',.05,.01);tone(1900,.09,'sine',.045,.05);break;
  case 'boss':tone(150,.09,'triangle',.07,0,.6);break;
  case 'boom':tone(90,.6,'sine',.18,0,.4);tone(180,.3,'triangle',.08,0,.5);break}}catch(e){}}
const dropSfx=r=>sfx(r===4?'gold':RK(r)>=5?'red':RK(r)>=4?'pink':'drop');
function setSnd(v){SND_ON=v;try{localStorage.setItem('casepersec-snd',v?'1':'0')}catch(e){}const b=document.getElementById('sndBtn');if(b){b.classList.toggle('on',v);b.setAttribute('aria-checked',v)}if(v)sfx('win')}
/* ===== efekt ★ ===== */
function goldFx(name){sfx('gold');const d=document.createElement('div');d.className='goldfx';d.innerHTML=`<div class="gfx-r"></div><div class="gfx-t">★ RZADKI PRZEDMIOT ★<small>${esc(name||'')}</small></div>`;document.body.appendChild(d);
  for(let k=0;k<26;k++){const p=document.createElement('i');p.style.setProperty('--a',(k/26*360)+'deg');p.style.setProperty('--d',(120+Math.random()*220)+'px');p.style.animationDelay=(Math.random()*.25)+'s';d.appendChild(p)}
  setTimeout(()=>d.remove(),2600)}
/* ===== wielki drop na środku ekranu (★ albo duża przebitka) ===== */
const isEpic=(it,x)=>it&&(it.r===4||(x>=15&&it.v0>=1)||(RK(it.r)>=5&&x>=5&&it.v0>=1));
function showcase(it,x){if(!it)return;const gold=it.r===4,c=RC[it.r]||'#fff';sfx(gold?'gold':'red');setTimeout(()=>sfx('boom'),120);
  document.querySelectorAll('.epic').forEach(e=>e.remove());const d=document.createElement('div');d.className='epic'+(gold?' gold':'');d.style.setProperty('--ec',c);
  d.innerHTML=`<div class="ep-rays"></div><div class="ep-glow"></div><div class="ep-card"><div class="ep-tag">${gold?'★ RZADKI PRZEDMIOT ★':x>=50?'💥 GIGA PRZEBITKA 💥':'🔥 WIELKI DROP 🔥'}</div>
   <img src="${esc(imgOf(it.n))}" alt="" ${IMGERR}><div class="ep-name">${it.st?'<span class="st">StatTrak™</span> ':''}${it.sv?'<span class="sv">Souvenir</span> ':''}${esc(it.n)}</div>
   <div class="ep-row"><b class="ep-price">${fm(it.v0)}</b>${x>=1.5?`<b class="ep-x">×${x>=100?Math.round(x):x.toFixed(1).replace('.0','')}</b>`:''}</div><small class="ep-hint">dotknij, żeby zamknąć</small></div>`;
  for(let k=0;k<40;k++){const p=document.createElement('i');p.style.setProperty('--a',(k/40*360+Math.random()*9)+'deg');p.style.setProperty('--d',(160+Math.random()*320)+'px');p.style.animationDelay=(.25+Math.random()*.3)+'s';d.appendChild(p)}
  d.addEventListener('pointerdown',()=>d.remove());document.body.appendChild(d);document.body.classList.add('shake');setTimeout(()=>document.body.classList.remove('shake'),600);setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),400)},3600)}
/* ===== historia (ostatnie 50 dropów i zakładów) ===== */
function hist(ico,txt,d){if(!S.hist)S.hist=[];S.hist.unshift({t:Date.now(),i:ico,x:String(txt).slice(0,90),d:r2(d||0)});if(S.hist.length>50)S.hist.length=50}
function spinStrip(strip,tw,idx,dur,cb){
  const box=strip.parentElement;strip.style.transition='none';strip.style.transform='translateX(0)';void strip.offsetWidth;
  const f=strip.children[0],tileW=(f?f.getBoundingClientRect().width:tw)+(parseFloat(getComputedStyle(strip).columnGap)||0);
  const target=idx*tileW+tileW/2-2-box.clientWidth/2+(Math.random()-.5)*tileW*.6;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  strip.style.transition=reduce?'none':`transform ${dur}ms cubic-bezier(.12,.75,.15,1)`;strip.style.transform=`translateX(${-target}px)`;
  if(!reduce){const main=!box.parentElement||box.parentElement.querySelector('.strip')===strip;let last=-1,hot=null;const t0=performance.now();const tk=()=>{if(performance.now()-t0>dur+80)return;const m=new DOMMatrixReadOnly(getComputedStyle(strip).transform),i=Math.floor((-m.m41+box.clientWidth/2)/tileW);if(i!==last){if(last>=0&&main){sfx('tick');vib(4)}if(hot)hot.classList.remove('mkh');hot=strip.children[i];if(hot&&hot.classList.contains('it'))hot.classList.add('mkh');last=i}requestAnimationFrame(tk)};if(main||strip.children.length<60)requestAnimationFrame(tk)}
  setTimeout(cb,reduce?300:dur+250);
}
document.querySelectorAll('.quick').forEach(q=>q.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const inp=$(q.dataset.for);let v=+inp.value||0;
  v=b.dataset.q==='half'?v/2:b.dataset.q==='dbl'?v*2:S.money;inp.value=Math.max(.01,r2(Math.min(v,S.money))).toFixed(2)}));

/* ===== klikanie ===== */
/* anty auto-clicker: limit 14 klików/s, statystyka odstępów (rytm, rozkład), długość wciśnięć, ruch myszy, test człowieka */
const AC={t:[],until:0,strikes:0,fastSec:0,secStart:0,secN:0,dn:0,dur:[],pos:null,same:0,moves:0,hid:0,since:0,next:900+Math.random()*600,cap:null,kHit:0,kAt:0};
document.addEventListener('pointermove',()=>{AC.moves++},{passive:true});
$('coin').addEventListener('pointerup',e=>{if(!AC.dn)return;const d=performance.now()-AC.dn;AC.dn=0;AC.dur.push(d);if(AC.dur.length>30)AC.dur.shift();
  if(AC.dur.length>=30){const m=AC.dur.reduce((a,c)=>a+c,0)/AC.dur.length,sd=Math.sqrt(AC.dur.reduce((a,c)=>a+(c-m)**2,0)/AC.dur.length);if(sd<.5||m<2){AC.dur=[];acBlock('identyczne wciśnięcia – makro')}}});
function acBlock(why){AC.strikes++;flag('auto-clicker: '+why);const sec=Math.min(900,30*2**(AC.strikes-1));AC.until=Date.now()+sec*1000;AC.t=[];AC.fastSec=0;AC.kHit=0;capEnd(false);
  toast(`🤖 Wykryto auto-clicker (${why}). Klikanie zablokowane na ${sec>=60?Math.round(sec/60)+' min':sec+' s'}.`,5000);$('coin').classList.add('locked');setTimeout(()=>$('coin').classList.remove('locked'),sec*1000)}
// test człowieka: co ~200–350 szybkich kliknięć pojawia się cel w losowym miejscu; auto-clicker klika dalej w monetę i wpada
function capStart(){if(AC.cap)return;const b=document.createElement('button');b.className='accap';b.innerHTML='🎯<small>Dotknij mnie!</small>';
  const W=innerWidth,H=innerHeight;b.style.left=Math.round(W*.15+Math.random()*W*.65)+'px';b.style.top=Math.round(H*.18+Math.random()*H*.6)+'px';
  b.addEventListener('pointerdown',ev=>{ev.stopPropagation();if(!ev.isTrusted)return;capEnd(true)});document.body.appendChild(b);
  AC.cap={el:b,miss:0,t:setTimeout(()=>capEnd(null),15000)};$('coin').classList.add('wait')}
function capEnd(ok){const c=AC.cap;if(!c)return;clearTimeout(c.t);c.el.remove();AC.cap=null;$('coin').classList.remove('wait');AC.since=0;AC.next=900+Math.random()*600;AC.same=0;AC.fastSec=0;AC.kHit=0;if(ok){const v=r2(perClick()*critX());addMoney(v);S.clicks++;S.st.crits++;S.st.clkM=r2(S.st.clkM+v);renderTop();save();sfx('crit');toast(`💥 Pewny KRYT! +${fm(v)}`,1800)}}
function acStats(iv){const n=iv.length,m=iv.reduce((a,c)=>a+c,0)/n,v=iv.reduce((a,c)=>a+(c-m)**2,0)/n,sd=Math.sqrt(v),k=v?iv.reduce((a,c)=>a+(c-m)**4,0)/n/(v*v):0;return {m,sd,cv:m?sd/m:0,k}}
function acOk(e){
  if(!e.isTrusted){AC.fake=(AC.fake||0)+1;if(AC.fake===5)flag('sztuczne kliknięcia ze skryptu');return false}
  if(document.hidden){if(++AC.hid===10)acBlock('klikanie w ukrytej karcie');return false}
  const now=performance.now();AC.dn=now;
  if(Date.now()<AC.until){toast('🤖 Klikanie zablokowane – wyłącz auto-clicker',1500);return false}
  if(AC.cap){if(++AC.cap.miss>=20)acBlock('dalej klikał w monetę zamiast w cel testu');else toast('🎯 Najpierw dotknij celu na ekranie',1200);return false}
  if(e.pointerType==='mouse'){const p=Math.round(e.clientX)+','+Math.round(e.clientY);if(p===AC.pos&&AC.moves===0)AC.same++;else AC.same=0;AC.pos=p;AC.moves=0}
  const t=AC.t;t.push(now);if(t.length>40)t.shift();
  let inSec=0;for(let i=t.length-1;i>=0&&now-t[i]<1000;i--)inSec++;if(inSec>16)return false;
  if(t.length>=40){const iv=[];for(let i=1;i<t.length;i++)iv.push(t[i]-t[i-1]);const st=acStats(iv);
    if(st.m<250&&st.cv<.03){acBlock('idealnie równe odstępy kliknięć');return false}
    if(st.m<200&&new Set(iv.map(x=>Math.round(x))).size<=2){acBlock('powtarzalny rytm klikania');return false}
    if(st.cv<.06&&!AC.cap){capStart();return false}
    if(t.length>=40&&now-AC.kAt>2500){AC.kAt=now;if(st.m<200&&st.cv<.22&&st.k<1.75){if(++AC.kHit>=3){AC.kHit=0;capStart();return false}}else AC.kHit=0}}
  if(AC.same>=250){AC.same=0;capStart();return false}
  if(now-AC.secStart>=1000){AC.fastSec=AC.secN>=12&&now-AC.secStart<2000?AC.fastSec+1:0;AC.secStart=now;AC.secN=0}AC.secN++;
  if(AC.fastSec>=70){AC.fastSec=0;capStart();return false}
  if(++AC.since>=AC.next&&t.length>=20&&now-t[t.length-20]<5000){capStart();return false}
  return true}
$('coin').addEventListener('pointerdown',e=>{
  if(!acOk(e))return;coinHit(e,$('coinwrap'))});
function coinHit(e,wrap){
  const crit=Math.random()<critCh(),v=r2(perClick()*(crit?critX():1));if(crit)sfx('crit');addMoney(v);fClickPart(e);S.clicks++;if(crit)S.st.crits++;S.st.clkM=r2(S.st.clkM+v);mis('click');sfAdd(.03);if(S.clicks>=10000)ach('clk');if(S.clicks%100===0)addXp(2);renderTop();
  const p=document.createElement('div');p.className='pop'+(crit?' crit':'');p.textContent=(crit?'KRYT! +':'+')+fm(v);
  const r=wrap.getBoundingClientRect();p.style.left=(e.clientX-r.left-30+wrap.scrollLeft)+'px';p.style.top=(e.clientY-r.top-24)+'px';
  wrap.appendChild(p);setTimeout(()=>p.remove(),800);
  if(wrap===$('coinwrap')){const c=$('coin'),q=c.getBoundingClientRect();c.style.setProperty('--ty',((e.clientX-q.left)/q.width-.5)*26+'deg');c.style.setProperty('--tx',-((e.clientY-q.top)/q.height-.5)*26+'deg');clearTimeout(cmb.tt);cmb.tt=setTimeout(()=>{c.style.setProperty('--tx','0deg');c.style.setProperty('--ty','0deg')},130);const T=TIERC[wrap.dataset.t]||TIERC.gold;FX.coins(e.clientX,e.clientY,crit?9:2,T[0],T[1]);comboHit();{const M=$('sq').children;if(M.length&&(crit||cmb.n%3===0))sqFire(M[Math.floor(Math.random()*M.length)])}}
  if(crit){FX.spark(e.clientX,e.clientY,'#FF8A54',22,360);vib(18)}else vib(5)}
let NBUF=null;function noise(d,v){const c=actx();if(!c)return;if(!NBUF){NBUF=c.createBuffer(1,c.sampleRate*.25,c.sampleRate);const a=NBUF.getChannelData(0);for(let k=0;k<a.length;k++)a[k]=Math.random()*2-1}const t=c.currentTime,o=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();o.buffer=NBUF;f.type='lowpass';f.frequency.value=1800;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(f);f.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02)}
const TIERC={silver:['#FFB56B','#E0531F'],gold:['#FFD36E','#E8920C'],blue:['#9FD0FF','#3E7FD6'],purple:['#D9B8FF','#8650DB'],red:['#FFA79A','#D4392E'],holo:['#FFF1C2','#FF7AB8']};
const coinTier=r=>r>=17?'holo':r>=16?'red':r>=14?'purple':r>=10?'blue':r>=6?'gold':'silver';
const cmb={n:0,t:0,tt:0};function comboHit(){cmb.n++;clearTimeout(cmb.t);const b=$('combo');if(cmb.n>=8){b.innerHTML=`Seria <b>${cmb.n}</b>`;b.classList.add('on');if(cmb.n%50===0){sfx('win');const r=$('coin').getBoundingClientRect();FX.coins(r.left+r.width/2,r.top+r.height/2,26,...(TIERC[$('coinwrap').dataset.t]||TIERC.gold));vib(25)}}cmb.t=setTimeout(()=>{cmb.n=0;b.classList.remove('on')},1100)}
$('u1').addEventListener('click',()=>{if(pay(c1())){S.cl++;renderTop();save()}});
$('u2').addEventListener('click',()=>{if(pay(c2())){S.al++;renderTop();save()}});
$('u3').addEventListener('click',()=>{if(c3()!==Infinity&&pay(c3())){S.cr++;renderTop();save()}});

/* ===== skrzynki ===== */
let cur=null,spinning=false,cnt=1;
let ckind='case';
const unlocked=c=>!c.cn||cdK(kindOf(c))>=c.cn||isDay(c);
const cBadge=c=>{if(c.kind==='custom')return '';if(S.cdone[c.name])return '<i class="cdb ok" title="Skompletowana">✓</i>';const p=collProg(c);return p.done?'<i class="cdb rdy" title="Skompletowana – odbierz nagrodę w Misjach">odbierz</i>':`<i class="cdb">${p.have}/${p.total}</i>`};
function refreshGot(){if(cur==null||!D)return;const cs=D.cases[cur];document.querySelectorAll('#contents [data-var]').forEach(el=>{const n=el.dataset.var;el.classList.toggle('got',!!(n==='__rare'?cs.rare.some(x=>S.got[x]):S.got[n]))})}
function renderCases(){
  $('pricesInfo').textContent=({case:`Ceny rynkowe ze Skinporta z ${new Date(D.updated).toLocaleDateString('pl-PL')}. Do skrzynki potrzebujesz klucza – zawsze ${fm(D.key)}. Nowe skrzynki odblokowujesz, kompletując inne skrzynki (ekran Misje).`,sticker:'Kapsuły z naklejkami otwierasz bez klucza. Naklejki nie mają stanu zużycia. Kolejne kapsuły odblokowujesz, kompletując inne kapsuły.',souvenir:'Pakiety pamiątkowe z turniejów: bez klucza, każdy skin wypada jako Souvenir. Z każdej mapy jeden pakiet, najstarszy jaki istnieje. Cena liczona z wartości zawartości.',custom:'Skrzynki stworzone przez graczy. Cena liczy się sama: średnia wartość tego, co wypada (szansa × cena każdego skina) + 60%, min. $2. Otwierasz tylko po 1, bez XP, bez misji i bez osiągnięć – to zabawa, nie sposób na zarabianie. Możesz otwierać skrzynki znajomych i stworzyć własne.',collection:'Kolekcje map i operacji (Assault, Aztec, Militia…): skiny, których nie ma w żadnej skrzynce. Bez klucza, bez StatTrak™. Cena liczona z wartości zawartości.'})[ckind];
  if(ckind==='custom'){renderCustList();return}
  const list=D.cases.map((c,i)=>({c,i})).filter(x=>kindOf(x.c)===ckind).sort((a,b)=>(isDay(b.c)-isDay(a.c))||((a.c.cn||0)-(b.c.cn||0))||(a.c.price-b.c.price));
  $('cases').innerHTML=list.map(({c,i})=>unlocked(c)?`<button class="case${S.cdone[c.name]?' cdn':''}" data-ci="${i}">${cBadge(c)}<img src="${esc(IMG(c.img))}" alt="" loading="lazy" ${IMGERR}><b>${esc(c.name)}</b>${isDay(c)?'<i class="dcb">Dziś −30%</i>':''}<span>${isDay(c)?`<s>${fm(c.price+keyOf(c))}</s> `:''}${fm((c.price+keyOf(c))*(isDay(c)?.7:1))}</span>${(p=>`<u class="cpb"><i style="width:${p.have/p.total*100}%"></i></u>`)(collProg(c))}</button>`
    :`<button class="case locked" data-lk="${i}"><img src="${esc(IMG(c.img))}" alt="" loading="lazy" ${IMGERR}><b>${esc(c.name)}</b><svg class="lki" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.500" width="14" height="10" rx="3"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/></svg><div class="lockb">Ukończ ${c.cn}, masz ${cdK(kindOf(c))}</div></button>`).join('');
}
$('caseTabs').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;ckind=b.dataset.k;document.querySelectorAll('#caseTabs button').forEach(x=>x.classList.toggle('on',x===b));renderCases();renderBoostBtn()});
$('cases').addEventListener('click',e=>{const l=e.target.closest('[data-lk]');if(l){const c=D.cases[+l.dataset.lk];toast(`🔒 Skompletuj ${c.cn} ${KN[kindOf(c)]||'pojemników'} tego typu (masz ${cdK(kindOf(c))}) – kolekcje znajdziesz w Misjach`,3500);return}const b=e.target.closest('[data-ci]');if(b)openView(+b.dataset.ci)});
function renderOdds(){if(cur==null)return;if(D.cases[cur].kind==='custom'){const cs=D.cases[cur];$('odds').innerHTML=`<span style="--rc:var(--gold)">⭐ Skrzynka gracza ${esc(cs.nick)}</span><span style="--rc:var(--green)">Cena = średnia wartość dropu ${fm(cs.ev)} + 60%</span><span style="--rc:var(--label3)">${nf(cs.opens)} otwarć</span>`+cstChip(cs);return}const cs=D.cases[cur],od=oddsFor(cs),b=boostLvl(),cp=collProg(cs);$('odds').innerHTML=(b?`<span style="--rc:var(--orange)">${kindOf(cs)==='case'?'🔥 Podkręcone!':'🍀 Szczęście ×'+String(BMUL2[b]).replace('.',',')}</span>`:'')+od.map(o=>`<span style="--rc:${RC[o.t]}">${RN[o.t]} ${o.p}%${b&&(kindOf(cs)==='case'?RK(o.t)>=4:od.indexOf(o)>=od.length-2)?' ↑':''}</span>`).join('')+(kindOf(cs)==='case'?'<span style="--rc:#C4561B">StatTrak™ 10%</span>':kindOf(cs)==='souvenir'?'<span style="--rc:var(--gold)">Wszystko jako Souvenir</span>':'')+`<span style="--rc:var(--green)">Kolekcja ${cp.have}/${cp.total}</span>`+cstChip(cs)}
function cstChip(cs){const c0=(S.cst||{})[cs.name];return c0&&c0.o?`<span style="--rc:${c0.n>=0?'var(--green)':'var(--red)'}">Otwarto ${nf(c0.o)}× · bilans <b style="color:${c0.n>=0?'var(--green)':'var(--red)'}">${c0.n>=0?'+':'−'}${fm(Math.abs(c0.n))}</b></span>`:'<span style="--rc:var(--label3)">Jeszcze nie otwierałeś</span>'}
function openView(i){
  cur=i;const cs=D.cases[i];
  $('caseList').hidden=true;$('caseView').hidden=false;$('cvImg').src=IMG(cs.img);$('cvName').textContent=cs.name;
  renderCnt();renderOdds();renderBoostBtn();$('cvDel').hidden=!(cs.kind==='custom'&&cs.uid===G.uid);
  if(cs.kind==='custom'){$('contents').innerHTML=cs.ci.slice().sort((a,b)=>a.p-b.p).map(e=>{const it={n:e.n,w:e.w,st:e.st,r:D.skins[e.n].r};return tile(it,`data-var="${esc(e.n)}"`,true,S.got[e.n]?'got':'').replace(/<\/div>$/,`<i class="chn">${e.p<1?e.p.toFixed(2):e.p.toFixed(1)}%</i></div>`)}).join('');setRolls(cs);renderTop();$('p-cases').scrollTop=0;return}
  const sv=kindOf(cs)==='souvenir',its=cs.items.map(n=>({n,w:isNW(n)?'V':'FT',r:D.skins[n].r,st:false,sv})).sort((a,b)=>RK(b.r)-RK(a.r));
  const rare=cs.rare.length?`<div class="it${cs.rare.some(n=>S.got[n])?' got':''}" data-var="__rare" style="--rc:${RC[4]}"><img src="${esc(imgOf(cs.rare[0]))}" alt="" loading="lazy" ${IMGERR}><b>★ Rzadki przedmiot</b><small>${cs.rare.length} wariantów</small><em>${fm(Math.min(...cs.rare.map(n=>priceOf({n,w:'FT',r:4}))))}+</em></div>`:'';
  $('contents').innerHTML=rare+its.map(it=>tile(it,`data-var="${esc(it.n)}"`,true,S.got[it.n]?'got':'')).join('');
  setRolls(cs);
  renderTop();$('p-cases').scrollTop=0;
}
$('back').addEventListener('click',()=>{if(spinning)return;cur=null;$('caseView').hidden=true;$('caseList').hidden=false;renderBoostBtn();renderCases()});
function setRolls(cs){$('rolls').className=cnt>1?(cnt>5?'m5 m10':'m5'):'';$('rolls').innerHTML=Array.from({length:cnt},()=>`<div class="roul"><div class="strip">${Array.from({length:12},()=>tile(roll(cs),'',false)).join('')}</div></div>`).join('')}
const MO_PRICE={2:250,3:1000,4:3000,5:8000,6:16000,7:32000,8:64000,9:128000,10:256000};let moArm=0;
function renderCnt(){const mo=S.mo||1;if(cnt>mo)cnt=mo;document.querySelectorAll('#cntSel button').forEach(x=>{const n=+x.dataset.n,lk=n>mo;x.classList.toggle('on',n===cnt);x.classList.toggle('lk',lk);x.textContent=lk?`×${n}`:`×${n}`;x.title=lk?`Ulepszenie: otwieranie ×${n} za ${fm(MO_PRICE[n])}`:''})}
$('cntSel').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b||spinning)return;const n=+b.dataset.n,mo=S.mo||1;
  if(n>mo){if(n!==mo+1){toast(`Najpierw kup ulepszenie ×${mo+1} (${fm(MO_PRICE[mo+1])})`,2600);return}
    if(moArm!==n){moArm=n;toast(`⬆️ Ulepszenie: otwieranie ×${n} naraz za ${fm(MO_PRICE[n])} – dotknij jeszcze raz, żeby kupić`,3200);setTimeout(()=>{if(moArm===n)moArm=0},3500);return}
    moArm=0;if(!pay(MO_PRICE[n])){toast(`Potrzebujesz ${fm(MO_PRICE[n])}`);return}S.mo=n;for(let k=0;k<8;k++)setTimeout(spark,k*60);toast(`✅ Odblokowano otwieranie ×${n}!`,2600);save()}
  cnt=n;renderCnt();if(cur!=null)setRolls(D.cases[cur]);renderTop()});
let lastMulti=[];
$('openBtn').addEventListener('click',()=>doOpen(false));
$('tokBtn').addEventListener('click',()=>doOpen(true));
let crateSeen=null,dropCtx=null;
// skrzynka drży, pęka i dopiero wtedy rusza losowanie (raz na skrzynkę, przy kolejnych otwarciach bez czekania)
function crateIntro(cs){const b=$('rolls').querySelector('.roul');if(!b||!cs.img)return 0;const d=document.createElement('div');d.className='crin';d.innerHTML=`<img src="${esc(IMG(cs.img))}" alt="" ${IMGERR}>`;b.appendChild(d);sfx('charge');vib([10,60,10,50,14,40,18]);
  setTimeout(()=>{const r=b.getBoundingClientRect();FX.spark(r.left+r.width/2,r.top+r.height/2,'#FFC95C',46,520);sfx('open');vib(30);d.classList.add('go');setTimeout(()=>d.remove(),420)},820);return 900}
function doOpen(free){if(free)return;
  if(spinning||cur==null||pane!=='cases')return;if(cnt>(S.mo||1)){cnt=S.mo||1;renderCnt()}if(D.cases[cur].kind==='custom'&&cnt!==1){cnt=1;renderCnt();setRolls(D.cases[cur])}const cs=D.cases[cur];if(free&&(!(S.tok>0)||kindOf(cs)==='custom'))return;
  if(free&&cnt!==1){cnt=1;document.querySelectorAll('#cntSel button').forEach(x=>x.classList.toggle('on',x.dataset.n==='1'))}
  const one=oneCost(cs),n=cnt,cost=free?r2(one-Math.min(TOK_MAX,cs.price+keyOf(cs))):r2(one*n);
  if(cost>0&&!pay(cost)){toast(free?`Dopłata do żetonu: ${fm(cost)} – za mało kasy`:n>1?`Na ${n} skrzynek potrzebujesz ${fm(cost)}`:'Za mało kasy – poklikaj jeszcze!');return}
  if(free)S.tok--;if(boostLvl())for(let k=0;k<6;k++)setTimeout(spark,k*70);
  if(kindOf(cs)==='custom'&&G.net&&G.net.openCustom)G.net.openCustom(cs.id,n);
  const isCus=kindOf(cs)==='custom';if(!isCus)S.opened+=n;S.st.spent=r2(S.st.spent+cost);{const k=kindOf(cs),f={case:'oCase',sticker:'oSt',souvenir:'oSv',collection:'oCol',custom:'oCus'}[k];if(f)S.st[f]+=n}spinning=true;if(!isCus){addXp(Math.min(60,6+one*2)*n*(isDay(cs)?2:1));sfAdd(n*.25*(isDay(cs)?2:1)*(hhInfo().on?2:1))}if(!isCus)mis('open',n);if(cs.kind==='sticker')mis('openSt',n);if(n>=5)mis('x5');renderTop();save();
  setRolls(cs);const was=S.cdone[cs.name],intro=n===1&&fxOk()&&crateSeen!==cs.name?crateIntro(cs):0;crateSeen=cs.name;document.body.classList.add('rolling');if(!intro)sfx('open');const strips=[...$('rolls').querySelectorAll('.strip')],wins=[],W=0;let done=0;
  strips.forEach((st,k)=>{const win=roll(cs);wins.push(win);const items=[];for(let i=0;i<48;i++)items.push(i===40?win:roll(cs));st.innerHTML=items.map(it=>tile(it,'',false)).join('');
    setTimeout(()=>spinStrip(st,W,40,(was?2600:5000)+k*(n>5?160:350),()=>{{const wt=st.children[40];wt.classList.add('won');st.classList.add('fin');vib(12)}if(++done<n)return;setTimeout(()=>{spinning=false;document.body.classList.remove('rolling');const had=wins.map(w=>!!S.got[w.n]),cp0=isCus?null:collProg(cs);
      S.cst=S.cst||{};{const c0=S.cst[cs.name]||{o:0,n:0};c0.o+=wins.length;c0.n=r2(c0.n+wins.reduce((a,w)=>a+priceOf(rollVar(w)),0)-one*wins.length);S.cst[cs.name]=c0}
      wins.forEach(w=>{addInv(w);const d0=S.st.dry;if(!isCus){trackDrop(w,cs);dropAch(w)}if(RK(w.r)>=4)mis('pink');{const x=w.v0/Math.max(.01,one);if(x>=20&&w.v0>=5)announce(fullName(w)+` ×${Math.round(x)}`+(w.r===4&&kindOf(cs)==='case'&&d0>=150?` 🥶 po ${d0+1} skrz.`:''),w.r,w.v0)}});save();renderTop();
      renderOdds();{const best=wins.reduce((a,w)=>RK(w.r)>RK(a.r)?w:a,wins[0]);wins.forEach(w=>hist(w.r===4?'★':'📦',`${cs.name} → ${fullName(w)}`,w.v0-one));const top=wins.reduce((a,w)=>w.v0>a.v0?w:a,wins[0]),tx=top.v0/Math.max(.01,one);if(isEpic(top,tx))showcase(top,tx);else dropSfx(best.r)}refreshGot();const cp1=isCus?null:collProg(cs);dropCtx={cs,one,had,cp0,cp1};n===1?showItem(wins[0],'drop'):showMulti(wins);dropCtx=null},fxOk()?480:60)}),intro)});
}
function showMulti(ws){lastMulti=ws;const here=pane==='cases';$('mmAgain').hidden=!here;$('mmSellAgain').hidden=!here;$('mmGrid').style.gridTemplateColumns=`repeat(${Math.min(5,ws.length)},minmax(0,1fr))`;$('mmAgain').textContent=`Otwórz ponownie ×${ws.length}`;$('mmSellAgain').textContent=`Sprzedaj i otwórz ponownie ×${ws.length}`;$('mmGrid').innerHTML=ws.map(w=>tile(w,`data-mid="${w.id}"`)).join('');{const t=ws.reduce((a,w)=>a+priceOf(w),0);countUp($('mmTot'),t,900);const c=dropCtx,d=c?t-c.one*ws.length:0;$('mmDif').innerHTML=c?`<span class="${d>=0?'up2':'dn2'}">${d>=0?'+':'−'}${fm(Math.abs(d))}</span>`+(c.had.filter(h=>!h).length&&c.cp1?`<span class="nw">Kolekcja ${c.cp1.have}/${c.cp1.total}</span>`:''):'';[...$('mmGrid').children].forEach((e,i)=>e.style.animationDelay=i*55+'ms')}$('m-multi').classList.add('on')}
$('mmGrid').addEventListener('click',e=>{const el=e.target.closest('[data-mid]');if(!el)return;const v=sellId(+el.dataset.mid);if(v){el.classList.add('sold');toast('Sprzedano za '+fm(v));rerender()}});
$('mmKeep').addEventListener('click',()=>$('m-multi').classList.remove('on'));
$('mmSell').addEventListener('click',()=>{let t=0;lastMulti.forEach(w=>t+=sellId(w.id));$('m-multi').classList.remove('on');toast('Sprzedano za '+fm(t));rerender()});
$('mmAgain').addEventListener('click',()=>{$('m-multi').classList.remove('on');$('openBtn').click()});
$('mmSellAgain').addEventListener('click',()=>{let t=0;lastMulti.forEach(w=>t+=sellId(w.id));$('m-multi').classList.remove('on');toast('Sprzedano za '+fm(t));rerender();setTimeout(()=>$('openBtn').click(),60)});

/* spacja = otwórz ponownie, Shift+spacja = sprzedaj i otwórz ponownie */
document.addEventListener('keydown',e=>{if(e.code!=='Space'&&e.key!==' ')return;const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
  if(pane!=='cases'||cur==null)return;e.preventDefault();if(e.repeat||spinning)return;
  if($('m-item').classList.contains('on')){const b=$('dActs').querySelector(e.shiftKey?'[data-a=sellagain]':'[data-a=again]');if(b)b.click();return}
  if($('m-multi').classList.contains('on')){$(e.shiftKey?'mmSellAgain':'mmAgain').click();return}
  if(document.querySelector('.modal.on'))return;$('openBtn').click()});

/* ===== okno przedmiotu ===== */
let shown=null;
function showItem(it,mode){
  shown=it;const v=priceOf(it),box=$('m-item');box.style.setProperty('--rc',RC[it.r]);
  $('dImg').innerHTML=`<img src="${esc(imgOf(it.n))}" alt="" ${IMGERR}>`;
  $('dRar').textContent=(mode==='win'?'🎉 Wygrana · ':'')+RN[it.r]+(it.src?` · ${SRCI[it.src.k]||''} ${SRCN[it.src.k]||''}${it.src.p!=null?' '+fmtP(it.src.p):''}`:'');$('dRar').style.color=RC[it.r];
  $('dName').innerHTML=(it.st?'<span class="st">StatTrak™</span> ':'')+(it.sv?'<span class="sv">Souvenir</span> ':'')+esc(it.n)+' '+varChip(it);
  $('dWear').textContent=it.w==='V'?(isSt(it.n)?'Naklejka':'Vanilla (bez floata)'):`${WFULL[it.w]} · float ${it.f.toFixed(6)}`;
  $('dPrice').innerHTML=fm(v)+(it.stk&&it.stk.length?` <small class="mute" style="font-size:13px">(w tym naklejki +${fm(stkBonus(it))})</small>`:'');{const c=dropCtx,x=c?v/Math.max(.01,c.one):0,m=[];if(c){m.push(`<span class="${v>=c.one?'up2':'dn2'}">${v>=c.one?'+':'−'}${fm(Math.abs(v-c.one))} · ×${x>=10?Math.round(x):x.toFixed(2).replace('.',',')}</span>`);if(!c.had[0]&&c.cp1)m.push('<span class="nw">Nowy w kolekcji</span>')}$('dMeta').innerHTML=m.join('')+(c&&c.cp1?`<div class="dcol"><small>Kolekcja <b>${c.cp1.have}/${c.cp1.total}</b></small><div class="xpbar"><i style="width:${c.cp0.have/c.cp0.total*100}%" data-w="${c.cp1.have/c.cp1.total*100}"></i></div></div>`:'');const b=$('dMeta').querySelector('[data-w]');if(b)setTimeout(()=>b.style.width=b.dataset.w+'%',450);box.classList.toggle('rv',mode==='drop'||mode==='win');box.dataset.t=RK(it.r);if((mode==='drop'||mode==='win')&&!(it.stk&&it.stk.length))countUp($('dPrice'),v,650);if(mode==='drop'&&RK(it.r)>=4)setTimeout(()=>{const r=$('dImg').getBoundingClientRect();FX.spark(r.left+r.width/2,r.top+r.height/2,RC[it.r],40,460)},120)}
  $('dStk').innerHTML=it.stk&&it.stk.length?it.stk.map(n=>`<span><img src="${esc(imgOf(n))}" alt="" ${IMGERR}><small>${esc(n.replace('Sticker | ',''))}</small></span>`).join(''):'';
  if(mode==='drop'&&pane!=='cases')mode='drop2';
  $('dActs').innerHTML=(mode==='drop'?'<button class="ghost" data-a="keep">Zachowaj</button><button class="ghost" data-a="again">Otwórz kolejną<kbd>spacja</kbd></button><button class="btn green" data-a="sellagain">Sprzedaj i otwórz ponownie<kbd>⇧+spacja</kbd></button>':`<button class="ghost" data-a="keep">${mode==='inv'?'Zamknij':'Zachowaj'}</button>`)+(isWpn(it.n)&&S.inv.includes(it)?`<button class="ghost" data-a="stk">Naklejki ${(it.stk||[]).length}/4</button>`:'')+`<button class="btn" data-a="sell">Sprzedaj ${fm(sellVal(it))}</button>`;
  box.classList.add('on');
}
$('dActs').addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='stk'){$('m-item').classList.remove('on');openStk(shown);return}
  $('m-item').classList.remove('on');
  if(a==='sell'){const v=sellId(shown.id);toast('Sprzedano za '+fm(v));rerender()}
  if(a==='again')$('openBtn').click();
  if(a==='sellagain'){const v=sellId(shown.id);toast('Sprzedano za '+fm(v));rerender();setTimeout(()=>$('openBtn').click(),60)}
});
function rerender(){renderTop();save();({fab:fRender,inv:renderInv,work:renderWork,casino:renderJack})[pane]?.()}

/* ===== ekwipunek ===== */
const SORTS=[['cena',(a,b)=>priceOf(b)-priceOf(a)],['rzadkość',(a,b)=>RK(b.r)-RK(a.r)||priceOf(b)-priceOf(a)],['najnowsze',(a,b)=>b.id-a.id]];let sortI=0;
const SORTS2=[['Cena ↓',(a,b)=>priceOf(b)-priceOf(a)],['Cena ↑',(a,b)=>priceOf(a)-priceOf(b)],['Rzadkość',(a,b)=>RK(b.r)-RK(a.r)||priceOf(b)-priceOf(a)],['Najnowsze',(a,b)=>b.id-a.id],['Nazwa',(a,b)=>a.n.localeCompare(b.n)||priceOf(b)-priceOf(a)]];
const INV={r:'all',k:'all',q:'',max:'',sel:new Set(),mode:false};
const kindIt=it=>isSt(it.n)?'stk':it.r===4?'kn':it.sv?'sv':it.st?'st':'w';
function invList(){const q=INV.q.toLowerCase().split(/\s+/).filter(Boolean),mx=parseFloat(String(INV.max).replace(',','.'));
  return S.inv.filter(it=>(INV.r==='all'||it.r===+INV.r)&&(INV.k==='all'||(INV.k==='st'?it.st:INV.k==='sv'?it.sv:kindIt(it)===INV.k))&&(!q.length||q.every(w=>fullName(it).toLowerCase().includes(w)))&&(!(mx>0)||priceOf(it)<=mx)).sort(SORTS2[sortI%SORTS2.length][1])}
function renderInv(){
  if(!D)return;const ids=new Set(S.inv.map(i=>i.id));INV.sel.forEach(id=>{if(!ids.has(id))INV.sel.delete(id)});
  const l=invList(),cnt={};S.inv.forEach(i=>cnt[i.r]=(cnt[i.r]||0)+1);
  $('invsum').textContent=`${S.inv.length} przedm. · ${fm(invVal())}`;$('sortBtn').textContent=SORTS2[sortI%SORTS2.length][0];
  $('invR').innerHTML=`<button class="ghost${INV.r==='all'?' on':''}" data-ir="all">Wszystkie</button>`+[5,6,0,1,2,3,4].filter(r=>cnt[r]).map(r=>`<button class="ghost${INV.r===String(r)?' on':''}" data-ir="${r}" style="border-left:3px solid ${RC[r]}">${RN[r].replace('★ Rzadki specjalny','★')} <span class="mute">${cnt[r]}</span></button>`).join('');
  const lv=l.reduce((a,i)=>a+priceOf(i),0),sv=[...INV.sel].reduce((a,id)=>{const i=S.inv.find(x=>x.id===id);return a+(i?priceOf(i):0)},0);
  $('invFsum').textContent=l.length===S.inv.length?'':`Pokazano ${l.length} · ${fm(lv)}`;
  $('selMode').classList.toggle('on',INV.mode);$('selMode').textContent=INV.mode?'Gotowe':'Zaznacz';
  $('sellSel').hidden=!INV.mode;$('sellSel').textContent=`Sprzedaj zaznaczone (${INV.sel.size}) ${fm(sv*sellK())} · −${Math.round((1-sellK())*1000)/10}%`;$('sellSel').disabled=!INV.sel.size;
  $('selAll').hidden=!INV.mode;
  $('sellVis').textContent=`Sprzedaj widoczne (${l.length}) ${fm(lv*sellK())} · −${Math.round((1-sellK())*1000)/10}% opłaty`;$('sellVis').title=`Wartość rynkowa ${fm(lv)}, sklep bierze ${Math.round((1-sellK())*1000)/10}% prowizji`;$('sellVis').disabled=!l.length;$('sellVis').dataset.arm='';
  $('inv').innerHTML=l.length?l.map(it=>tile(it,`data-id="${it.id}"`,true,INV.sel.has(it.id)?'sel':'')).join(''):`<div class="empty">${S.inv.length?'Nic nie pasuje do filtrów.':'Pusto. Otwórz pierwszą skrzynkę!'}</div>`;
}
$('sortBtn').addEventListener('click',()=>{sortI=(sortI+1)%SORTS2.length;renderInv()});
$('invR').addEventListener('click',e=>{const b=e.target.closest('[data-ir]');if(!b)return;INV.r=b.dataset.ir;renderInv()});
$('invK').addEventListener('change',e=>{INV.k=e.target.value;renderInv()});
$('invQ').addEventListener('input',e=>{INV.q=e.target.value;renderInv()});
$('invMax').addEventListener('input',e=>{INV.max=e.target.value;renderInv()});
$('fltB').addEventListener('click',()=>{const o=$('p-inv').classList.toggle('flt');$('fltB').classList.toggle('on',o)});$('selMode').addEventListener('click',()=>{INV.mode=!INV.mode;if(!INV.mode)INV.sel.clear();renderInv()});
$('selAll').addEventListener('click',()=>{const l=invList();const all=l.every(i=>INV.sel.has(i.id));l.forEach(i=>all?INV.sel.delete(i.id):INV.sel.add(i.id));renderInv()});
$('inv').addEventListener('click',e=>{const el=e.target.closest('[data-id]');if(!el)return;const id=+el.dataset.id;if(INV.mode){INV.sel.has(id)?INV.sel.delete(id):INV.sel.add(id);renderInv();return}const it=S.inv.find(x=>x.id===id);if(it)showItem(it,'inv')});
$('sellSel').addEventListener('click',()=>{let t=0,n=0;[...INV.sel].forEach(id=>{t+=sellId(id);n++});INV.sel.clear();toast(`Sprzedano ${n} przedm. za ${fm(t)}`);rerender()});
$('sellVis').addEventListener('click',e=>{const l=invList();if(!l.length)return;const b=e.target;if(!b.dataset.arm&&(l.some(i=>RK(i.r)>=5)||l.length>20)){b.dataset.arm=1;b.textContent=`Na pewno? ${l.length} przedm.${l.some(i=>i.r===4)?' (w tym ★!)':''} – dotknij jeszcze raz`;setTimeout(()=>{if(b.dataset.arm){b.dataset.arm='';renderInv()}},3500);return}
  let t=0;l.forEach(i=>t+=sellId(i.id));toast(`Sprzedano ${l.length} przedm. za ${fm(t)}`);rerender()});
$('sellBlue').addEventListener('click',()=>{let s=0;S.inv.filter(i=>RK(i.r)<=2).forEach(i=>s+=sellId(i.id));toast(s?'Sprzedano szare i niebieskie za '+fm(s):'Brak szarych i niebieskich przedmiotów');rerender()});

/* ===== warsztat: kontrakty ===== */
let wtab='con',conTier=0,conSel=[];
document.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',()=>{if(upBusy)return;wtab=b.dataset.w;document.querySelectorAll('[data-w]').forEach(x=>x.classList.toggle('on',x===b));$('w-con').hidden=wtab!=='con';$('w-upg').hidden=wtab!=='upg';renderWork()}));
function renderWork(){if(!D)return;wtab==='con'?renderCon():renderUpg()}
const NEXT={5:6,6:0,0:1,1:2,2:3,3:4},CTIERS=[5,6,0,1,2,3];
const conNeed=()=>conTier===3?5:10;
function renderCon(){
  const ids=new Set(S.inv.map(i=>i.id));conSel=conSel.filter(id=>ids.has(id));
  $('conTiers').innerHTML=CTIERS.map(t=>`<button class="ghost${t===conTier?' on':''}" data-t="${t}" style="border-left:3px solid ${RC[t]}">${RN[t]} → ${t===3?'★':RN[NEXT[t]]}</button>`).join('');
  const sel=conSel.map(id=>S.inv.find(i=>i.id===id)),n=conNeed(),st=sel[0]?.st;
  $('conTitle').textContent=`${sel.length}/${n} · ${RN[conTier]} → ${conTier===3?'★ nóż / rękawice':RN[NEXT[conTier]]}`;
  $('conVal').textContent='Wkład: '+fm(sel.reduce((a,i)=>a+priceOf(i),0));
  $('conSlots').style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;
  $('conSlots').innerHTML=Array.from({length:n},(_,k)=>sel[k]?`<div class="f" style="--rc:${RC[sel[k].r]}"><img src="${esc(imgOf(sel[k].n))}" alt="" ${IMGERR}></div>`:'<div></div>').join('');
  $('conGo').disabled=sel.length!==n;{const k=conMaxN();$('conMax').textContent=`Maks (${k})`;$('conMax').disabled=!k}
  const pool=S.inv.filter(i=>i.r===conTier&&!isSt(i.n)&&!i.sv).sort((a,b)=>priceOf(a)-priceOf(b));
  $('conInv').innerHTML=pool.length?pool.map(it=>{const s=conSel.includes(it.id),ok=s||(sel.length<n&&(st===undefined||it.st===st));return tile(it,`data-cid="${it.id}"`,true,s?'sel':ok?'':'dim')}).join(''):`<div class="empty">Nie masz skinów ${RN[conTier]}${conTier>=5?' (wypadają z Kolekcji – zakładka 🗂️ w Skrzynkach; pamiątek Souvenir nie da się wrzucić do kontraktu, jak w CS2)':''}. Otwórz kilka skrzynek!</div>`;
  const outs=conOutcomes(sel);
  $('conOuts').innerHTML=outs.length?outs.map(o=>`<div style="--rc:${RC[o.r]}"><img src="${esc(imgOf(o.n))}" alt="" ${IMGERR}><span>${o.st?'ST ':''}${esc(o.n)}${o.w!=='V'?' ('+o.w+')':''}</span><b>${fm(o.v)}</b><span class="mute">${(o.p*100).toFixed(1)}%</span></div>`).join('')+`<div style="--rc:var(--gold);display:block"><b>Średnio: ${fm(outs.reduce((a,o)=>a+o.p*o.v,0))}</b></div>`:'<div class="mute" style="border:0;display:block">Dodaj skiny do kontraktu.</div>';
}
function conOutcomes(sel){
  if(!sel.length)return[];const t=sel[0].r,res=new Map();
  const avg=sel.reduce((a,i)=>{const sk=D.skins[i.n];return a+(sk.max>sk.min&&i.f!=null?(i.f-sk.min)/(sk.max-sk.min):0)},0)/sel.length;
  const st=sel.every(i=>i.st);
  for(const it of sel){
    const cs=(COLL[it.n]||[]).filter(ci=>D.cases[ci].kind!=='custom'&&(t===3?D.cases[ci].rare:D.cases[ci].items.filter(x=>D.skins[x].r===NEXT[t])).length);
    for(const ci of cs){const c=D.cases[ci],outs=t===3?c.rare:c.items.filter(x=>D.skins[x].r===NEXT[t]);
      for(const o of outs){const p=1/sel.length/cs.length/outs.length;res.set(o,(res.get(o)||0)+p)}}
  }
  const tot=[...res.values()].reduce((a,b)=>a+b,0)||1;
  return [...res.entries()].map(([n,p])=>{const sk=D.skins[n];const f=vanilla(n)?null:sk.min+avg*(sk.max-sk.min);const it={n,w:f==null?'V':wearOf(f),f,st:st&&!!sk.st,r:sk.r};return {...it,p:p/tot,v:priceOf(it)}}).sort((a,b)=>b.v-a.v);
}
$('conTiers').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;conTier=+b.dataset.t;conSel=[];renderCon()});
$('conInv').addEventListener('click',e=>{const el=e.target.closest('[data-cid]');if(!el||el.classList.contains('dim'))return;const id=+el.dataset.cid,i=conSel.indexOf(id);if(i>=0)conSel.splice(i,1);else if(conSel.length<conNeed())conSel.push(id);renderCon()});
$('conClear').addEventListener('click',()=>{conSel=[];renderCon()});
$('conAuto').addEventListener('click',()=>{const n=conNeed(),cand=S.inv.filter(i=>i.r===conTier&&!isSt(i.n)&&!i.sv);
  let st=conSel.length?S.inv.find(i=>i.id===conSel[0]).st:(cand.filter(i=>!i.st).length>=n?false:cand.filter(i=>i.st).length>=n?true:false);
  cand.filter(i=>i.st===st&&!conSel.includes(i.id)).sort((a,b)=>priceOf(a)-priceOf(b)).forEach(i=>{if(conSel.length<n)conSel.push(i.id)});
  if(conSel.length<n)toast(`Masz za mało pasujących skinów (${conSel.length}/${n})`);renderCon()});
function conRun(sel){const outs=conOutcomes(sel);let x=Math.random(),pick=outs[outs.length-1];for(const o of outs){x-=o.p;if(x<=0){pick=o;break}}
  takeInv(sel.map(i=>i.id));const it=addInv({n:pick.n,w:pick.w,f:pick.f,st:pick.st,r:pick.r,src:{k:'con',p:pick.p*100}});hist('📜','Kontrakt → '+fullName(it),it.v0-sel.reduce((a,i)=>a+priceOf(i),0));
  S.st.contracts++;addXp(30);mis('con');ach('con');if(it.r===4){ach('conK');S.st.conK++}dropAch(it);
  {const x=it.v0/Math.max(.01,sel.reduce((a,i)=>a+priceOf(i),0));if(x>=5&&it.v0>=10)announce(`📜 Kontrakt ×${Math.round(x)} → `+fullName(it),it.r,it.v0)}return it}
function conMaxN(){const n=conNeed(),c=S.inv.filter(i=>i.r===conTier&&!isSt(i.n)&&!i.sv);return Math.floor(c.filter(i=>!i.st).length/n)+Math.floor(c.filter(i=>i.st).length/n)}
$('conMax').addEventListener('click',()=>{const n=conNeed(),k=conMaxN();if(!k){toast(`Potrzebujesz min. ${n} skinów ${RN[conTier]} (bez Souvenir)`);return}
  const b=$('conMax');if(!b.dataset.arm){b.dataset.arm=1;b.textContent=`Na pewno? ${k} kontrakt. z najtańszych – dotknij jeszcze raz`;setTimeout(()=>{b.dataset.arm='';renderCon()},3500);return}b.dataset.arm='';
  conSel=[];const res=[];let inV=0;
  for(const st of [false,true]){let pool=S.inv.filter(i=>i.r===conTier&&!isSt(i.n)&&!i.sv&&i.st===st).sort((a,b)=>priceOf(a)-priceOf(b));
    while(pool.length>=n){const sel=pool.splice(0,n);inV+=sel.reduce((a,i)=>a+priceOf(i),0);res.push(conRun(sel))}}
  save();renderTop();renderCon();const outV=res.reduce((a,i)=>a+priceOf(i),0);
  toast(`📜 ${res.length} kontraktów: wkład ${fm(inV)} → ${fm(outV)}`,3500);showMulti(res);{const top=res.reduce((a,i)=>i.v0>a.v0?i:a,res[0]),tx=top.v0/Math.max(.01,inV/res.length);if(isEpic(top,tx))showcase(top,tx)}});
let conBusy=false;
$('conGo').addEventListener('click',()=>{
  if(conBusy)return;const sel=conSel.map(id=>S.inv.find(i=>i.id===id));if(sel.length!==conNeed()||sel.some(x=>!x))return;
  conBusy=true;$('conGo').disabled=true;const sl=$('conSlots');sl.classList.add('signing');sfx('open');
  setTimeout(()=>{sl.classList.remove('signing');conBusy=false;$('conGo').disabled=false;
  const outs=conOutcomes(sel);let x=Math.random(),pick=outs[outs.length-1];for(const o of outs){x-=o.p;if(x<=0){pick=o;break}}
  takeInv(conSel);conSel=[];
  const it=addInv({n:pick.n,w:pick.w,f:pick.f,st:pick.st,r:pick.r,src:{k:'con',p:pick.p*100}});hist('📜','Kontrakt → '+fullName(it),it.v0-sel.reduce((a,i)=>a+priceOf(i),0));{const tx=it.v0/Math.max(.01,sel.reduce((a,i)=>a+priceOf(i),0));if(isEpic(it,tx))showcase(it,tx);else dropSfx(it.r)}
  S.st.contracts++;addXp(30);mis('con');ach('con');if(it.r===4){ach('conK');S.st.conK++}dropAch(it);
  {const x=it.v0/Math.max(.01,sel.reduce((a,i)=>a+priceOf(i),0));if(x>=5&&it.v0>=10)announce(`📜 Kontrakt ×${Math.round(x)} → `+fullName(it),it.r,it.v0)}
  save();renderTop();renderCon();showItem(it,'win');
  },1100);
});

/* ===== warsztat: upgrader ===== */
let upSel=[],upTarget=null,upBusy=false,needleDeg=0;
const upV=()=>upSel.reduce((a,id)=>{const i=S.inv.find(x=>x.id===id);return a+(i?priceOf(i):0)},0);
const UPF=()=>.85+.006*sk('h1'),UPMAX=.65;
const upChance=()=>upTarget&&upV()>0?Math.min(UPMAX,upV()/upTarget.v*UPF()):0;
function renderUpg(){
  const lk=myR()<2;$('upLock').hidden=!lk;$('upMain').hidden=lk;if(lk){$('upLockD').textContent=`Upgrader odblokujesz przy randze ${RANKS[2][0]} – skompletuj 2 pojemniki (masz ${cdN()}).`;return}
  const ids=new Set(S.inv.map(i=>i.id));upSel=upSel.filter(id=>ids.has(id));
  const V=upV();$('upVal').textContent=fm(V);
  const s=S.inv.slice().sort((a,b)=>priceOf(b)-priceOf(a));
  $('upInv').innerHTML=s.length?s.map(it=>tile(it,`data-uid="${it.id}"`,true,upSel.includes(it.id)?'sel':'')).join(''):'<div class="empty">Brak skinów.</div>';
  renderTargets();
}
let upWant=50,upAuto=true;
function renderTargets(){
  const V=upV(),q=$('upSearch').value.trim().toLowerCase(),T=V*UPF()/(upWant/100);
  $('upRange').value=upWant;$('upMul').textContent=V>0?'×'+(T/V).toFixed(2).replace('.',','):'×'+(UPF()/(upWant/100)).toFixed(2).replace('.',',');
  document.querySelectorAll('#upPre [data-p]').forEach(b=>b.classList.toggle('on',+b.dataset.p===upWant));
  let list=[];
  if(V>0){list=CANDS.filter(c=>c.v>V*1.02&&(!q||c.n.toLowerCase().includes(q))).map(c=>({c,d:Math.abs(Math.log(c.v/T))})).sort((a,b)=>a.d-b.d).slice(0,60);
    if(upAuto||!upTarget||upTarget.v<=V*1.02)upTarget=list[0]?list[0].c:null;list=list.map(x=>x.c).sort((a,b)=>a.v-b.v)}
  else upTarget=null;
  $('upTargets').innerHTML=V>0?(list.length?list.map(c=>`<button data-k="${CANDS.indexOf(c)}" class="${upTarget===c?'on':''}" style="--rc:${RC[c.r]}"><img src="${esc(imgOf(c.n))}" alt="" loading="lazy" ${IMGERR}><span>${c.st?'<span class="st">ST</span> ':''}${esc(c.n)}${c.w!=='V'?' ('+c.w+')':''}</span><b>${fm(c.v)} · ${(Math.min(UPMAX,V/c.v*UPF())*100).toFixed(c.v>V*9?1:0)}%</b></button>`).join(''):'<span class="mute">Brak pasujących celów.</span>'):'<span class="mute">Najpierw wybierz skiny po lewej, potem ustaw szansę suwakiem.</span>';
  {const a=upSel.map(id=>S.inv.find(i=>i.id===id)).filter(Boolean).sort((x,y)=>priceOf(y)-priceOf(x)),c=upTarget,card=(im,t,v,r)=>`<div class="uv" style="--rc:${r}">${im?`<img src="${esc(im)}" alt="" ${IMGERR}>`:'<i>?</i>'}<small>${t}</small><b>${v}</b></div>`;$('upVs').innerHTML=card(a[0]&&imgOf(a[0].n),a.length?(a.length>1?a.length+' skiny':esc(a[0].n)):'Wybierz skiny',a.length?fm(V):'',a[0]?RC[a[0].r]:'#7583A1')+`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>`+card(c&&imgOf(c.n),c?esc(c.n)+(c.w!=='V'?' · '+c.w:''):'Cel',c?fm(c.v):'',c?RC[c.r]:'#7583A1')}
  const ch=upChance();$('upChance').textContent=(Math.round(ch*1000)/10).toString().replace('.',',')+'%';$('gArc').setAttribute('stroke-dasharray',`${(ch>0?ch:upWant/100)*264} 264`);$('gArc').style.opacity=ch>0?1:.35;{const a=((ch>0?ch:upWant/100)*360-90)*Math.PI/180;$('gKnob').setAttribute('cx',50+42*Math.cos(a));$('gKnob').setAttribute('cy',50+42*Math.sin(a))}
  $('upGo').disabled=!upTarget||upBusy;
  const sel=$('upTargets').querySelector('.on');if(sel&&upAuto){const l=$('upTargets');l.scrollTop=sel.offsetTop-l.offsetTop-l.clientHeight/2+20};
}
$('upRange').addEventListener('input',()=>{if(upBusy)return;upWant=+$('upRange').value;upAuto=true;renderTargets()});
{const g=document.querySelector('#w-upg .gauge');let drag=false;const setA=e=>{const r=g.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;let a=Math.atan2(x,-y)*180/Math.PI;if(a<0)a+=360;const p=Math.max(1,Math.min(Math.round(UPMAX*100),Math.round(a/3.6)));if(p!==upWant){upWant=p;upAuto=true;renderTargets();sfx('tick')}};
  g.addEventListener('pointerdown',e=>{if(upBusy)return;drag=true;g.setPointerCapture(e.pointerId);g.classList.add('drag');setA(e)});g.addEventListener('pointermove',e=>{if(drag&&!upBusy)setA(e)});
  const end=()=>{drag=false;g.classList.remove('drag')};g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end)}
$('upPre').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b||upBusy)return;upWant=+b.dataset.p;upAuto=true;renderTargets()});
$('upInv').addEventListener('click',e=>{if(upBusy)return;const el=e.target.closest('[data-uid]');if(!el)return;const id=+el.dataset.uid,i=upSel.indexOf(id);if(i>=0)upSel.splice(i,1);else if(upSel.length<6)upSel.push(id);else toast('Maksymalnie 6 skinów');upAuto=true;renderUpg()});
$('upTargets').addEventListener('click',e=>{if(upBusy)return;const b=e.target.closest('[data-k]');if(!b)return;upTarget=CANDS[+b.dataset.k];upAuto=false;renderTargets()});
$('upSearch').addEventListener('input',()=>{upAuto=true;renderTargets()});
$('upGo').addEventListener('click',()=>{
  if(upBusy||!upTarget)return;const ch=upChance(),tg=upTarget;if(!ch)return;
  upBusy=true;$('upGo').disabled=true;const lost=takeInv(upSel);upSel=[];save();renderTop();
  const roll=Math.random(),win=roll<ch;
  // pozycja zatrzymania: wygrana = wewnątrz zielonego łuku (0..ch), przegrana = poza nim
  const stop=win?roll:(ch+(1-ch)*((roll-ch)/(1-ch)));needleDeg+=1800+((stop*360)-(needleDeg%360)+360)%360;
  const nd=$('gNeedle'),gg=document.querySelector('#w-upg .gauge');gg.classList.remove('uw','ul');gg.classList.add('spin');$('upRes').textContent='';
  nd.style.transformBox='view-box';nd.style.transformOrigin='50px 50px';nd.style.transition='transform 3.6s cubic-bezier(.12,.82,.16,1)';nd.style.transform=`rotate(${needleDeg}deg)`;
  {let last=-1;const t0=performance.now();const tk=()=>{const el=performance.now()-t0;if(el>3600)return;const m=new DOMMatrixReadOnly(getComputedStyle(nd).transform),a=(Math.atan2(m.b,m.a)*180/Math.PI+360)%360,seg=Math.floor(a/15);if(seg!==last){if(last>=0)sfx('tick');last=seg}requestAnimationFrame(tk)};requestAnimationFrame(tk)}
  setTimeout(()=>{gg.classList.remove('spin');gg.classList.add(win?'uw':'ul');$('upRes').textContent=win?'WYGRANA!':'PUDŁO';if(!win){gg.classList.add('shk');setTimeout(()=>gg.classList.remove('shk'),500)}else burst(gg,'#3ddc84');setTimeout(()=>{gg.classList.remove('uw','ul');$('upRes').textContent=''},2600)},3650);
  S.st.upgrades++;S.st[win?'upW':'upL']++;addXp(15);mis('upg');
  setTimeout(()=>{upBusy=false;
    {const lv0=lost.reduce((a,i)=>a+priceOf(i),0);if(win)hist('⬆️',`Upgrade ${Math.round(ch*100)}% → ${tg.n}`,(tg.v||0)-lv0);else hist('⬆️',`Upgrade ${Math.round(ch*100)}% nie wszedł`,-lv0);if(!win)sfx('lose')}
    if(win){const it=withSrc({k:'upg',p:ch*100},()=>addInv(mkItem(tg.n,floatIn(tg.n,tg.w),tg.st)));{const lv1=lost.reduce((a,i)=>a+priceOf(i),0),tx=it.v0/Math.max(.01,lv1);if(isEpic(it,tx))showcase(it,tx);else sfx('win')}ach('upg');if(ch<.1)ach('upgL');if(ch<=.2&&it.v0>=5)announce(`⬆️ Upgrade ${Math.round(ch*100)}% → ${fullName(it)}`,it.r,it.v0);showItem(it,'win')}
    else{const lv=lost.reduce((a,i)=>a+priceOf(i),0);toast(`Nie udało się 😢 Straciłeś ${fm(lv)}`,3000);if(lv>=250)announce(`💀 Upgrade ${Math.round(ch*100)}% nie wszedł: −${fm(lv)}`,5,lv)}
    upTarget=null;upAuto=true;save();renderTop();renderUpg()},3900);
});

/* ===== kasyno ===== */
let ctab='crash';
document.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>{if(cr.state==='run'||bj.state!=='idle'){toast('Poczekaj na koniec rundy');return}ctab=b.dataset.c;document.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',x===b));['crash','rou','jack','bj','bt','cf','mn'].forEach(k=>$('c-'+k).hidden=k!==ctab);if(ctab==='jack')renderJack();if(ctab==='bt')btRender();if(ctab==='cf')cfRender();renderCLock()}));
const CUNL={crash:[1000,'📈 Crash'],rou:[2500,'🎡 Ruletka'],bj:[5000,'🃏 Blackjack'],jack:[10000,'💰 Jackpot']};
function renderCLock(){S.unl=S.unl||{};if(!CUNL[ctab]){$('cLock').hidden=true;return}const lk=!S.unl[ctab],[pr,nm]=CUNL[ctab];$('cLock').hidden=!lk;$('c-'+ctab).hidden=lk;
  if(lk){$('cLockT').textContent=`${nm} jest zablokowany`;$('cLockD').textContent=`Zapłać raz ${fm(pr)}, żeby odblokować tę grę na zawsze.`;$('cLockB').textContent=`🔓 Odblokuj za ${fm(pr)}`;$('cLockB').disabled=S.money<pr}}
$('cLockB').addEventListener('click',()=>{const [pr,nm]=CUNL[ctab];if(S.unl[ctab])return;if(!pay(pr)){toast(`Potrzebujesz ${fm(pr)}`);return}S.unl[ctab]=1;for(let k=0;k<10;k++)setTimeout(spark,k*60);toast(`🔓 ${nm} odblokowany!`,2600);save();renderTop();renderCLock();if(ctab==='jack')renderJack()});
const betXp=v=>{S.st.casIn=r2(S.st.casIn+v);addXp(Math.min(40,2+v))};

/* crash */
const cr={state:'idle',bet:0,cp:1,t0:0,cashed:false,hist:[]};
const crM=t=>Math.exp(0.0001*t);
function crDraw(m,el){const mm=Math.max(2,m),pts=[];for(let k=0;k<=40;k++){const t=el*k/40,v=crM(t);pts.push(`${(k/40*86).toFixed(2)},${(94-(v-1)/(mm-1)*74).toFixed(2)}`)}$('crLine').setAttribute('points',pts.join(' '));$('crArea').setAttribute('points',`0,100 ${pts.join(' ')} 86,100`);const y=94-(m-1)/(mm-1)*74,bx=$('crRk');bx.style.top=y+'%';bx.style.setProperty('--a',(m<2?12+(m-1)*30:Math.min(58,42+Math.log(m)*7))+'deg');const cc=m>=10?'#FF7AB8':m>=5?'#BBA6FF':m>=2?'#FFC95C':'#6FE3A2';document.querySelector('#c-crash .crash').style.setProperty('--cc',cc);$('crMult').style.fontSize=''}
function crHist(){$('crHist').innerHTML=cr.hist.map(v=>`<span style="color:${v>=2?'var(--green)':v>=1.5?'var(--gold)':'var(--red)'}">${v.toFixed(2)}×</span>`).join('')}
function crCash(at){if(cr.cashed)return;cr.cashed=true;const w=r2(cr.bet*at*(1+.006*sk('h3')));hist('🚀',`Crash: wypłata ${at.toFixed(2)}×`,w-cr.bet);sfx('win');flashEl(document.querySelector('#c-crash .crash'),true);burst(document.querySelector('#c-crash .crash'),'#3ddc84');addMoney(w);S.st.casOut=r2(S.st.casOut+w);S.st.crBest=Math.max(S.st.crBest,at);if(at>=2)mis('crash2');if(w>cr.bet)mis('cwin');$('crGo').textContent=`Wypłacono ${at.toFixed(2)}× (+${fm(w)})`;$('crGo').disabled=true;toast(`💸 +${fm(w)}`);if(at>=10)ach('cr10');if(at>=10&&w>=5)announce(`🚀 Crash ${at.toFixed(2)}× (+${fm(w)})`,3,w);renderTop();save()}
function crLoop(){if(cr.state!=='run')return;const el=performance.now()-cr.t0,m=crM(el);
  if(m>=cr.cp){cr.state='idle';{const bx=document.querySelector('#c-crash .crash'),q=$('crRk').getBoundingClientRect();bx.classList.remove('fly');bx.classList.add('bang');sfx('boom');vib(40);FX.spark(q.left+q.width/2,q.top+q.height/2,'#FF7A5C',50,520);FX.spark(q.left+q.width/2,q.top+q.height/2,'#FFC95C',26,340)}$('crMult').textContent=cr.cp.toFixed(2)+'×';$('crMult').style.color='var(--red)';$('crLine').setAttribute('stroke','#FF3B30');cr.hist.unshift(cr.cp);cr.hist.length=Math.min(cr.hist.length,12);crHist();
    if(!cr.cashed){hist('🚀',`Crash wybuchł na ${cr.cp.toFixed(2)}×`,-cr.bet);insure(cr.bet);sfx('lose');flashEl(document.querySelector('#c-crash .crash'),false);toast(`💥 Rozbił się na ${cr.cp.toFixed(2)}× – stracone ${fm(cr.bet)}`,2500);if(cr.bet>=250)announce(`💀 Crash wybuchł na ${cr.cp.toFixed(2)}×: −${fm(cr.bet)}`,5,cr.bet)}
    setTimeout(()=>{if(cr.state==='idle'){$('crGo').textContent='Postaw';$('crGo').disabled=false;$('crGo').classList.add('green')}},1200);save();return}
  $('crMult').textContent=m.toFixed(2)+'×';crDraw(m,el);
  const auto=+$('crAuto').value;if(!cr.cashed&&auto>=1.01&&m>=auto)crCash(auto);
  requestAnimationFrame(crLoop)}
$('crGo').addEventListener('click',()=>{
  if(cr.state==='run'){if(!cr.cashed)crCash(crM(performance.now()-cr.t0));return}
  const bet=r2(+$('crBet').value);if(!(bet>=.01)){toast('Podaj stawkę');return}if(!pay(bet)){toast('Za mało kasy');return}
  cr.bet=bet;cr.cashed=false;cr.cp=Math.max(1,Math.floor(95/(1-Math.random()))/100);cr.t0=performance.now();cr.state='run';{const bx=document.querySelector('#c-crash .crash');bx.classList.remove('bang');bx.classList.add('fly')}
  S.st.bets++;betXp(bet);renderTop();save();
  $('crMult').style.color='';$('crLine').setAttribute('stroke','#34C759');$('crGo').textContent='Wypłać';$('crGo').classList.remove('green');
  requestAnimationFrame(crLoop)});
crHist();

/* ruletka – kręci się sama co 22,5 s, wynik wspólny dla wszystkich (z numeru rundy) */
const SEQ=[0,1,8,2,9,3,10,4,11,5,12,6,13,7,14],col=n=>n===0?'g':n<=7?'r':'b';
const R_CYC=22500,R_BET=15000;
let rBets={r:0,g:0,b:0},rBusy=false,rOth={r:0,g:0,b:0},rIdx=-1,rDone=-1,rSpinning=false;const rHist=[];
const rTile=n=>`<div class="rt ${col(n)}">${n}</div>`;
$('rStrip').innerHTML=Array.from({length:8},()=>SEQ.map(rTile).join('')).join('');
const rNum=idx=>{let h=2166136261;const s='rou'+idx;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)%15};
const rTot=()=>r2(rBets.r+rBets.g+rBets.b);
let rouDoc=null,rSyncT=0;
const rReal=()=>{const idx=Math.floor(NOW()/R_CYC);if(!rouDoc||rouDoc.idx!==idx)return [];return Object.entries(rouDoc.bets||{}).filter(([u])=>u!==G.uid).map(([u,b])=>({uid:u,...b}))};
function rSync(){clearTimeout(rSyncT);rSyncT=setTimeout(()=>{if(!G.net||!G.net.tx)return;const idx=Math.floor(NOW()/R_CYC),mine={n:String(S.nick||'?').slice(0,16),r:rBets.r,g:rBets.g,b:rBets.b},has=rTot()>0;
  G.net.tx('rou','cur',cur=>{const bets=cur&&cur.idx===idx?{...(cur.bets||{})}:{};if(has)bets[G.uid]=mine;else delete bets[G.uid];return {idx,bets}}).catch(()=>{})},250)}
function rRender(){const k={r:'rbR',g:'rbG',b:'rbB'},rp=rReal();for(const c in k){const pl=rp.reduce((a,p)=>a+(+p[c]||0),0);$(k[c]).textContent=`Ty ${fm(rBets[c])} · wszyscy ${fm(rBets[c]+rOth[c]+pl)}`}
  const me=rTot()?[{n:(S.nick||'Ty')+' (ty)',r:rBets.r,g:rBets.g,b:rBets.b,me:1}]:[],all=[...me,...rp];
  $('rPl').innerHTML=all.length?'<b class="mute" style="font-size:12px">Gracze w tej rundzie</b>'+all.map(p=>`<span class="rpl${p.me?' me':''}"><b class="rtag">GRACZ</b> ${esc(p.n)}${p.r?` <i class="cr">${fm(p.r)}</i>`:''}${p.g?` <i class="cg">${fm(p.g)}</i>`:''}${p.b?` <i class="cb">${fm(p.b)}</i>`:''}</span>`).join(''):'<span class="mute" style="font-size:12px">Nikt z graczy nie obstawił jeszcze tej rundy</span>';
  $('rHist').innerHTML=rHist.map(n=>`<span style="background:${col(n)==='r'?'#c0392b':col(n)==='g'?'#2fbf6c':'#2c3140'}">${n}</span>`).join('')}
function rPay(n,bets,silent){const tot=r2(bets.r+bets.g+bets.b);if(!tot)return;const c=col(n),w=r2(bets[c]*(c==='g'?14:2)*(1+.006*sk('h3')));hist('🎡',`Ruletka: wypadło ${n}`,w-tot);if(w<tot)insure(tot-w,silent);if(!silent){sfx(w>tot?'win':'lose');flashEl($('c-rou'),w>tot);if(w>tot)burst($('c-rou'),c==='g'?'#3ddc84':'#f0b93a')}if(c==='g'&&bets.g)S.st.rouG++;
  if(w){addMoney(w);S.st.casOut=r2(S.st.casOut+w);if(w>tot)mis('cwin');if(!silent)toast(`🎉 Wypadło ${n} – wygrywasz ${fm(w)}`,2600);if(c==='g')ach('green');if(c==='g'&&w>=5)announce(`🎡 Ruletka: ${c==='g'?'zielone':'trafienie'} (+${fm(w)})`,c==='g'?4:2,w)}
  else{if(!silent)toast(`Wypadło ${n} – tym razem nic`,2200);if(tot>=250)announce(`💀 Ruletka: wypadło ${n}, −${fm(tot)}`,5,tot)}renderTop()}
document.querySelector('.bets').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;
  if(NOW()%R_CYC>R_BET-400){toast('Zakłady zamknięte – poczekaj na następną rundę');return}
  const a=r2(+$('rAmt').value);if(!(a>=.01))return;if(!pay(a)){toast('Za mało kasy');return}
  if(!rTot()){S.st.bets++;mis('rou')}betXp(a);rBets[b.dataset.b]=r2(rBets[b.dataset.b]+a);S.rpend={idx:Math.floor(NOW()/R_CYC),b:{...rBets}};save();rRender();renderTop();rSync()});
$('rClear').addEventListener('click',()=>{if(NOW()%R_CYC>R_BET-400||!rTot())return;addMoney(rTot());rBets={r:0,g:0,b:0};S.rpend=null;save();rRender();renderTop();rSync()});
function rTick(){const now=NOW(),idx=Math.floor(now/R_CYC),t=now%R_CYC;
  if(idx!==rIdx){rIdx=idx;rOth={r:0,g:0,b:0};if(!rHist.length){for(let k=1;k<=12;k++)rHist.push(rNum(idx-k))}rRender()}
  if(t<R_BET){if(Math.random()<.18){const c=Math.random()<.07?'g':Math.random()<.5?'r':'b';rOth[c]=r2(rOth[c]+Math.exp(Math.random()*6)/4)}
    const sec=Math.ceil((R_BET-t)/1000);$('rStat').textContent=`⏱️ Zakłady: ${sec} s`;$('rStat').className='rstat'+(sec<=3?' hot':'');if(pane==='casino'&&ctab==='rou')rRender()}
  else if(rDone!==idx){rDone=idx;const n=rNum(idx),bets={...rBets};rBets={r:0,g:0,b:0};S.rpend=null;save();
    $('rStat').textContent='🎡 Losowanie…';$('rStat').className='rstat';rSpinning=true;
    const fin=()=>{rSpinning=false;rHist.unshift(n);rHist.length=Math.min(rHist.length,14);rPay(n,bets,false);rRender();$('rStat').textContent=`Wypadło ${n}`;save()};
    if(pane==='casino'&&ctab==='rou'&&!document.hidden)spinStrip($('rStrip'),68,SEQ.length*6+SEQ.indexOf(n),4500,fin);else setTimeout(fin,100)}}
// zakład z przeładowania strony – rozlicz po fakcie (wynik zależy tylko od numeru rundy)
if(S.rpend&&S.rpend.idx!=null){const p=S.rpend,now=NOW(),cur=Math.floor(now/R_CYC);if(cur>p.idx||(now%R_CYC)>=R_BET){setTimeout(()=>{rPay(rNum(p.idx),p.b,false);S.rpend=null;save()},1500)}else{rBets={...p.b}}}
setInterval(rTick,250);

/* jackpot – wspólny dla wszystkich: boty liczone identycznie u każdego gracza (z numeru rundy), wpłaty graczy zapisane w bazie */
const BOTS=['DonejtZa2zl','Sub_od_Babci','Mod_z_Banem','Kapitan_Lag','PanPing999','Ziomek_z_Czatu','Hejterek_PL','KlipNaYT','KEKW_Krzysiek','Pog_Pawel','Zbysiu_z_Raidu','WujekSamoZlo','TataStreamera','MamaWolaNaObiad','Ziemniak_Esport','Sebix_ze_Szczecina','Karyna_GG','Janusz_Biznesu','Grazyna_Gamba','Bombel_420','Kuzyn_Mariusza','StreamSnajper','Kebab_po_Streamie','Wasaty_Mod','Dzban_z_Lobby','Kocur_AFK','Bigos_Gaming','Pierogi_Pro','Szwagier_na_Prime','TikTokowy_Typ','Gimbus_2009','Boomer_z_Neostrady','Pan_z_Biedry','Zbyszek_z_Osiedla','Ferdek_z_Kanapy','Wiedzmin_z_Balut','Lurker_Lucjan','Emotka_Monka','Jasiu_Spamer','Pan_Od_Donejtow','Raid_Rafal','Klikbajt_Kuba','Hype_Train_Henryk','Subathon_Stefan','Czat_Wyciszony','Banan_za_Spam','Gamba_Gienek','Patus_z_Discorda'];
const WHALE='Maciek_Kurierzyna 🚚';
const PCOL=['#4b9bff','#f0b93a','#b86bff','#3ddc84','#ff6fb1','#5fe0d6','#c9d1dc','#ff9f43','#7f8cff','#a3e048'];
const JMAX=50,JPER=10,J_SPIN=5000,J_GAP=11000,JEP=Date.parse('2026-12-10T19:00:00Z');
let jSel=[],jBusy=false;
const JR=[{n:'Mała',min:0,max:10,lo:.1,hi:10},{n:'Średnia',min:0,max:100,lo:1,hi:100},{n:'Duża',min:0,max:1000,lo:10,hi:1000},{n:'Wielka',min:0,max:5000,lo:50,hi:5000},{n:'Mega',min:0,max:10000,lo:100,hi:10000},{n:'High roller',min:0,max:25000,lo:250,hi:25000},{n:'Bez limitu',min:0,max:1e12,lo:1000,hi:150000}];
const rLim=x=>x.max>=1e11?'bez limitu':'do '+fm(x.max).replace(',00','');
if((S.jroom||0)>=JR.length)S.jroom=0;
const room=()=>JR[S.jroom||0];
const hs=str=>{let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const mb32=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const JDOC={},JC={},JPLAN={},JHIST={},jSpun={};
function candAt(target,r){let lo=0,hi=CANDS.length-1;while(lo<hi){const m=(lo+hi)>>1;if(CANDS[m].v<target)lo=m+1;else hi=m}return CANDS[Math.max(0,Math.min(CANDS.length-1,lo+Math.floor((r()-.5)*16)))]}
function seedItem(c,r){const sk=D.skins[c.n];let f=null;if(c.w!=='V'){const i=WORD.indexOf(c.w);let lo=Math.max(WLO[i],sk.min),hi=Math.min(WHI[i],sk.max);if(lo>=hi){lo=sk.min;hi=sk.max}f=lo+r()*(hi-lo)}return {n:c.n,w:c.w,f,st:!!c.st,r:sk.r}}
function botPlan(ri,rid){const k=ri+':'+rid;if(JPLAN[k])return JPLAN[k];const R=JR[ri],r=mb32(hs('jb'+k)),names=BOTS.slice();
  for(let i=names.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[names[i],names[j]]=[names[j],names[i]]}
  const out=[];let t=1200+r()*3000;const wAt=r()<.4?Math.floor(r()*Math.min(10,names.length)):-1;names.forEach((nm,ix)=>{const whale=ix===wAt,cnt=whale?3+Math.floor(r()*4):1+Math.floor(r()*(r()<.8?4:7)),tv=whale?R.hi*(.75+r()*.25):Math.exp(Math.log(R.lo)+r()*(Math.log(R.hi)-Math.log(R.lo))),items=[];for(let j=0;j<cnt;j++)items.push(seedItem(candAt(tv/cnt,r),r));out.push({name:whale?WHALE:nm,bot:true,whale,at:t,items});t+=1500+r()*5500});
  const ks=Object.keys(JPLAN);if(ks.length>80)delete JPLAN[ks[0]];return JPLAN[k]=out}
function jState(ri,R){const ev=[...botPlan(ri,R.rid).map(b=>({...b,at:R.start+b.at})),...(R.pl||[]).map(p=>({name:p.nick,uid:p.uid,real:true,at:p.at,items:p.items||[],v0:p.v}))].sort((a,b)=>a.at-b.at);
  const parts=[];let n=0,drawAt=null,ci=0;for(const e of ev){const items=e.items.slice(0,JMAX-n);if(!items.length)break;n+=items.length;
    parts.push({...e,me:e.uid&&e.uid===G.uid,items,v:e.real&&e.v0!=null&&items.length===e.items.length?e.v0:items.reduce((a,i)=>a+priceOf(i),0),col:e.uid===G.uid?'#ff5a3c':e.whale?'#f0b93a':PCOL[ci++%PCOL.length]});if(n>=JMAX){drawAt=e.at;break}}
  return {parts,drawAt}}
function jCur(ri){const now=NOW(),d=JDOC[ri];let c=JC[ri];
  if(!c||(d&&d.rid>c.R.rid)||(d&&d.rid===c.R.rid&&d!==c.d)){const R=d&&d.rid!=null?{rid:d.rid,start:d.start,pl:d.pl||[]}:(c?c.R:{rid:0,start:JEP,pl:[]});if(d&&d.rid===R.rid)R.pl=d.pl||[];c=JC[ri]={R,d,st:jState(ri,R)}}
  let g=0;while(c.st.drawAt!=null&&now>=c.st.drawAt+J_GAP&&g++<3000){JHIST[ri+':'+c.R.rid]=c;const R={rid:c.R.rid+1,start:c.st.drawAt+J_GAP,pl:d&&d.rid===c.R.rid+1?(d.pl||[]):[]};c=JC[ri]={R,d,st:jState(ri,R)}}
  const ks=Object.keys(JHIST);if(ks.length>40)delete JHIST[ks[0]];return c}
const jPh=c=>{const now=NOW(),a=c.st.drawAt;return a==null||now<a?'open':now<a+J_SPIN?'spin':'done'};
const jVis=c=>{const now=NOW();return c.st.parts.filter(p=>p.at<=now)};
const jItems=ps=>ps.reduce((a,p)=>a+p.items.length,0),jPot=ps=>ps.reduce((a,p)=>a+p.v,0);
function jWin(ri,c){const d=JDOC[ri];if(d&&d.rid===c.R.rid&&d.res){const w=c.st.parts.find(p=>p.name===d.res.name&&(!d.res.uid||p.uid===d.res.uid));if(w)return w}
  const P=jPot(c.st.parts),r=mb32(hs('jw'+ri+':'+c.R.rid));let x=r()*P;for(const p of c.st.parts){x-=p.v;if(x<=0)return p}return c.st.parts[c.st.parts.length-1]}
function jTick(){if(!CANDS.length)return;const now=NOW();
  JR.forEach((R,ri)=>{const c=jCur(ri),ph=jPh(c),d=JDOC[ri];
    // zapisz wynik w bazie, gdy w rundzie są prawdziwi gracze (wszyscy widzą ten sam wynik)
    if(ph!=='open'&&d&&d.rid===c.R.rid&&!d.res&&(d.pl||[]).length&&G.net&&G.net.tx&&!c.resW){c.resW=1;const w=jWin(ri,c);G.net.tx('jack',String(ri),cur=>cur&&cur.rid===c.R.rid&&!cur.res?{...cur,res:{name:w.name,uid:w.uid||null}}:undefined).catch(()=>{})}
    if(ph==='spin'&&ri===(S.jroom||0)&&pane==='casino'&&ctab==='jack'&&!document.hidden&&!jSpun[ri+':'+c.R.rid]){jSpun[ri+':'+c.R.rid]=1;jSpin(ri,c)}});
  jResolve();if(pane==='casino'&&ctab==='jack')jRender()}
function jSpin(ri,c){const win=jWin(ri,c),ps=c.st.parts,P=jPot(ps);jBusy=true;
  const pick=()=>{let y=Math.random()*P;for(const p of ps){y-=p.v;if(y<=0)return p}return ps[0]};
  $('jStrip').innerHTML=Array.from({length:50},(_,i)=>i===42?win:pick()).map(p=>`<div class="jtile${p.real?' real':''}" style="background:${p.col}">${p.real?'⭐ ':''}${esc(p.name)}</div>`).join('');
  spinStrip($('jStrip'),90,42,4600,()=>{jBusy=false})}
// rozliczenie mojej wpłaty (także po przeładowaniu strony)
function jResolve(){const jl=S.jlive;if(!jl)return;if(jl.rid==null){if(Array.isArray(jl.items))S.inv.push(...jl.items);S.jlive=null;save();return}
  const c0=jCur(jl.ri);let c=c0.R.rid===jl.rid?c0:JHIST[jl.ri+':'+jl.rid];
  if(!c){if(c0.R.rid<jl.rid)return;c={R:{rid:jl.rid,start:jl.start,pl:[jl.entry]},st:jState(jl.ri,{rid:jl.rid,start:jl.start,pl:[jl.entry]})}}
  if(c.st.drawAt==null||NOW()<c.st.drawAt+J_SPIN)return;
  const me=c.st.parts.find(p=>p.uid===G.uid);S.jlive=null;const R=JR[jl.ri];
  if(!me){S.inv.push(...jl.items);toast('↩️ Pula zapełniła się przed twoją wpłatą – skiny wróciły do ekwipunku',3500);save();renderTop();return}
  const win=jWin(jl.ri,c),P=jPot(c.st.parts);
  if(win.uid===G.uid){const others=c.st.parts.filter(p=>p!==me).flatMap(p=>p.items.map(i=>mkItem(i.n,i.f,i.st))).sort((a,b)=>priceOf(a)-priceOf(b));let fee=0;const keep=[];
    for(const i of others){const v=priceOf(i);if(fee+v<=P*Math.max(.02,.05-.006*sk('h1')))fee+=v;else keep.push(i)}
    S.inv.push(...jl.items);withSrc({k:'jack',p:me.v/Math.max(.01,P)*100},()=>keep.forEach(addInv));const won=keep.reduce((a,i)=>a+priceOf(i),0)+me.v;S.st.jackW++;hist('💰',`Jackpot ${R.n}: wygrana`,won-me.v);sfx('win');flashEl($('c-jack'),true);burst($('c-jack'),'#f0b93a',40);S.st.casOut=r2(S.st.casOut+won);ach('jack');mis('cwin');
    msg('💰','Wygrałeś jackpot!',`${R.n}: pula ${fm(P)} – twoja szansa była ${(me.v/P*100).toFixed(1)}%. Dostajesz skiny warte ${fm(won)} (kasyno wzięło ${fm(fee)}).`);if(P/me.v>=5&&P>=10)announce(`💰 Jackpot ×${Math.round(P/me.v)}: ${fm(P)} (${(me.v/P*100).toFixed(1)}% szans)`,3,P)}
  else{hist('💰',`Jackpot ${R.n}: przegrana`,-me.v);sfx('lose');flashEl($('c-jack'),false);toast(`${R.n}: pulę ${fm(P)} wygrał ${win.real?'⭐ ':''}${win.name} 😢`,3500);if(me.v>=250)announce(`💀 Przegrał ${fm(me.v)} w jackpocie (${(me.v/P*100).toFixed(0)}% szans)`,5,me.v)}
  save();renderTop();if(pane==='casino'&&ctab==='jack')renderJack()}
function jRender(){if(!CANDS.length)return;const ri=S.jroom||0,c=jCur(ri),ph=jPh(c),vis=ph==='open'?jVis(c):c.st.parts,P=jPot(vis),n=jItems(vis);
  $('jRooms').innerHTML=JR.map((x,i)=>{const q=jCur(i),qp=jPh(q),qv=qp==='open'?jVis(q):q.st.parts,real=qv.filter(p=>p.real).length,mine=qv.some(p=>p.me);
    return `<button class="ghost${ri===i?' on':''}${real?' hasreal':''}" data-jr="${i}">${x.n} <span class="mute">${rLim(x)}</span><small class="jrl">${fm(jPot(qv))} · ${qp==='open'?jItems(qv)+'/'+JMAX:'losuje'}${real?` · 👥 ${real}`:''}${mine?' · ⭐ ty':''}</small></button>`}).join('');
  $('jPot').textContent=fm(P);$('jCnt').textContent=`${n}/${JMAX} skinów · ${vis.length} graczy`;
  const left=JMAX-n,win=ph==='done'?jWin(ri,c):null;
  $('jTimer').textContent=ph==='spin'?'Losowanie…':ph==='done'?`🏆 ${win.real?'⭐ ':''}${win.name}`:`Zostało ${left} miejsc`;$('jTimer').className='big'+(ph==='open'&&left<=8?' hot':'');
  $('jBar').innerHTML=P?vis.map(p=>`<i style="flex:${p.v};background:${p.col}"></i>`).join(''):'';
  $('jPlayers').innerHTML=vis.length?vis.slice().sort((a,b)=>(!!b.real-!!a.real)||(b.v-a.v)).map(p=>`<div class="${p.me?'me ':''}${p.real?'real':''}${p.whale?' whale':''}${win&&win===p?' win':''}"><i style="background:${p.col}"></i><span>${p.real?'<b class="rtag">GRACZ</b> ':'🤖 '}${esc(p.name)}${p.me?' (ty)':''} · ${p.items.length} skin.</span><b>${fm(p.v)}</b><span class="mute">${P?(p.v/P*100).toFixed(1):0}%</span></div>`).join(''):'<span class="mute">Pusta pula – wrzuć skiny jako pierwszy. Każdy wpłaca raz na rundę, maks. 10 skinów. Losowanie startuje przy 50 skinach – wrzuć ostatnie i zasnajp boty! Rundy są wspólne dla wszystkich graczy. Kasyno bierze 5%.</span>';
  const me=vis.some(p=>p.me)||(S.jlive&&S.jlive.ri===ri&&S.jlive.rid===c.R.rid);
  $('jGo').disabled=ph!=='open'||me;$('jGo').textContent=ph!=='open'?'Runda się kończy…':me?'✓ Jesteś w tej rundzie':left<=8?`🎯 Snajp! (${left} miejsc)`:'Dołącz do rundy'}
function renderJack(){if(!D)return;const ids=new Set(S.inv.map(i=>i.id));jSel=jSel.filter(id=>ids.has(id));
  const s=S.inv.slice().sort((a,b)=>priceOf(b)-priceOf(a));
  $('jInv').innerHTML=s.length?s.map(it=>tile(it,`data-jid="${it.id}"`,true,jSel.includes(it.id)?'sel':'')).join(''):'<div class="empty">Brak skinów do wrzucenia.</div>';
  const V=jSel.reduce((a,id)=>a+priceOf(S.inv.find(i=>i.id===id)),0),R=room();$('jVal').textContent=`${jSel.length} skin. · ${fm(V)} · wpłata ${rLim(R)}`;$('jVal').style.color=V&&(V<R.min||V>R.max)?'var(--red)':'';jRender()}
$('jAll').addEventListener('click',()=>{const R=room(),c=jCur(S.jroom||0),cap=Math.min(JPER,JMAX-jItems(jVis(c)));let tot=0;jSel=[];S.inv.slice().sort((a,b)=>priceOf(b)-priceOf(a)).forEach(it=>{const v=priceOf(it);if(jSel.length<cap&&tot+v<=R.max){jSel.push(it.id);tot+=v}});if(!jSel.length){toast('Brak skinów mieszczących się w limicie pokoju');return}toast(`🔥 ALL IN: ${jSel.length} skinów za ${fm(tot)}`);renderJack()});
$('jRooms').addEventListener('click',e=>{const b=e.target.closest('[data-jr]');if(!b||jBusy)return;S.jroom=+b.dataset.jr;jSel=[];renderJack()});
$('jInv').addEventListener('click',e=>{const el=e.target.closest('[data-jid]');if(!el)return;const id=+el.dataset.jid,i=jSel.indexOf(id);if(i>=0)jSel.splice(i,1);else if(jSel.length<JPER)jSel.push(id);renderJack()});
$('jGo').addEventListener('click',()=>{const ri=S.jroom||0,R=JR[ri],c=jCur(ri);if(jPh(c)!=='open')return;
  if(!G.net||!G.net.tx){toast('Jackpot wymaga połączenia z internetem');return}
  if(S.jlive){toast('Masz już wpłatę w trwającej rundzie – poczekaj na wynik',3000);return}
  if(c.R.pl.some(p=>p.uid===G.uid)){toast(`Już jesteś w tej rundzie – jedna wpłata na rundę`,3000);return}
  const free=JMAX-jItems(jVis(c));if(jSel.length>free){toast(`W puli zostało miejsca na ${free} skin.`);return}
  const mine=takeInv(jSel),V=r2(mine.reduce((a,i)=>a+priceOf(i),0));
  if(!mine.length||V<.1||V<R.min||V>R.max){S.inv.push(...mine);toast(!mine.length||V<.1?'Wybierz skiny warte łącznie min. $0,10':`W pokoju „${R.n}” wpłata musi być ${rLim(R)}`,2800);renderJack();return}
  jSel=[];const entry={uid:G.uid,nick:String(S.nick||'?').slice(0,16),items:mine.map(i=>({n:i.n,w:i.w,f:i.f==null?null:i.f,st:!!i.st,r:i.r})),v:V,at:NOW()};
  const rid=c.R.rid,start=c.R.start;S.jlive={ri,rid,start,items:mine,entry};save();renderTop();renderJack();$('jGo').disabled=true;
  G.net.tx('jack',String(ri),cur=>{if(cur&&cur.rid>rid)return undefined;const base=cur&&cur.rid===rid?cur:{rid,start,pl:[],res:null};if((base.pl||[]).some(p=>p.uid===G.uid)||(base.pl||[]).length>=12||base.res)return undefined;return {rid,start,pl:[...(base.pl||[]),entry],res:null}})
    .then(()=>{S.st.bets++;mis('jack');betXp(V);const left=JMAX-jItems(jVis(jCur(ri)));toast(left<=0?`🎯 Snajp! Domknąłeś pulę – losowanie!`:`✅ Wpłacono ${fm(V)} – zostało ${left} miejsc`,2600);save();jRender()})
    .catch(e=>{S.inv.push(...mine);S.jlive=null;save();toast(G.txMsg(e,'Nie udało się dołączyć – runda się zmieniła, spróbuj jeszcze raz'),3500);renderJack()})});
setInterval(()=>{if(D)jTick()},500);
/* ===== skin battle – 2–4 graczy (lub boty) otwiera te same skrzynki, najwyższa suma zabiera wszystko ===== */
const BT_RD=5500,BT_TTL=30*60000;let BTL=[],btViewId=null,btSel=[],btSize=2,btInvU=null,btSeen={},btKey='',btSpin={};
const tms=x=>x&&x.toMillis?x.toMillis():(+x||0);
const btCase=n=>D.cases.find(c=>c.name===n&&c.kind!=='custom');
const btCases=()=>D.cases.filter(c=>c.kind!=='custom'&&unlocked(c)).sort((a,b)=>(a.price+keyOf(a))-(b.price+keyOf(b)));
const btPrice=ns=>r2(ns.reduce((a,n)=>{const c=btCase(n);return a+(c?c.price+keyOf(c):0)},0));
function rollSeeded(cs,r){let od;if(kindOf(cs)==='case'){const o=ODDS.slice();if(!cs.rare.length)o[4]=0;od=o.map((p,t)=>({t,p})).filter(x=>x.p>0)}
  else{const ts=[...new Set(cs.items.map(n=>D.skins[n].r))].sort((a,b)=>RK(a)-RK(b)),w=ts.map((t,k)=>Math.pow(.2,k)),sm=w.reduce((a,c)=>a+c,0);od=ts.map((t,k)=>({t,p:w[k]/sm*100}))}
  let x=r()*od.reduce((a,c)=>a+c.p,0),t=od[od.length-1].t;for(const o of od){x-=o.p;if(x<0){t=o.t;break}}
  const pool=t===4?cs.rare:cs.items.filter(n=>D.skins[n].r===t),list=pool.length?pool:cs.items,n=list[Math.floor(r()*list.length)],sk=D.skins[n];
  let w='V',f=null;if(!isNW(n)){f=sk.min+r()*(sk.max-sk.min);w=wearOf(f)}const it={n,w,f,st:kindOf(cs)==='case'&&!!sk.st&&r()<.1,r:sk.r};if(kindOf(cs)==='souvenir'&&sk.v)it.sv=true;return it}
function btRes(b){if(b._r)return b._r;const out=b.slots.map((s,si)=>b.cases.map((cn,k)=>{const cs=btCase(cn);return cs?rollSeeded(cs,mb32(hs(b.seed+':'+si+':'+k))):null}));
  const tot=out.map(col=>col.reduce((a,i)=>a+(i?priceOf(i):0),0)),best=Math.max(...tot),ties=tot.map((v,i)=>v===best?i:-1).filter(i=>i>=0);
  return b._r={out,tot,win:ties.length>1?ties[Math.floor(mb32(hs(b.seed+':tie'))()*ties.length)]:ties[0]}}
const btEnd=b=>tms(b.started)+b.cases.length*BT_RD+600;
const btOpen=b=>b.status==='open'&&NOW()-tms(b.t||NOW())<BT_TTL;
const btIn=b=>b.slots.some(s=>s&&s.uid===G.uid);const btStartSeen={};
function btCheck(){if(!D)return;const now=NOW();S.bpaid=S.bpaid||{};S.bclaim=S.bclaim||{};let ch=false;
  for(const b of BTL){
    if(S.bpaid[b.id]&&(b.status==='cancel'||(b.status==='open'&&!btOpen(b)))){addMoney(S.bpaid[b.id]);toast(`↩️ Battle anulowany – zwrot ${fm(S.bpaid[b.id])}`,3000);delete S.bpaid[b.id];ch=true}
    if(b.status==='run'&&now>=btEnd(b)&&btIn(b)&&!S.bclaim[b.id]){const R=btRes(b),mi=b.slots.findIndex(s=>s&&s.uid===G.uid);S.bclaim[b.id]=NOW();delete S.bpaid[b.id];ch=true;S.st.btP=(S.st.btP||0)+1;
      if(R.win===mi){const all0=R.out.flat().filter(Boolean).map(i=>mkItem(i.n,i.f,i.st,i.sv)).sort((a,b)=>priceOf(a)-priceOf(b)),P=all0.reduce((a,i)=>a+priceOf(i),0);let fee=0;const all=[];for(const i of all0){const pv=priceOf(i);if(fee+pv<=P*.1&&all0.length-all.length>1)fee+=pv;else all.push(i)}withSrc({k:'bt',p:100/b.size},()=>all.forEach(i=>addInv(i)));const v=all.reduce((a,i)=>a+priceOf(i),0);S.st.btW=(S.st.btW||0)+1;S.st.casOut=r2(S.st.casOut+v);mis('cwin');
        hist('⚔️',`Battle ${b.size}-os.: wygrana`,v-b.price);sfx('win');flashEl($('c-bt'),true);burst($('c-bt'),'#f0b93a',40);msg('⚔️','Wygrałeś battle!',`Zabierasz ${all.length} dropów wartych ${fm(v)} (wkład ${fm(b.price)}, kasyno wzięło ${fm(fee)}).`);if(v/b.price>=3&&v>=10)announce(`⚔️ Battle ×${(v/b.price).toFixed(1)} (${b.size}-os.)`,3,v)}
      else{const w=b.slots[R.win];hist('⚔️',`Battle ${b.size}-os.: przegrana`,-b.price);sfx('lose');flashEl($('c-bt'),false);toast(`⚔️ Battle wygrał ${w.bot?'🤖 ':'⭐ '}${w.nick} (${fm(R.tot[R.win])})`,3500);if(b.price>=250)announce(`💀 Przegrał battle za ${fm(b.price)}`,5,b.price)}}
    if(b.status==='run'&&btIn(b)&&now<btEnd(b)-1500&&!btStartSeen[b.id]){btStartSeen[b.id]=1;if(btViewId!==b.id){if(pane==='casino'&&!document.querySelector('.modal.on')){btViewId=b.id;btGoTab()}else{toast('⚔️ Twój battle startuje – dotknij, żeby oglądać',6000);$('toast').onclick=()=>{btViewId=b.id;btGoTab();$('toast').classList.remove('on')}}}}
    if(btOpen(b)&&b.inv===G.uid&&!btIn(b)&&!btSeen[b.id]){btSeen[b.id]=1;if(!document.querySelector('.modal.on')){$('chT').textContent=`${b.hostNick} wyzywa cię na battle!`;$('chD').textContent=`${b.cases.length} skrzyn. · ${b.size} graczy · wkład ${fm(b.price)}`;$('chYes').dataset.id=b.id;$('m-chal').classList.add('on')}else toast(`⚔️ ${b.hostNick} wyzywa cię na battle – zajrzyj do Kasyna`,4000)}}
  const ks=Object.keys(S.bclaim);if(ks.length>150)ks.sort((a,b)=>S.bclaim[a]-S.bclaim[b]).slice(0,ks.length-150).forEach(k=>delete S.bclaim[k]);
  const inv=BTL.filter(b=>btOpen(b)&&b.inv===G.uid&&!btIn(b)).length;$('casDot').classList.toggle('on',inv>0);
  if(ch){save();renderTop()}}
$('chNo').addEventListener('click',()=>$('m-chal').classList.remove('on'));
$('chYes').addEventListener('click',()=>{$('m-chal').classList.remove('on');const b=BTL.find(x=>x.id===$('chYes').dataset.id);if(b){btJoin(b)}});
const BT_LVL=10;
function btJoin(b){if(!G.net||!G.net.tx){toast('Battle wymaga internetu');return}if(S.lvl<BT_LVL){toast(`Battle odblokujesz na poziomie ${BT_LVL}`,3000);return}{const lk=b.cases.map(btCase).filter(c=>c&&!unlocked(c));if(lk.length){toast(`Nie masz jeszcze odblokowanych skrzynek z tego battle (${lk[0].name}) – zdobądź wyższą rangę`,3500);return}}if(btIn(b)){btViewId=b.id;btGoTab();return}if(!btOpen(b)){toast('Ten battle już się zaczął albo wygasł');return}
  if(!pay(b.price)){toast(`Wkład to ${fm(b.price)} – za mało kasy`);return}renderTop();S.bpaid=S.bpaid||{};S.bpaid[b.id]=b.price;save();
  G.net.tx('battles',b.id,cur=>{if(!cur||cur.status!=='open'||cur.slots.some(s=>s&&s.uid===G.uid))return undefined;const sl=cur.slots.slice(),i=sl.findIndex(s=>!s);if(i<0)return undefined;
      sl[i]={uid:G.uid,nick:String(S.nick||'?').slice(0,16),bot:false};const full=sl.every(Boolean);return {...cur,slots:sl,status:full?'run':'open',started:full?NOW():0}})
    .then(()=>{S.st.bets++;mis('cwin',0);btViewId=b.id;btGoTab();toast('⚔️ Dołączyłeś do battle',2200)})
    .catch(e=>{addMoney(b.price);delete S.bpaid[b.id];save();renderTop();toast(G.txMsg(e,'Nie udało się dołączyć – ktoś był szybszy'),3500)})}
function btBots(b){if(b.host!==G.uid||!btOpen(b))return;G.net.tx('battles',b.id,cur=>{if(!cur||cur.status!=='open')return undefined;const used=new Set(cur.slots.filter(Boolean).map(s=>s.nick)),r=mb32(hs(cur.seed+':bots')),names=BOTS.filter(n=>!used.has(n));
    const sl=cur.slots.map(s=>s||{uid:'bot',nick:names.splice(Math.floor(r()*names.length),1)[0]||'bot',bot:true});return {...cur,slots:sl,status:'run',started:NOW()}}).catch(e=>toast(G.txMsg(e,'Nie udało się wystartować'),3500))}
function btCancel(b){if(b.host!==G.uid||b.status!=='open')return;G.net.tx('battles',b.id,cur=>cur&&cur.status==='open'?{...cur,status:'cancel'}:undefined).then(()=>{btViewId=null;btRender()}).catch(()=>{})}
function btGoTab(){if(pane!=='casino')document.querySelector('#rail [data-p=casino]').click();const t=document.querySelector('[data-c=bt]');if(t&&ctab!=='bt')t.click();else btRender()}
const slotH=(s,b,i,R)=>s?`<span class="bslot${s.bot?' bot':' real'}${s.uid===G.uid?' me':''}${R&&R.win===i&&NOW()>=btEnd(b)?' win':''}">${s.bot?'🤖':'<b class="rtag">GRACZ</b>'} ${esc(s.nick)}${s.uid===G.uid?' (ty)':''}</span>`:'<span class="bslot empty">wolne miejsce</span>';
function btRender(){if(!D)return;const b=btViewId&&BTL.find(x=>x.id===btViewId);
  if(b&&b.status!=='cancel'){$('btLobby').hidden=true;$('btView').hidden=false;btRenderView(b);return}
  btViewId=null;$('btLobby').hidden=false;$('btView').hidden=true;btKey='';
  const now=NOW(),list=BTL.filter(x=>btOpen(x)||(x.status==='run'&&now<btEnd(x)+10*60000)).sort((a,b)=>(b.inv===G.uid)-(a.inv===G.uid)||(btOpen(b)-btOpen(a)));
  $('btList').innerHTML=list.length?list.map(x=>{const run=x.status==='run',live=run&&now<btEnd(x),R=run?btRes(x):null,ich=btOpen(x)&&x.inv===G.uid&&!btIn(x);
    return `<div class="btc${ich?' chal':''}${btIn(x)?' mine':''}"><div class="btcases">${x.cases.slice(0,6).map(n=>{const c=btCase(n);return c?`<img src="${esc(IMG(c.img))}" alt="" ${IMGERR}>`:''}).join('')}${x.cases.length>6?`<span>+${x.cases.length-6}</span>`:''}</div>
      <div class="btinfo">${ich?'<b style="color:var(--gold)">⚔️ Wyzwanie dla ciebie!</b> ':''}<b>${x.cases.length} skrz. · ${fm(x.price)}</b> <span class="mute">od ${esc(x.hostNick)}${x.inv&&!ich?' · wyzwanie dla '+esc(x.invNick||'?'):''}</span><div class="bslots">${x.slots.map((s,i)=>slotH(s,x,i,R)).join('')}</div></div>
      <div class="btact">${btOpen(x)&&!btIn(x)?`<button class="btn" data-bj="${x.id}">Dołącz ${fm(x.price)}</button>`:''}${btOpen(x)&&x.host===G.uid?`<button class="btn green" data-bb="${x.id}">🤖 Boty i start</button><button class="ghost" data-bc="${x.id}">Anuluj</button>`:''}<button class="ghost" data-bv="${x.id}">${live?'👁️ Oglądaj na żywo':run?'Wyniki':'Podgląd'}</button></div></div>`}).join(''):'<div class="empty">Brak otwartych battli – stwórz pierwszy! Możesz grać z botami albo wyzwać znajomego.</div>'}
$('btList').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const id=t.dataset.bj||t.dataset.bb||t.dataset.bc||t.dataset.bv,b=BTL.find(x=>x.id===id);if(!b)return;
  if(t.dataset.bj)btJoin(b);else if(t.dataset.bb){btBots(b);btViewId=b.id;btRender()}else if(t.dataset.bc)btCancel(b);else{btViewId=b.id;btRender()}});
function btRenderView(b){const now=NOW(),run=b.status==='run',N=b.cases.length,st=tms(b.started),k=run?Math.min(N,Math.floor((now-st)/BT_RD)):-1,done=run&&now>=btEnd(b),R=run?btRes(b):null;
  const key=b.id+':'+b.status+':'+k+':'+done+':'+b.slots.map(s=>s?s.nick:'-').join(',');
  if(key!==btKey){btKey=key;
    const head=`<div class="row2" style="justify-content:space-between;margin-bottom:6px"><button class="ghost" id="btBack">← Lobby</button><b>${N} skrzyn. · wkład ${fm(b.price)} · pula ${fm(b.price*b.size)}</b>${b.status==='open'&&b.host===G.uid?`<span><button class="btn green" id="btStart">Dopełnij botami i start</button> <button class="ghost" id="btCnc">Anuluj</button></span>`:''}</div>
      <div class="btrounds">${b.cases.map((n,i)=>{const c=btCase(n);return `<div class="${i===k&&!done?'cur':i<k||done?'past':''}"><img src="${esc(c?IMG(c.img):'')}" alt="" ${IMGERR}><small>${i+1}</small></div>`}).join('')}</div>`;
    const cols=b.slots.map((s,i)=>{const items=R?R.out[i].slice(0,done?N:Math.max(0,k)):[],tot=items.reduce((a,x)=>a+(x?priceOf(x):0),0);
      return `<div class="bcol${R&&done&&R.win===i?' win':''}${s&&s.uid===G.uid?' me':''}">${slotH(s,b,i,R)}<div class="btot">${fm(tot)}</div>${run&&!done&&k<N?`<div class="roul btroul"><div class="strip" id="bts${i}"></div></div>`:''}<div class="bitems">${items.slice().reverse().map(x=>x?tile(x,'',true):'').join('')}</div></div>`}).join('');
    const foot=b.status==='open'?`<p class="mute" style="text-align:center">Czekamy na graczy (${b.slots.filter(Boolean).length}/${b.size})…${b.host===G.uid?' Możesz dopełnić wolne miejsca botami.':''}</p>`:done?`<div class="bwin">🏆 ${b.slots[R.win].bot?'🤖 ':'⭐ '}${esc(b.slots[R.win].nick)} wygrywa ${fm(R.out.flat().reduce((a,x)=>a+(x?priceOf(x):0),0))}!</div>`:'';
    $('btView').innerHTML=head+`<div class="bcols" style="grid-template-columns:repeat(${b.size},minmax(0,1fr))">${cols}</div>`+foot;
    if(run&&!done&&k<N){const cs=btCase(b.cases[k]),left=st+(k+1)*BT_RD-now;b.slots.forEach((s,i)=>{const el=$('bts'+i);if(!el||!cs)return;const win=R.out[i][k];el.innerHTML=Array.from({length:34},(_,j)=>tile(j===28?win:roll(cs),'',false)).join('');spinStrip(el,0,28,Math.max(600,Math.min(4300,left-900)),()=>{})})}}}
$('btView').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const b=BTL.find(x=>x.id===btViewId);if(t.id==='btBack'){btViewId=null;btRender()}else if(t.id==='btStart'&&b)btBots(b);else if(t.id==='btCnc'&&b)btCancel(b)});
setInterval(()=>{if(!D)return;btCheck();if(pane==='casino'&&ctab==='bt'){btViewId?btRender():null}},500);
// tworzenie
function btPickRender(){const cs=btCases();$('btPick').innerHTML=cs.map(c=>`<button data-bn="${esc(c.name)}"><img src="${esc(IMG(c.img))}" alt="" loading="lazy" ${IMGERR}><span>${esc(c.name)}</span><b>${fm(c.price+keyOf(c))}</b></button>`).join('');
  $('btSelL').innerHTML=btSel.length?btSel.map((n,i)=>{const c=btCase(n);return `<button data-bd="${i}" title="Usuń"><img src="${esc(c?IMG(c.img):'')}" alt="" ${IMGERR}><small>${i+1}. ${esc(n)}</small></button>`}).join(''):'<p class="mute">Dotknij skrzynki po lewej, żeby dodać rundę (maks. 10).</p>';
  document.querySelectorAll('#btSize button').forEach(x=>x.classList.toggle('on',+x.dataset.s===btSize));
  const pr=btPrice(btSel);$('btSum').innerHTML=btSel.length?`Wkład każdego gracza: <b style="font-size:18px">${fm(pr)}</b><br>Pula: ${fm(pr*btSize)} · wygrywa najwyższa suma dropów`:'';$('btGo').textContent=btSel.length?`Stwórz za ${fm(pr)}`:'Stwórz'}
function btNew(inv){if(!D)return;if(S.lvl<BT_LVL){toast(`Battle odblokujesz na poziomie ${BT_LVL} (${RANKS[rankI(BT_LVL)][0]})`,3000);return}if(!G.net||!G.net.add){toast('Battle wymaga internetu');return}btSel=[];btSize=2;btInvU=inv||null;
  const ps=(G.rank||[]).filter(p=>p.id!==G.uid);$('btInvSel').innerHTML='<option value="">— nikogo, otwarty battle —</option>'+ps.map(p=>`<option value="${esc(p.id)}"${p.id===btInvU?' selected':''}>${esc(p.nick)}</option>`).join('');
  btPickRender();$('m-bt').classList.add('on')}
$('btNew').addEventListener('click',()=>btNew());
$('btPick').addEventListener('click',e=>{const b=e.target.closest('[data-bn]');if(!b)return;if(btSel.length>=10){toast('Maksymalnie 10 rund');return}btSel.push(b.dataset.bn);btPickRender()});
$('btSelL').addEventListener('click',e=>{const b=e.target.closest('[data-bd]');if(!b)return;btSel.splice(+b.dataset.bd,1);btPickRender()});
$('btSize').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;btSize=+b.dataset.s;btPickRender()});
$('btX').addEventListener('click',()=>$('m-bt').classList.remove('on'));
$('btGo').addEventListener('click',()=>{if(!btSel.length){toast('Dodaj co najmniej jedną skrzynkę');return}const pr=btPrice(btSel);if(!pay(pr)){toast(`Wkład to ${fm(pr)} – za mało kasy`);return}renderTop();
  const iv=$('btInvSel').value||null,ivp=(G.rank||[]).find(p=>p.id===iv);$('btGo').disabled=true;
  G.net.add('battles',{host:G.uid,hostNick:String(S.nick||'?').slice(0,16),cases:btSel.slice(),size:btSize,slots:[{uid:G.uid,nick:String(S.nick||'?').slice(0,16),bot:false},...Array(btSize-1).fill(null)],status:'open',seed:Math.floor(Math.random()*2e9),price:pr,inv:iv,invNick:ivp?String(ivp.nick).slice(0,16):null,started:0})
    .then(id=>{S.bpaid=S.bpaid||{};S.bpaid[id]=pr;S.st.bets++;save();$('m-bt').classList.remove('on');btViewId=id;btGoTab();toast(iv?`⚔️ Wyzwanie wysłane do ${ivp?ivp.nick:'gracza'}`:'⚔️ Battle utworzony – czekamy na graczy',3000)})
    .catch(e=>{addMoney(pr);save();renderTop();toast(G.txMsg(e,'Nie udało się utworzyć battle: '+(e&&e.code||e)),3500)}).finally(()=>{$('btGo').disabled=false})});

/* ===== warianty i ceny stanów ===== */
function wearRows(n){const sk=D.skins[n];
  if(isNW(n))return [[isSt(n)?'Naklejka':'Vanilla','—',sk.p.V,sk.s&&sk.s.V]];
  return WORD.map((w,i)=>[w,i]).filter(([w,i])=>WLO[i]<sk.max&&WHI[i]>sk.min).map(([w,i])=>[WFULL[w]+' ('+w+')',`${Math.max(WLO[i],sk.min).toFixed(2)}–${Math.min(WHI[i],sk.max).toFixed(2)}`,sk.p[w],sk.s?sk.s[w]:sk.v?sk.v[w]:null]);
}
function showSkinVar(n,fromRare){const sk=D.skins[n];
  $('varT').textContent=n;$('varBack').hidden=!fromRare;
  const rows=wearRows(n);
  $('varB').innerHTML=`<div class="vhead"><img src="${esc(IMG(sk.img))}" alt="" ${IMGERR}><div><b style="color:${RC[sk.r]}">${RN[sk.r]}</b><div class="mute">${isNW(n)?(isSt(n)?'Naklejka – bez stanu zużycia':'Vanilla – bez floata'):`Zakres floata: ${sk.min.toFixed(2)}–${sk.max.toFixed(2)}`}${sk.st?' · dostępny StatTrak™':''}</div></div></div>
  <table class="vt"><tr><th>Stan</th><th>Float</th><th style="text-align:right">Cena</th>${sk.st||sk.v?`<th style="text-align:right">${sk.st?'StatTrak™':'Souvenir'}</th>`:''}</tr>${rows.map(r=>`<tr><td>${r[0]}</td><td class="mute">${r[1]}</td><td class="n">${r[2]!=null?fm(r[2]):'—'}</td>${sk.st||sk.v?`<td class="n ${sk.st?'st':'sv'}">${r[3]!=null?fm(r[3]):'—'}</td>`:''}</tr>`).join('')}</table>
  <p class="mute" style="margin:8px 0 0">„—” oznacza, że nikt teraz nie wystawia tego stanu na rynku – w grze cena liczy się wtedy z najbliższego stanu.</p>`;
  $('m-var').classList.add('on')}
function showRareVar(){const cs=D.cases[cur];
  $('varT').textContent=`★ Rzadkie przedmioty – ${cs.name}`;$('varBack').hidden=true;
  const list=cs.rare.map(n=>{const v=Object.values(D.skins[n].p);return {n,lo:v.length?Math.min(...v):null,hi:v.length?Math.max(...v):null}}).sort((a,b)=>(b.hi||0)-(a.hi||0));
  $('varB').innerHTML=`<p class="mute" style="margin:0 0 8px">${cs.rare.length} wariantów, każdy z równą szansą w ramach 0,26%. Dotknij, żeby zobaczyć ceny stanów.</p><div class="vlist">${list.map(x=>`<button data-vn="${esc(x.n)}"><img src="${esc(imgOf(x.n))}" alt="" loading="lazy" ${IMGERR}><b>${esc(x.n.replace('★ ',''))}</b><span class="mute">${x.lo!=null?(x.lo===x.hi?fm(x.lo):fm(x.lo)+' – '+fm(x.hi)):'brak ceny'}</span></button>`).join('')}</div>`;
  $('m-var').classList.add('on')}
$('contents').addEventListener('click',e=>{const el=e.target.closest('[data-var]');if(!el||!D)return;el.dataset.var==='__rare'?showRareVar():showSkinVar(el.dataset.var,false)});
$('varB').addEventListener('click',e=>{const b=e.target.closest('[data-vn]');if(b)showSkinVar(b.dataset.vn,true)});
$('varBack').addEventListener('click',showRareVar);
$('varX').addEventListener('click',()=>$('m-var').classList.remove('on'));

/* ===== własne skrzynki graczy ===== */
const CUSTIDX={};let CUSTRAW=[];const CB_FEE=25,CB_MAX=5;
const custEV=ci=>ci.reduce((a,x)=>a+x.p/100*priceOf({n:x.n,w:x.w,st:x.st,r:D.skins[x.n].r}),0);
const custPrice=ci=>r2(Math.max(2,custEV(ci)*1.6));
function normCI(items){const ok=(Array.isArray(items)?items:[]).filter(x=>x&&D.skins[x.n]&&typeof x.p==='number'&&x.p>0).slice(0,20).map(x=>({n:x.n,w:isNW(x.n)?'V':(WORD.includes(x.w)?x.w:'FT'),st:!!x.st&&!!D.skins[x.n].st,p:+x.p}));const sm=ok.reduce((a,x)=>a+x.p,0);ok.forEach(x=>x.p=x.p/sm*100);return ok}
function applyCustom(){if(!D)return;const live=new Set();
  CUSTRAW.forEach(d=>{const ci=normCI(d.items);if(ci.length<2)return;live.add(d.id);const top=ci.slice().sort((a,b)=>RK(D.skins[b.n].r)-RK(D.skins[a.n].r))[0];
    const c={id:d.id,name:String(d.name||'Skrzynka').slice(0,30),nick:String(d.nick||'?').slice(0,16),uid:d.uid,opens:d.opens|0,kind:'custom',key:0,lv:1,ci,items:[...new Set(ci.map(x=>x.n))],rare:[],img:imgOf(top.n),gone:false};
    c.ev=custEV(ci);c.price=custPrice(ci);
    if(CUSTIDX[d.id]!=null)Object.assign(D.cases[CUSTIDX[d.id]],c);else{CUSTIDX[d.id]=D.cases.length;D.cases.push(c)}});
  for(const id in CUSTIDX)if(!live.has(id))D.cases[CUSTIDX[id]].gone=true;
  if(pane==='cases'&&ckind==='custom'&&cur==null)renderCases()}
function renderCustList(){const list=D.cases.map((c,i)=>({c,i})).filter(x=>x.c.kind==='custom'&&!x.c.gone).sort((a,b)=>(b.c.uid===G.uid)-(a.c.uid===G.uid)||b.c.opens-a.c.opens);
  $('cases').innerHTML=`<button class="case cnew" id="cbOpen"><div style="font-size:42px">＋</div><b>Stwórz własną skrzynkę</b><span style="font-size:13px">${fm(CB_FEE)}</span><small class="mute" style="font-size:11px">wybierasz skiny i szanse</small></button>`+
    list.map(({c,i})=>`<button class="case${c.uid===G.uid?' mine':''}" data-ci="${i}"><img src="${esc(IMG(c.img))}" alt="" loading="lazy" ${IMGERR}><b>${esc(c.name)}</b><span>${fm(c.price)}</span><small class="mute" style="font-size:11px">od ${esc(c.nick)}${c.uid===G.uid?' (ty)':''} · ${nf(c.opens)} otw.</small></button>`).join('')+(list.length?'':'<div class="empty">Nikt jeszcze nie stworzył skrzynki – bądź pierwszy!</div>')}
let cbSel=[];
const cbIt=x=>({n:x.n,w:x.w,st:x.st,r:D.skins[x.n].r});
function cbRender(){
  const q=$('cbQ').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const res=q.length?CANDS.filter(c=>{const nm=(c.st?'stattrak ':'')+c.n.toLowerCase()+' '+c.w.toLowerCase();return q.every(w=>nm.includes(w))}).sort((a,b)=>b.v-a.v).slice(0,40):[];
  $('cbRes').innerHTML=q.length?(res.length?res.map((c,k)=>`<button data-ri="${k}" style="--rc:${RC[c.r]}"><img src="${esc(imgOf(c.n))}" alt="" ${IMGERR}><span>${c.st?'<i class="st">ST</i> ':''}${esc(c.n)}${c.w!=='V'?' · '+c.w:''}</span><b>${fm(c.v)}</b></button>`).join(''):'<p class="mute">Nic nie znaleziono</p>'):'<p class="mute">Wpisz nazwę broni lub skina, np. „AWP Asiimov”, „karambit”, „stattrak ak”.</p>';
  $('cbRes').res=res;
  const sum=cbSel.reduce((a,x)=>a+(+x.p||0),0),ok=cbSel.length>=2&&sum>0,norm=ok?cbSel.map(x=>({...x,p:(+x.p||0)/sum*100})):[];
  const ev=ok?custEV(norm.filter(x=>x.p>0)):0;
  $('cbN').textContent=cbSel.length;
  $('cbSel').innerHTML=cbSel.length?cbSel.map((x,k)=>`<div class="cbrow" style="--rc:${RC[D.skins[x.n].r]}"><img src="${esc(imgOf(x.n))}" alt="" ${IMGERR}><span>${x.st?'<i class="st">ST</i> ':''}${esc(x.n)}${x.w!=='V'?' · '+x.w:''}<small>${fm(priceOf(cbIt(x)))}</small></span><input type="number" inputmode="decimal" min="0.01" max="100" step="0.01" value="${x.p}" data-pi="${k}"><em>%</em><button data-del="${k}">✕</button></div>`).join(''):'<p class="mute">Dodaj od 2 do 20 skinów z wyszukiwarki po lewej.</p>';
  $('cbSum').innerHTML=ok?`Suma szans: <b style="color:${Math.abs(sum-100)<.05?'var(--win)':'var(--orange)'}">${sum.toFixed(2)}%</b>${Math.abs(sum-100)<.05?'':' (przeskaluję do 100%)'}<br>Średnia wartość dropu: <b>${fm(ev)}</b> → cena skrzynki: <b style="font-size:18px">${fm(Math.max(2,ev*1.6))}</b><br><span class="mute" style="font-size:12px">Cena = Σ (szansa × cena skina) + 60% marży (min. $2). Liczy się sama z aktualnych cen rynkowych.</span>`:'<span class="mute">Cena pojawi się po dodaniu min. 2 skinów z szansami.</span>';
}
function cbOpen(){if(!D)return;if(!G.login){toast('Musisz być zalogowany');return}const mine=CUSTRAW.filter(d=>d.uid===G.uid).length;if(mine>=CB_MAX){toast(`Masz już ${CB_MAX} skrzynek – usuń którąś, żeby stworzyć nową`,3000);return}
  cbSel=[];$('cbName').value='';$('cbQ').value='';cbRender();$('m-cust').classList.add('on')}
$('cases').addEventListener('click',e=>{if(e.target.closest('#cbOpen'))cbOpen()});
$('cbQ').addEventListener('input',cbRender);
$('cbRes').addEventListener('click',e=>{const b=e.target.closest('[data-ri]');if(!b)return;const c=$('cbRes').res[+b.dataset.ri];if(cbSel.length>=20){toast('Maksymalnie 20 skinów');return}
  if(cbSel.some(x=>x.n===c.n&&x.w===c.w&&x.st===c.st)){toast('Ten skin już jest w skrzynce');return}cbSel.push({n:c.n,w:c.w,st:c.st,p:0});cbAuto();});
$('cbSel').addEventListener('input',e=>{const i=e.target.dataset.pi;if(i==null)return;cbSel[+i].p=Math.max(0,+e.target.value||0);const pos=e.target.selectionStart;cbRender();const el=$('cbSel').querySelector(`[data-pi="${i}"]`);if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch(x){}}});
$('cbSel').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;cbSel.splice(+b.dataset.del,1);cbRender()});
function cbAuto(){const w=cbSel.map(x=>1/Math.max(.03,priceOf(cbIt(x)))),sm=w.reduce((a,c)=>a+c,0);cbSel.forEach((x,k)=>x.p=Math.max(.01,Math.round(w[k]/sm*10000)/100));cbRender()}
$('cbAuto').addEventListener('click',cbAuto);
$('cbX').addEventListener('click',()=>$('m-cust').classList.remove('on'));
$('cbGo').addEventListener('click',()=>{const name=$('cbName').value.trim().slice(0,30);
  if(!name){toast('Nazwij skrzynkę');return}if(cbSel.length<2){toast('Dodaj co najmniej 2 skiny');return}
  if(cbSel.some(x=>!(+x.p>=.01))){toast('Każdy skin musi mieć szansę min. 0,01%');return}
  if(!G.net||!G.net.createCase){toast('Brak połączenia z serwerem');return}
  const sm=cbSel.reduce((a,x)=>a+(+x.p),0),items=cbSel.map(x=>({n:x.n,w:x.w,st:!!x.st,p:Math.round(x.p/sm*1e6)/1e4}));
  if(!pay(CB_FEE)){toast(`Stworzenie skrzynki kosztuje ${fm(CB_FEE)}`);return}
  $('cbGo').disabled=true;save();renderTop();
  G.net.createCase(name,items).then(()=>{$('m-cust').classList.remove('on');toast('⭐ Skrzynka stworzona! Znajomi już mogą ją otwierać',3200);mis('cust')})
    .catch(e=>{addMoney(CB_FEE);renderTop();save();toast('Nie udało się zapisać skrzynki: '+(e&&e.code||e),3500)}).finally(()=>{$('cbGo').disabled=false})});
$('cvDel').addEventListener('click',e=>{const cs=D.cases[cur];if(!cs||cs.kind!=='custom'||cs.uid!==G.uid)return;
  if(!e.target.dataset.arm){e.target.dataset.arm=1;e.target.textContent='Na pewno usunąć?';setTimeout(()=>{e.target.dataset.arm='';e.target.textContent='🗑️ Usuń'},3000);return}
  G.net&&G.net.delCase(cs.id).then(()=>{toast('Skrzynka usunięta');cs.gone=true;$('back').click()}).catch(()=>toast('Nie udało się usunąć'))});

/* ===== podkręcenie dropu: dopłata do każdego otwarcia za lepsze szanse ===== */
const BLV=[['Wyłączone','Zwykłe szanse i zwykła cena.'],['Podkręcenie I','Różowe, czerwone i ★ ×1,25 · każde otwarcie +25% ceny'],['Podkręcenie II','Różowe, czerwone i ★ ×1,6 · każde otwarcie +60% ceny'],['Podkręcenie III','Różowe, czerwone i ★ ×2 · każde otwarcie +100% ceny']];
const BLV2=[['Wyłączone','Zwykłe szanse i zwykła cena.'],['Szczęście I','Dwie najwyższe rzadkości ×1,5 · dopłata liczona z zawartości'],['Szczęście II','Dwie najwyższe rzadkości ×2,5 · dopłata liczona z zawartości'],['Szczęście III','Dwie najwyższe rzadkości ×4 · dopłata liczona z zawartości']];
function renderBoostBtn(){const k=boostKind(),b=boostLvl(),L=k==='c'?BLV:BLV2,M=k==='c'?BMUL:BMUL2;
  $('boostOpen').hidden=k==='none';$('boostOpen').textContent=b?L[b][0]:(k==='c'?'Podkręć drop':'Podkręć szczęście');
  $('cvBoost').hidden=k==='none';$('cvBoost').textContent=b?`×${String(M[b]).replace('.',',')}`:(k==='c'?'Podkręć':'Podkręć');$('cvBoost').classList.toggle('on',!!b);document.body.classList.toggle('boosted',!!b&&pane==='cases'&&cur!=null)}
const openBoost=()=>{const k=boostKind();if(k==='none')return;const L=k==='c'?BLV:BLV2,cur0=k==='c'?(S.bl|0):(S.bl2|0);
  $('bT').textContent=k==='c'?'Podkręć drop: skrzynki':'Podkręć szczęście – pamiątki, kolekcje i kapsuły';
  $('bD').textContent=k==='c'?'Działa przy każdym otwarciu skrzynki, dopóki nie wyłączysz: szanse na różowe, czerwone i ★ rosną, a otwarcie jest droższe o stały procent. Średnio wychodzi trochę gorzej niż bez podkręcenia.':'Osobne ustawienie dla pamiątek, kolekcji i kapsuł z naklejkami: dwie najwyższe rzadkości w danym pakiecie są dużo częstsze. Dopłatę gra liczy dla każdego pakietu osobno – o ile rośnie średnia wartość dropu, plus 10%. Im droższe skiny na górze, tym większa dopłata.';
  $('bOpts').innerHTML=L.map((b,i)=>`<button data-bi="${i}" data-bk="${k}" class="${cur0===i?'on':''}"><b>${i?(k==='c'?'🔥 ':'🍀 '):''}${b[0]}</b><span>${b[1]}</span>${i&&k==='o'&&cur!=null?`<em>${fm(r2((()=>{const s0=S.bl2;S.bl2=i;const v=oneCost(D.cases[cur]);S.bl2=s0;return v})()))} / otwarcie</em>`:''}</button>`).join('');$('m-boost').classList.add('on')};
$('boostOpen').addEventListener('click',openBoost);$('cvBoost').addEventListener('click',()=>{if(!spinning)openBoost()});
$('bX').addEventListener('click',()=>$('m-boost').classList.remove('on'));
$('bOpts').addEventListener('click',e=>{const el=e.target.closest('[data-bi]');if(!el)return;const v=+el.dataset.bi,k=el.dataset.bk;if(k==='c')S.bl=v;else S.bl2=v;$('m-boost').classList.remove('on');
  if(v){for(let q=0;q<10;q++)setTimeout(spark,q*60);toast(`${k==='c'?'🔥':'🍀'} ${(k==='c'?BLV:BLV2)[v][0]} włączone – działa przy każdym otwarciu, dopóki nie wyłączysz`,3200)}else toast('Podkręcenie wyłączone');
  save();renderBoostBtn();renderTop();renderOdds()});
function spark(){const e=document.createElement('div');e.className='spark';e.textContent=rnd(['🔥','✨','💥','⭐']);e.style.left=(10+Math.random()*80)+'vw';e.style.top=(40+Math.random()*50)+'vh';document.body.appendChild(e);setTimeout(()=>e.remove(),1700)}


/* ===== kopia zapasowa ===== */
const exportCode=()=>'CPS1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function saveInfo(){$('saveInfo').textContent=`Gra zapisuje się sama co kilka sekund i po każdej akcji${lastSave?` (ostatnio ${new Date(lastSave).toLocaleTimeString('pl-PL')})`:''}. Raz na jakiś czas skopiuj kod zapisu i wklej go np. sobie na Discordzie – uratuje postęp, gdyby iPhone wyczyścił dane albo przy zmianie telefonu.`}
$('bkCopy').addEventListener('click',()=>{save();const c=exportCode();const done=()=>toast('📋 Kod zapisu skopiowany');
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(c).then(done,()=>{$('bkIn').hidden=false;$('bkIn').value=c;$('bkIn').select();toast('Zaznacz i skopiuj kod z pola')});else{$('bkIn').hidden=false;$('bkIn').value=c;$('bkIn').select()}});
$('bkLoad').addEventListener('click',()=>{const inp=$('bkIn');if(inp.hidden||!inp.value.trim().startsWith('CPS1:')){inp.hidden=false;inp.value='';inp.focus();toast('Wklej kod i dotknij „Wczytaj kod” jeszcze raz');return}
  try{const o=JSON.parse(decodeURIComponent(escape(atob(inp.value.trim().slice(5)))));if(typeof o.money!=='number'||!Array.isArray(o.inv))throw 0;if(!o.sig||o.sig!==sigOf(o)){flag('zmodyfikowany kod zapisu');toast('🚨 Ten kod został zmieniony ręcznie – odrzucony',3500);return}
    o.rev=Date.now();o.rid=RESET_ID;o.sig=sigOf(o);localStorage.setItem(BAK,JSON.stringify(S));localStorage.setItem(KEY,JSON.stringify(o));toast('✅ Wczytano zapis – uruchamiam ponownie');setTimeout(()=>location.reload(),800)}catch(e){toast('Ten kod jest nieprawidłowy')}});

/* ===== kolekcje: zbierz wszystkie skiny z pojemnika ===== */
function collProg(cs){const total=cs.items.length+(cs.rare.length?1:0);const have=cs.items.filter(n=>S.got[n]).length+(cs.rare.length&&cs.rare.some(n=>S.got[n])?1:0);return {have,total,done:have>=total}}
// nagroda rośnie stopniowo z każdą skompletowaną kolekcją (k = ile już masz)
const collRew=cs=>{const t=cs.items.length+(cs.rare.length?1:0),k=Object.keys(S.cdone||{}).length;const sb=(1+.08*sk('c1'))*(1+.25*pk('p2'));return {cash:r2(Math.max(5,(cs.price+keyOf(cs))*t*Math.min(2,.5+.08*k))*sb),xp:Math.round(need(S.lvl)*Math.min(.6,.08+.03*k)*sb),tok:0,gift:cs.rare.length?'kn':'top',k}};
const giftTxt=rw=>rw.gift==='kn'?'★ nóż/rękawice z tej skrzynki':'🎁 gwarantowany skin najwyższej rzadkości';
function checkColl(n){D.cases.forEach(cs=>{if(cs.kind==='custom'||S.cdone[cs.name]||!(cs.items.includes(n)||cs.rare.includes(n)))return;if(collProg(cs).done)toast(`📚 Kolekcja ${cs.name} skompletowana! Odbierz nagrodę w Misjach`,3500)});misDot()}
function renderColl(){if(!D)return;const list=D.cases.filter(c=>unlocked(c)&&c.kind!=='custom').map(c=>({c,p:collProg(c)})).sort((a,b)=>(S.cdone[a.c.name]?1:0)-(S.cdone[b.c.name]?1:0)||b.p.have/b.p.total-a.p.have/a.p.total);
  $('misColl').innerHTML=list.map(({c,p})=>{const rw=collRew(c),cl=S.cdone[c.name];return `<div class="mi${p.done?' done':''}${cl?' claimed':''}"><i><img src="${esc(IMG(c.img))}" alt="" style="width:34px;height:26px;object-fit:contain" ${IMGERR}></i><div><b>${esc(c.name)}</b><span class="mute">${p.have} / ${p.total} skinów · nagroda (${rw.k+1}. kolekcja): ${fm(rw.cash)} + ${rw.xp} XP + ${giftTxt(rw)}</span><div class="mbar"><span style="width:${p.have/p.total*100}%"></span></div></div>${cl?'<span class="mute">✓ odebrane</span>':p.done?`<button class="btn green" data-cc="${esc(c.name)}">Odbierz</button>`:''}</div>`}).join('')}

/* ===== misje ===== */
const hash=str=>{let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const MP=[['open','📦',g=>`Otwórz ${g} skrzynek lub kapsuł`,[10,25]],['openSt','🏷️',g=>`Otwórz ${g} kapsuł z naklejkami`,[3,8]],['x5','🎁',g=>`Otwórz ${g}× pięć skrzynek naraz`,[1,3]],
 ['pink','💗',g=>`Wylosuj ${g}× skina Classified lub lepszego`,[1,2]],['click','👆',g=>`Kliknij monetę ${g} razy`,[300,800]],['sell','💵',g=>`Sprzedaj skiny za łącznie ${fm(g)}`,'sell'],
 ['crash2','🚀',g=>`Wypłać crash przy ×2 lub więcej (${g}×)`,[2,4]],['rou','🎡',g=>`Zagraj ${g} razy w ruletkę`,[3,8]],['jack','💰',g=>`Zagraj ${g} rundy jackpota`,[1,3]],
 ['con','📜',g=>`Podpisz kontrakt (${g}×)`,[1,2]],['upg','⬆️',g=>`Spróbuj upgrade'u (${g}×)`,[2,5]],['cwin','🍀',g=>`Wygraj ${g} razy w kasynie`,[3,6]]];
const WP=[['open','📦',g=>`Otwórz ${g} skrzynek lub kapsuł`,[120,200]],['con','📜',g=>`Podpisz ${g} kontraktów`,[6,10]],['cwin','🍀',g=>`Wygraj ${g} razy w kasynie`,[20,30]],['pink','💗',g=>`Wylosuj ${g} skinów Classified lub lepszych`,[6,10]]];
const MTXT=(m,week)=>((week?WP:MP).find(x=>x[0]===m.id)||MP.find(x=>x[0]===m.id))[2](m.goal);
function weekId(){const t=new Date();t.setHours(0,0,0,0);t.setDate(t.getDate()-((t.getDay()+6)%7));return dstr(t)}
function mkMis(pool,seed,n,frac,cash){const r=rng(hash(seed)),p=pool.slice(),out=[];
  while(out.length<n&&p.length){const [id,ico,,g]=p.splice(Math.floor(r()*p.length),1)[0];const gr=r();
    out.push({id,ico,goal:g==='sell'?Math.max(5,Math.round(Math.max(worth(),20)*.1)):Math.round(g[0]+gr*(g[1]-g[0])),prog:0,xp:Math.round(need(S.lvl)*frac),cash,done:false,cl:false})}
  return out}
const misSlot=()=>{const n=new Date();return dstr(n)+'-'+Math.floor(n.getHours()/2)};
const misF=id=>['open','openSt','click','rou','upg','cwin','crash2'].includes(id)?misGM():Math.min(1.5,misGM());
const misGM=()=>Math.min(2.5,1+(S.lvl-1)*.025+myR()*.03);
function newMis(){if(!D)return;const t=misSlot(),w=weekId();let ch=false;if(!S.mis)S.mis={};
  if(S.mis.day!==t){S.mis.day=t;S.mis.d=mkMis(MP,'d'+t,3,.3,0);ch=true}
  if(S.mis.week!==w){S.mis.week=w;S.mis.w=mkMis(WP,'w'+w,1,1.5,0);ch=true}
  (S.mis.d||[]).forEach(m=>{if(m.v!==5){m.v=5;const rb=1+myR()*.04;m.cash=r2((4+S.lvl*1.1)*rb);m.xp=Math.round(need(S.lvl)*.18*rb);m.tok=0;if(m.id!=='sell'&&!m.gs){m.goal=Math.max(1,Math.round(m.goal*misF(m.id)));m.gs=1;m.prog=Math.min(m.prog,m.goal);m.done=m.done&&m.prog>=m.goal}ch=true}});
  (S.mis.w||[]).forEach(m=>{if(m.v!==4){m.v=4;const rb=1+myR()*.04;m.cash=r2((45+S.lvl*14)*rb);m.xp=Math.round(need(S.lvl)*1.8*rb);m.tok=0;if(m.id!=='sell'&&!m.gs){m.goal=Math.max(1,Math.round(m.goal*misF(m.id)));m.gs=1;m.prog=Math.min(m.prog,m.goal)}ch=true}});
  if(ch){save();if(pane==='mis')renderMis()}misDot()}
function mis(id,amt=1){if(BDMG[id])bossHit(BDMG[id]*amt);if(!S.mis||!S.mis.d)return;[...S.mis.d,...(S.mis.w||[])].forEach(m=>{if(m.id!==id||m.done)return;m.prog=Math.min(m.goal,m.prog+amt);
  if(m.prog>=m.goal){m.done=true;toast(`🎯 Misja wykonana: ${MTXT(m,S.mis.w.includes(m))} – odbierz w zakładce Misje`,3200);misDot()}});if(pane==='mis')renderMis()}
const misDot=()=>{const any=(S.mis&&[...(S.mis.d||[]),...(S.mis.w||[])].some(m=>m.done&&!m.cl))||(D&&D.cases.some(c=>c.kind!=='custom'&&!S.cdone[c.name]&&collProg(c).done));$('misDot').classList.toggle('on',!!any)};
function misRow(m,k,week){const pct=Math.min(100,m.prog/m.goal*100),pg=m.id==='sell'?`${fm(m.prog)} / ${fm(m.goal)}`:`${Math.floor(m.prog)} / ${m.goal}`;
  return `<div class="mi${m.done?' done':''}${m.cl?' claimed':''}"><i>${m.ico}</i><div><b>${MTXT(m,week)}</b><span class="mute">${pg} · nagroda ${m.xp} XP + ${fm(m.cash)}${m.tok?` + 🎟️×${m.tok}`:''}</span><div class="mbar"><span style="width:${pct}%"></span></div></div>${m.cl?'<span class="mute">✓ odebrane</span>':m.done?`<button class="btn green" data-mc="${week?'w':'d'}${k}">Odbierz</button>`:''}</div>`}
function renderMis(){newMis();if(!S.mis||!S.mis.d){$('misDay').innerHTML='<div class="empty">Ładowanie…</div>';return}
  $('misDay').innerHTML=S.mis.d.map((m,k)=>misRow(m,k,false)).join('');$('misWeek').innerHTML=S.mis.w.map((m,k)=>misRow(m,k,true)).join('');
  const n=new Date(),mid=new Date(n.getFullYear(),n.getMonth(),n.getDate(),Math.floor(n.getHours()/2)*2+2),left=mid-n;$('misReset').textContent=`nowe za ${Math.floor(left/36e5)} h ${Math.floor(left%36e5/6e4)} min`;
  const ri=myR();$('misRank').innerHTML=`<div class="mute">Twoja ranga</div><div style="margin:4px 0">${badge(cdN(),true)}</div><div class="xpbar" style="width:100%;height:8px"><i style="width:${ri<17?Math.min(100,(cdN()-RK_T[ri])/(RK_T[ri+1]-RK_T[ri])*100):100}%"></i></div><div class="mute" style="margin-top:4px">${ri<17?`${RANKS[ri+1][0]} przy ${RK_T[ri+1]} skompletowanych (masz ${cdN()})`:'Masz Global Elite!'} · ranga rośnie za kompletowanie kolekcji</div>`;
  renderColl();misDot()}
document.querySelector('#p-mis').addEventListener('click',e=>{const cc=e.target.closest('[data-cc]');if(cc){const cs=D.cases.find(c=>c.name===cc.dataset.cc);if(!cs||S.cdone[cs.name]||!collProg(cs).done)return;const rw=collRew(cs);const r0=myR(),u0=D.cases.filter(unlocked).length;S.cdone[cs.name]=Date.now();setTimeout(()=>{const nu=D.cases.filter(unlocked).length-u0,r1=myR();if(r1>r0){const R=RANKS[r1];msg('🎖️',`Awans: ${R[0]}!`,`Masz ${cdN()} skompletowanych pojemników.`+(nu?` Odblokowano ${nu} nowych do otwierania!`:'')+(r1<17?` Następna ranga przy ${RK_T[r1+1]} skompletowanych.`:' Global Elite – szczyt drabinki!'));if(r1>=8)announce(`🎖️ Awans na ${R[0]}`,Math.min(4,Math.floor(r1/4)),0)}else if(nu)toast(`🔓 Odblokowano ${nu} nowe pojemniki do otwierania!`,3500);renderLvl();renderCases()},400);addMoney(rw.cash);addXp(rw.xp);sfAdd(60);bossHit(200);S.tok=(S.tok|0)+rw.tok;
  let g;SRCX={k:'coll'};if(rw.gift==='kn')g=addInv(mkItem(rnd(cs.rare),null,Math.random()<.25));else{const top=Math.max(...cs.items.map(n=>RK(D.skins[n].r))),pool=cs.items.filter(n=>RK(D.skins[n].r)===top);g=addInv(mkItem(rnd(pool),null,false,kindOf(cs)==='souvenir'))}SRCX=null;
  for(let k=0;k<16;k++)setTimeout(spark,k*70);announce(`📚 Skompletował ${cs.name} → ${fullName(g)}`,Math.max(3,g.r===4?4:3),g.v0);
  msg('📚',`Kolekcja ${cs.name} skompletowana!`,`Nagroda: ${fm(rw.cash)} + ${rw.xp} XP + ${fullName(g)} (${fm(g.v0)})!`);save();renderTop();renderMis();return}
  const b=e.target.closest('[data-mc]');if(!b)return;const m=(b.dataset.mc[0]==='w'?S.mis.w:S.mis.d)[+b.dataset.mc.slice(1)];if(!m||!m.done||m.cl)return;
  m.cl=true;S.st.misD++;sfAdd(b.dataset.mc[0]==='w'?80:12);bossHit(b.dataset.mc[0]==='w'?300:60);{const mb=1+.08*sk('c4');m.cash=r2(m.cash*mb);m.xp=Math.round(m.xp*mb)}addMoney(m.cash);addXp(m.xp);if(m.tok)S.tok=(S.tok|0)+m.tok;toast(`🎯 +${m.xp} XP i ${fm(m.cash)}${m.tok?` + 🎟️×${m.tok}`:''}`);save();renderTop();renderMis()});
setInterval(()=>{newMis();if(pane==='mis')renderMis()},60000);

/* ===== blackjack ===== */
const SU=['♠','♥','♦','♣'],RA=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const bj={state:'idle',bet:0,deck:[],p:[],d:[]};
const shoe=()=>{const d=[];for(let k=0;k<6;k++)for(const s of SU)for(const r of RA)d.push({r,s});for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return d};
const draw=()=>{if(bj.deck.length<20)bj.deck=shoe();return bj.deck.pop()};
const cv=c=>c.r==='A'?11:'JQK'.includes(c.r)?10:+c.r;
const tot=h=>{let t=0,a=0;for(const c of h){t+=cv(c);if(c.r==='A')a++}while(t>21&&a){t-=10;a--}return t};
const isBJ=h=>h.length===2&&tot(h)===21;
const cardH=(c,hide)=>hide?'<div class="pc back"></div>':`<div class="pc${c.s==='♥'||c.s==='♦'?' red':''}"><span>${c.r}${c.s}</span><i>${c.s}</i></div>`;
function bjRender(){const hide=bj.state==='play';
  $('bjD').innerHTML=bj.d.map((c,i)=>cardH(c,hide&&i===1)).join('');$('bjP').innerHTML=bj.p.map(c=>cardH(c)).join('');
  $('bjDT').textContent=bj.d.length?(hide?cv(bj.d[0]):tot(bj.d)):'';$('bjPT').textContent=bj.p.length?tot(bj.p):'';
  const play=bj.state==='play';$('bjHit').disabled=!play;$('bjStand').disabled=!play;$('bjDbl').disabled=!play||bj.p.length!==2||S.money<bj.bet;$('bjDeal').disabled=bj.state!=='idle'}
function bjEnd(){const p=tot(bj.p),d=tot(bj.d),pb=isBJ(bj.p),db=isBJ(bj.d);let mult=0,msg;
  if(p>21){msg='Fura! Przegrywasz'}else if(pb&&!db){mult=2.5;msg='BLACKJACK! 🎉';ach('bj21')}else if(db&&!pb){msg='Krupier ma blackjacka'}
  else if(d>21){mult=2;msg='Krupier fura – wygrywasz!'}else if(p>d){mult=2;msg='Wygrywasz!'}else if(p===d){mult=1;msg='Remis – zwrot stawki'}else msg='Krupier wygrywa';
  const w=r2(bj.bet*mult*(mult>1?1+.006*sk('h3'):1));hist('🃏',`Blackjack ${mult>1?'wygrana':mult===1?'remis':'przegrana'}`,w-bj.bet);if(mult<1)insure(bj.bet-w);sfx(mult>1?'win':mult===1?'msg':'lose');if(mult!==1)flashEl($('c-bj'),mult>1);if(mult>1)burst($('c-bj'),'#3ddc84');if(!mult&&bj.bet>=250)announce(`💀 Blackjack: −${fm(bj.bet)}`,5,bj.bet);if(w){addMoney(w);S.st.casOut=r2(S.st.casOut+w)}S.st.bjH++;if(mult>1)S.st.bjW++;if(mult===2.5)S.st.bj21++;if(mult>1){mis('cwin');if(false)announce(`🃏 Blackjack +${fm(w-bj.bet)}`,mult===2.5?4:2,w)}
  $('bjMsg').textContent=msg+(w?` (+${fm(w)})`:'');bj.state='idle';bjRender();renderTop();save()}
function bjDealer(){bj.state='dealer';bjRender();const step=()=>{if(tot(bj.d)<17&&tot(bj.p)<=21&&!isBJ(bj.p)){bj.d.push(draw());bjRender();setTimeout(step,550)}else bjEnd()};setTimeout(step,500)}
$('bjDeal').addEventListener('click',()=>{if(bj.state!=='idle')return;const b=r2(+$('bjBet').value);if(!(b>=.01)){toast('Podaj stawkę');return}if(!pay(b)){toast('Za mało kasy');return}
  bj.bet=b;bj.p=[draw(),draw()];bj.d=[draw(),draw()];bj.state='play';S.st.bets++;betXp(b);$('bjMsg').textContent='Dobierasz czy pas?';renderTop();save();bjRender();
  if(isBJ(bj.p)||isBJ(bj.d)){bj.state='dealer';bjRender();setTimeout(bjEnd,700)}});
$('bjHit').addEventListener('click',()=>{if(bj.state!=='play')return;bj.p.push(draw());bjRender();if(tot(bj.p)>21){bj.state='dealer';setTimeout(bjEnd,400)}else if(tot(bj.p)===21)bjDealer()});
$('bjStand').addEventListener('click',()=>{if(bj.state==='play')bjDealer()});
$('bjDbl').addEventListener('click',()=>{if(bj.state!=='play'||bj.p.length!==2)return;if(!pay(bj.bet)){toast('Za mało kasy na podwojenie');return}bj.bet=r2(bj.bet*2);renderTop();bj.p.push(draw());bjRender();if(tot(bj.p)>21){bj.state='dealer';setTimeout(bjEnd,400)}else bjDealer()});
bjRender();

/* ===== statystyki ===== */
const hm=s=>{s=Math.floor(s||0);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h} h ${m} min`:`${m} min`};
// [klucz w rankingu, etykieta, format]
const STATDEF=[
 ['fl','Poziom drużyny',nf],
 ['bv','Najlepszy drop',fm],['o','Otwarte skrzynki',nf],['kn','★ noże i rękawice',nf],['md','Najwięcej skrzynek bez ★',v=>nf(v)],['dr','Obecnie bez ★',nf],
 ['cv','Covert (czerwone)',nf],['mc','Najwięcej dropów bez czerwonego',nf],['sd','StatTrak™ dropy',nf],
 ['sp','Wydane na skrzynki',fm],['so','Sprzedane skiny',fm],['ck','Kliknięcia',nf],['cr','Trafienia krytyczne',nf],['cm','Zarobione klikaniem',fm],
 ['ct','Kontrakty',nf],['ck2','★ z kontraktów',nf],['uw','Upgrade udane',nf],['ua','Upgrade próby',nf],
 ['bt','Zakłady w kasynie',nf],['ci','Postawione w kasynie',fm],['co','Wygrane w kasynie',fm],['cb','Bilans kasyna',v=>(v>=0?'+':'')+fm(v)],['xb','Najwyższy crash',v=>'×'+(+v).toFixed(2)],
 ['oc','Otwarte skrzynki graczy',nf],['bw','⚔️ Wygrane battle',nf],['bp','⚔️ Rozegrane battle',nf],['bh','Rozdania blackjacka',nf],['bb','Trafione blackjacki',nf],['jw','Wygrane jackpoty',nf],['rg','Zielone w ruletce',nf],
 ['uq','Różne skiny',nf],['cd','Ukończone kolekcje',nf],['mi','Wykonane misje',nf],['ms','Najdłuższa seria dni',nf],['ac','Osiągnięcia',nf],['pt','Czas gry',hm],['ch','🚨 Wykrycia anty-cheatu',nf]];
function myStats(){const t=S.st;return {fl:fLvl(),bn:S.best?String(S.best.name).slice(0,60):'',br:S.best&&S.best.r!=null?S.best.r:3,oc:t.oCus,o:S.opened,kn:t.knives,md:t.maxDry,dr:t.dry,cv:t.cov,mc:t.maxDryC,sd:t.stD,bv:S.best?S.best.v:0,sp:t.spent,so:t.sold,ck:S.clicks,cr:t.crits,cm:t.clkM,ct:t.contracts,ck2:t.conK,uw:t.upW,ua:t.upgrades,
  bt:t.bets,ci:t.casIn,co:t.casOut,cb:r2(t.casOut-t.casIn),xb:t.crBest,bh:t.bjH,bb:t.bj21,jw:t.jackW,rg:t.rouG,uq:Object.keys(S.got).length,cd:Object.keys(S.cdone).length,mi:t.misD,ms:t.maxStreak,ac:Object.keys(S.ach).length,pt:Math.floor(t.play),ch:S.cheat|0,bw:t.btW|0,bp:t.btP|0,cl:S.cheatL||'',pr:S.pres|0,...evPub()}}
function evPub(){const e=evS(),b=e.boss||{id:0,d:0},p=e.pb||{id:0,d:0};return {bi:b.id,bd:Math.round(b.d),pbi:p.id,pbd:Math.round(p.d),ic:e.on|0}}
const statsHTML=st=>STATDEF.map(([k,l,f])=>k==='bv'?`<div class="sti wide" style="--rc:${RC[st&&st.br!=null?st.br:3]}"><span>${l}</span><b>${st&&st.bn?esc(st.bn):'—'}</b><em>${st&&st.bv?fm(st.bv):''}</em></div>`:`<div class="sti"><span>${l}</span><b>${st&&st[k]!=null?f(st[k]):'—'}</b></div>`).join('');

/* ===== anty-cheat ===== */
const CHEAT_SEEN={};
function flag(r){S.cheat=(S.cheat||0)+1;S.cheatL=String(r).slice(0,40);
  if(!CHEAT_SEEN[r]){CHEAT_SEEN[r]=1;try{announce(`🚨 Anty-cheat: ${r}`,5,0)}catch(e){}}
  msg('🚨','Wykryto nieuczciwą grę',`Powód: ${r}. Każde wykrycie jest widoczne w rankingu dla wszystkich graczy (licznik: ${S.cheat}).`);
  try{S.sig=sigOf(S);localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}setTimeout(()=>{try{G.net&&G.net.push(true)}catch(e){}},500)}
setInterval(chkM,1000);

/* ===== ranking i feed ===== */
const G=window.G={RID:RESET_ID,uid:null,rank:null,feed:null,net:null,S:()=>JSON.parse(JSON.stringify(S)),worth:()=>worth()};
G.loadRev=S.rev||0;
G.stats=myStats;
G.setCustom=l=>{CUSTRAW=l||[];applyCustom()};
G.setBattles=l=>{const old={};BTL.forEach(x=>old[x.id]=x);BTL=(l||[]).map(x=>{const o=old[x.id];if(o&&o._r&&o.seed===x.seed&&JSON.stringify(o.slots)===JSON.stringify(x.slots))x._r=o._r;return x});btCheck();if(pane==='casino'&&ctab==='bt')btRender()};
G.setRou=d=>{rouDoc=d;if(pane==='casino'&&ctab==='rou')rRender()};
G.setJack=m=>{for(const k in m)JDOC[k]=m[k];if(pane==='casino'&&ctab==='jack')jRender()};
const localFeed=[];
function announce(name,r,v){const e={at:Date.now(),nick:S.nick||'Ty',name:String(name).slice(0,60),r:Math.max(0,Math.min(5,r|0)),v:r2(v)};if(G.net)G.net.drop(e);else{localFeed.unshift(e);localFeed.length=Math.min(localFeed.length,20);renderFeed()}}
G.setRank=l=>{G.rank=l;$('net').textContent='🟢 Online';if(pane==='rank')renderRank();try{seasonClaim()}catch(e){}};
G.setFeed=l=>{G.feed=l;renderFeed()};
G.txMsg=(e,d)=>e&&(e.code==='resource-exhausted'||/exhaust|quota/i.test(e.message||''))?'⚠️ Serwer gry chwilowo przeciążony – spróbuj za chwilę':(e&&e.code==='unavailable'?'⚠️ Brak połączenia z serwerem':d);
G.netErr=e=>{console.warn(e);$('net').textContent='⚪ Offline – ranking pokaże się po połączeniu z internetem'};
let rSort='cd';
const RSORT={cd:['Skompletowane',p=>p.st?.cd||0,v=>String(v)],wk:['Sezon',p=>p.wk===weekId()?(+p.ws||0):0,fm],worth:['Wartość konta',p=>p.worth,fm],o:['Skrzynki',p=>p.st?.o??p.opened??0,nf],kn:['★ noże',p=>p.st?.kn||0,nf],md:['Maks bez ★',p=>p.st?.md||0,nf],lvl:['Poziom',p=>+p.lvl||0,v=>'poz. '+v],ac:['Osiągnięcia',p=>p.st?.ac||0,nf],bv:['Najlepszy drop',p=>p.best||0,fm]};
let rankList=[];
function renderRank(){
  const me=Object.assign({id:G.uid,nick:S.nick||'Ty',worth:worth(),lvl:S.lvl,opened:S.opened,best:S.best?S.best.v:0,bestName:S.best?S.best.name:'',st:myStats()},G.pub());
  $('rankInfo').innerHTML=rSort==='wk'?seasonInfo():'';
  const list=(G.rank||[]).filter(p=>p.id!==G.uid);list.push(me);const [,get,f]=RSORT[rSort];list.sort((a,b)=>get(b)-get(a));rankList=list;
  $('rankSort').innerHTML=Object.entries(RSORT).map(([k,[l]])=>`<button class="ghost${k===rSort?' on':''}" data-rs="${k}">${l}</button>`).join('');
  {const P=list.slice(0,3),ord=[1,0,2],PC=['#f0b93a','#c9d1dc','#d08a4e'];$('podium').innerHTML=P.length>=2?ord.filter(k=>P[k]).map(k=>{const p=P[k];return `<div class="pd p${k+1}" style="--pc:${PC[k]}" data-pi="${k}"><span class="pm">${['🥇','🥈','🥉'][k]}</span><b>${esc(p.nick)}${crown(p)}</b><em>${f(get(p))}</em><div class="ps">${k+1}</div></div>`}).join(''):''}
  $('rank').innerHTML=list.map((p,i)=>`<div class="rrow${p.id===G.uid?' me':''}" data-pi="${i}"><span class="pos">${i+1}</span><span>${medal(p)}${esc(p.nick)}${p.st&&p.st.ch?`<span class="chf" title="Anty-cheat: ${esc(p.st.cl||'')}">🚨${p.st.ch}</span>`:''}${badge(p.st&&p.st.cd||0)}${p.id===G.uid?' <span class="mute">(ty)</span>':''}${rSort!=='cd'?`<i class="cdchip">kolekcje ${p.st?.cd||0}</i>`:''}</span><b>${f(get(p))}${rSort==='bv'&&(p.bestName||p.st?.bn)?`<small class="mute" style="display:block;font:400 11px system-ui;max-width:180px;overflow:hidden;text-overflow:ellipsis">${esc(p.st?.bn||p.bestName)}</small>`:''}</b></div>`).join('');
}


/* ===== efekty ogólne ===== */
function flashEl(el,ok){if(!el)return;el.classList.remove('fxw','fxl');void el.offsetWidth;el.classList.add(ok?'fxw':'fxl');setTimeout(()=>el.classList.remove('fxw','fxl'),1100)}
let shownM=null;function tweenMoney(){const tgt=S.money;if(shownM==null||Math.abs(tgt-shownM)<.005||Math.abs(tgt-shownM)>tgt*5+1e6){shownM=tgt;setMon(tgt);return}
  {const d=tgt-shownM;if(d>Math.max(1,perClick()*critX()*3)&&d>tgt*.002){const g=$('gain');g.textContent='+'+fm(d);g.classList.remove('on');void g.offsetWidth;g.classList.add('on')}}
  const from=shownM,t0=performance.now(),D0=Math.min(700,200+Math.abs(tgt-from)/Math.max(1,tgt)*900);const up=tgt>from;$('money').classList.toggle('mup',up);$('money').classList.toggle('mdn',!up);
  const st=()=>{const k=Math.min(1,(performance.now()-t0)/D0),e=1-Math.pow(1-k,3);shownM=from+(tgt-from)*e;setMon(shownM);if(k<1)requestAnimationFrame(st);else{shownM=tgt;setMon(tgt);setTimeout(()=>$('money').classList.remove('mup','mdn'),300)}};requestAnimationFrame(st)}
/* ===== drzewko umiejętności za rangę ===== */
const SKT=[
 ['🖱️ Kliker','#ff7a3c',[['k1','Mocna ręka','+8% za klik monety'],['k2','Celne oko','+1% szansy na kryta'],['k3','Ciężki kryt','+0,4× do mnożnika kryta'],['k4','Automat','+8% do auto-klikacza']]],
 ['💼 Inwestor','#3ddc84',[['i1','Nocna zmiana','offline: +1 h limitu, +4% zarobku'],['i2','Handlarz','+1,5% więcej za sprzedaż'],['i3','Oszczędny','ulepszenia monety tańsze o 4%'],['i4','Kapitał startowy','+$300 na start po prestiżu']]],
 ['📦 Kolekcjoner','#4ea8ff',[['c1','Kolekcjoner','+8% kasy i XP za skompletowanie'],['c2','StatTrak™','+1% szansy na StatTrak™'],['c3','Ślusarz','klucze do skrzynek tańsze o 5%'],['c4','Zleceniobiorca','+8% nagród z misji']]],
 ['🎲 Hazardzista','#a66bff',[['h1','Zimna krew','upgrader +0,6 pkt szansy, jackpot −0,6% prowizji'],['h2','Podkręcacz','podkręcanie tańsze o 7%'],['h3','Kasyno VIP','+0,6% do wygranych w crash, ruletce, BJ'],['h4','Ubezpieczenie','2% zwrotu przegranej w crash, ruletce, BJ']]],
 ['⭐ Weteran','#f0b93a',[['x1','Szybka nauka','+6% XP ze wszystkiego'],['x2','Rutyna','+15% XP z bonusu dnia'],['x3','Karnet+','+6% XP karnetu bojowego'],['x4','Pasjonat','+3% do kliku i auto-klikacza']]]];
const SKMAX=5,SKID=SKT.flatMap(b=>b[2].map(n=>n[0]));
const skPts=()=>myR(),skUsed=()=>SKID.reduce((a,id)=>a+sk(id),0),skFree=()=>Math.max(0,skPts()-skUsed());
const skBr=bi=>SKT[bi][2].reduce((a,n)=>a+sk(n[0]),0),skReq=ni=>ni*2;
function skCan(br,ni){const id=SKT[br][2][ni][0];if(sk(id)>=SKMAX||skFree()<1)return false;return skBr(br)>=skReq(ni)}
function insure(v,silent){const k=sk('h4');if(!k||!(v>0))return;const r=r2(v*.02*k);if(r<=0)return;addMoney(r);if(!silent)setTimeout(()=>toast(`🛡️ Ubezpieczenie: zwrot ${fm(r)}`,1600),900)}
function renderSk(){const f=skFree();$('skPts').innerHTML=`<b style="color:var(--gold);font-size:18px">${f}</b> wolnych punktów · wydane ${skUsed()}/${skPts()} <span class="mute">· 1 punkt za każdą rangę · to drzewko zeruje się przy prestiżu</span>`;
  renderPk();$('skTree').innerHTML=SKT.map((b,bi)=>`<div class="skb" style="--sc:${b[1]}"><h4>${b[0].replace(/^\S+ /,"")}<span>${skBr(bi)} pkt</span></h4>${b[2].map((n,ni)=>{const l=sk(n[0]),can=skCan(bi,ni),need=skReq(ni),lock=skBr(bi)<need;
    return `${ni?'<div class="skl'+(lock?'':' on')+'"></div>':''}<button class="skn${l?' has':''}${l>=SKMAX?' max':''}${lock?' lk':''}" data-sb="${bi}" data-sn="${ni}" ${can?'':'aria-disabled="true"'}><b>${n[1]} <u>${l}/${SKMAX}</u></b><small>${n[2]}</small><span class="pips">${[0,1,2,3,4].map(i=>`<i class="${i<l?'on':''}"></i>`).join('')}</span>${lock?`<em>wydaj ${need} pkt w tej gałęzi</em>`:''}</button>`}).join('')}</div>`).join('');
  $('skReset').disabled=!skUsed();$('skReset').textContent=skUsed()?(S.skr&&Date.now()-S.skr<864e5?`Reset (${fm(skResetCost())})`:'Reset (darmowy raz na dobę)'):'Reset';
  $('skBtn').innerHTML=`<span>Drzewko umiejętności<small>${f?f+' wolnych punktów':'Punkty dostajesz za rangi'}</small></span>${f?`<em style="color:var(--link)">${f}</em>`:''}${CHEV}`;renderPres()}
const skResetCost=()=>r2(Math.max(50,worth()*.05));
$('skTree').addEventListener('click',e=>{const b=e.target.closest('[data-sb]');if(!b)return;const bi=+b.dataset.sb,ni=+b.dataset.sn,n=SKT[bi][2][ni];
  if(!skCan(bi,ni)){toast(sk(n[0])>=SKMAX?'Ta umiejętność jest już na maksa':skFree()<1?'Brak wolnych punktów – zdobądź wyższą rangę (kompletuj pojemniki)':false?'':`Wydaj najpierw ${skReq(ni)} pkt w tej gałęzi`,2600);return}
  S.sk=S.sk||{};S.sk[n[0]]=(S.sk[n[0]]|0)+1;sfx('win');burst(b,SKT[bi][1],16);save();renderSk();renderTop();renderProf()});
$('skReset').addEventListener('click',()=>{if(!skUsed())return;const paid=S.skr&&Date.now()-S.skr<864e5;if(paid){const c=skResetCost();if(S.money<c){toast(`Reset kosztuje ${fm(c)}`);return}addMoney(-c)}S.sk={};S.skr=Date.now();save();renderSk();renderTop();toast('🌳 Punkty zwrócone – rozdaj je od nowa',2200)});
$('skBtn').addEventListener('click',()=>{renderSk();$('m-sk').classList.add('on')});
$('skOk').addEventListener('click',()=>$('m-sk').classList.remove('on'));
/* ===== prestiż ===== */
function renderPres(){const ok=myR()>=17,c=cdN();$('prDesc').innerHTML=`${S.pres?`Masz już <b>👑×${S.pres}</b>. `:''}Po osiągnięciu <b>Global Elite</b> (100 skompletowanych) możesz zacząć od nowa: tracisz kasę, skiny, poziom, ulepszenia i kolekcje, a zwykłe drzewko się zeruje. Na start dostajesz <b>Turbo: +200% kasy z kliku przez 24 h</b>. Zostają osiągnięcia, statystyki, <b>drużyna</b> i <b>drzewko prestiżu</b> – za każdy prestiż dostajesz <b>+2 punkty prestiżu</b> na mocne, stałe bonusy oraz koronę 👑 przy nicku.`;
  $('prBar').style.width=Math.min(100,c/RK_T[17]*100)+'%';$('prProg').textContent=ok?'Gotowe – możesz zrobić prestiż!':`${c} / ${RK_T[17]} skompletowanych`;$('prGo').disabled=!ok;$('prGo').textContent=ok?'Zrób prestiż':'Wymaga Global Elite'}
let prArm=0;$('prGo').addEventListener('click',()=>{if(myR()<17)return;if(Date.now()-prArm>5000){prArm=Date.now();$('prGo').textContent='Na pewno? Dotknij jeszcze raz';return}
  const keep={nick:S.nick,sk:{},skv:3,pk:S.pk||{},f:S.f,pres:(S.pres|0)+1,ach:S.ach,st:S.st,hist:S.hist,medal:S.medal,daily:S.daily,unl:{},snd:S.snd,ev:Object.assign(evS(),{rush:Date.now()+864e5})};const st0=S.inv.length;
  const keepM=r2(S.money*.1*pk('p5')),startK=r2(300*sk('i4'));S=Object.assign(JSON.parse(JSON.stringify(BASE)),keep);S.money=r2(5+startK+keepM);S.wk={id:weekId(),base:S.money};hist('👑',`Prestiż ${S.pres}!`,0);syncM&&syncM();save();
  announce(`👑 Prestiż ${S.pres}! Zaczyna od nowa z bonusami prestiżu`,4,0);try{G.net&&G.net.push(true)}catch(e){}
  setTimeout(()=>location.reload(),600)});

$('podium').addEventListener('click',e=>{const r=e.target.closest('[data-pi]');if(r){const x=$('rank').querySelector(`[data-pi="${r.dataset.pi}"]`);if(x)x.click()}});

/* ===== coinflip 1v1 o skiny ===== */
let FLIPS=[],cfSel=[],cfView=null;const CF_ANIM=4200;
const cfItem=i=>({n:i.n,w:i.w||'',f:i.f==null?null:+(+i.f).toFixed(6),st:!!i.st,sv:!!i.sv,r:i.r|0,...(i.stk?{stk:i.stk.slice(0,4)}:{}),...(i.ph?{ph:i.ph}:{}),...(i.bp!=null?{bp:i.bp}:{})});
const cfVal=items=>r2(items.reduce((a,i)=>a+priceOf(i),0));
const cfSelV=()=>cfVal(cfSel.map(id=>S.inv.find(x=>x.id===id)).filter(Boolean));
const cfWin=f=>{if(f.res)return f.res;const pc=f.v/(f.v+f.j.v),x=mb32(hs(f.seed+':cf'))();return x<pc?'c':'j'};
G.setFlips=l=>{FLIPS=l;cfPay();if(pane==='casino'&&ctab==='cf')cfRender()};
function cfPay(){S.fpaid=S.fpaid||{};let ch=false;for(const f of FLIPS){if(S.fpaid[f.id])continue;const me=f.uid===G.uid?'c':f.j&&f.j.uid===G.uid?'j':null;if(!me)continue;
  if(f.status==='cancel'&&me==='c'){f.items.forEach(i=>{if(D.skins[i.n])addInv(reItem(i))});S.fpaid[f.id]=1;ch=true;toast('🪙 Coinflip anulowany – skiny wróciły',2000);continue}
  if(f.status!=='done'||NOW()<(f.jat||0)+CF_ANIM)continue;const w=cfWin(f),mine=me==='c'?f.v:f.j.v;S.fpaid[f.id]=1;ch=true;
  if(w===me){withSrc({k:'cf',p:mine/(f.v+f.j.v)*100},()=>[...f.items,...f.j.items].forEach(i=>{if(D.skins[i.n])addInv(reItem(i))}));const tot=f.v+f.j.v;hist('🪙','Coinflip: wygrana',tot-mine);S.st.cfW=(S.st.cfW|0)+1;if(tot>=50)announce(`🪙 Coinflip ${fm(tot)} wygrany`,tot>=1000?4:3,tot)}
  else{hist('🪙','Coinflip: przegrana',-mine);if(mine>=250)announce(`💀 Coinflip przegrany: −${fm(mine)}`,5,mine)}}
  const ks=Object.keys(S.fpaid);if(ks.length>200)ks.slice(0,ks.length-200).forEach(k=>delete S.fpaid[k]);if(ch){save();renderTop();if(pane==='inv')renderInv()}}
setInterval(()=>{if(FLIPS.some(f=>f.status==='done'&&!(S.fpaid||{})[f.id]))cfPay()},1000);
function cfRender(){if(!D)return;const V=cfSelV();
  const inv=S.inv.slice().filter(i=>priceOf(i)>=.5).sort((a,b)=>priceOf(b)-priceOf(a));
  $('cfInv').innerHTML=inv.length?inv.map(it=>tile(it,`data-cfu="${it.id}"`,true,cfSel.includes(it.id)?'sel':'')).join(''):'<div class="empty">Brak skinów (min. $0,50).</div>';
  $('cfVal').innerHTML=`Wybrane: <b>${cfSel.length}/6</b> · <b style="color:var(--green)">${fm(V)}</b>`;$('cfNew').disabled=!cfSel.length||V<1;$('cfBot').disabled=!cfSel.length||V<1;
  const open=FLIPS.filter(f=>f.status==='open'),done=FLIPS.filter(f=>f.status==='done').slice(0,8);
  const row=f=>{const mine=f.uid===G.uid,ok=V>=f.v*.9&&V<=f.v*1.1,live=f.status==='done'&&NOW()<(f.jat||0)+CF_ANIM;
    return `<div class="cfr${mine?' me':''}${f.status==='done'?' done':''}"><div class="cfside ct"><b>${esc(f.nick)}</b>${cfStack(f.items)}<em>${fm(f.v)}</em></div><div class="cfvs">${f.status==='done'?(live?'<span class="spin">🪙</span>':`<span class="${cfWin(f)==='c'?'l':'r'}">🏆</span>`):'VS'}</div>
      <div class="cfside t">${f.j?`<b>${esc(f.j.nick)}</b>${cfStack(f.j.items)}<em>${fm(f.j.v)}</em>`:`<span class="mute">czeka na rywala<br>${fm(f.v*.9)} – ${fm(f.v*1.1)}</span>`}</div>
      <div class="cfact">${f.status==='open'?(mine?`<button class="ghost" data-cfx="${f.id}">Anuluj</button>`:`<button class="btn" data-cfj="${f.id}" ${ok?'':'disabled'} title="${ok?'':'Wybierz skiny za '+fm(f.v*.9)+' – '+fm(f.v*1.1)}">Dołącz</button>`):`<button class="ghost" data-cfw="${f.id}">${live?'▶ Oglądaj':'Powtórka'}</button>`}</div></div>`};
  $('cfList').innerHTML=(open.length?open.map(row).join(''):'<p class="mute">Brak otwartych gier – stwórz pierwszą albo zagraj z botem.</p>')+(done.length?'<h4 class="cfh">Ostatnie rozstrzygnięte</h4>'+done.map(row).join(''):'')}
const cfStack=items=>`<span class="cfst">${items.slice(0,4).map(i=>`<img src="${esc(imgOf(i.n))}" alt="" loading="lazy" style="--rc:${RC[i.r]||'#888'}" ${IMGERR}>`).join('')}${items.length>4?`<i>+${items.length-4}</i>`:''}</span>`;
$('cfInv').addEventListener('click',e=>{const el=e.target.closest('[data-cfu]');if(!el)return;const id=+el.dataset.cfu,k=cfSel.indexOf(id);if(k>=0)cfSel.splice(k,1);else if(cfSel.length<6)cfSel.push(id);else toast('Maksymalnie 6 skinów');cfRender()});
$('cfNew').addEventListener('click',()=>{if(!G.net||!G.uid){toast('Coinflip z graczami wymaga internetu');return}const sel=cfSel.map(id=>S.inv.find(x=>x.id===id)).filter(Boolean);if(!sel.length)return;const items=sel.map(cfItem),v=cfVal(items);
  takeInv(cfSel);cfSel=[];save();renderTop();$('cfNew').disabled=true;
  G.net.add('flips',{uid:G.uid,nick:String(S.nick||'?').slice(0,16),items,v,status:'open',at:NOW()}).then(()=>{sfx('open');toast('🪙 Coinflip wystawiony – czekamy na rywala',2200)}).catch(e=>{sel.forEach(i=>addInv(reItem(i)));save();renderTop();cfRender();toast(G.txMsg(e,'Nie udało się wystawić'),3000)})});
$('cfList').addEventListener('click',e=>{const j=e.target.closest('[data-cfj]'),x=e.target.closest('[data-cfx]'),w=e.target.closest('[data-cfw]');
  if(w){const f=FLIPS.find(q=>q.id===w.dataset.cfw);if(f)cfShow(f);return}
  if(x){G.net.tx('flips',x.dataset.cfx,cur=>{if(!cur||cur.status!=='open'||cur.uid!==G.uid)return undefined;return {...cur,status:'cancel'}}).catch(err=>toast(G.txMsg(err,'Ktoś już dołączył'),2500));return}
  if(j){const f=FLIPS.find(q=>q.id===j.dataset.cfj);if(!f)return;const sel=cfSel.map(id=>S.inv.find(q=>q.id===id)).filter(Boolean),items=sel.map(cfItem),v=cfVal(items);if(v<f.v*.9||v>f.v*1.1){toast(`Wybierz skiny za ${fm(f.v*.9)} – ${fm(f.v*1.1)}`,2500);return}
    takeInv(cfSel);cfSel=[];save();renderTop();
    G.net.tx('flips',f.id,cur=>{if(!cur||cur.status!=='open'||cur.uid===G.uid)return undefined;const seed=Math.floor(Math.random()*2e9),nx={...cur,j:{uid:G.uid,nick:String(S.nick||'?').slice(0,16),items,v},status:'done',seed,jat:NOW()};nx.res=cfWin(nx);return nx})
     .then(nx=>{cfShow({...nx,id:f.id})}).catch(err=>{sel.forEach(i=>addInv(reItem(i)));save();renderTop();cfRender();toast(G.txMsg(err,'Nie udało się – ktoś był szybszy'),3000)})}});
// gra z botem (lokalnie, 47,5% szans)
$('cfBot').addEventListener('click',()=>{const sel=cfSel.map(id=>S.inv.find(x=>x.id===id)).filter(Boolean);if(!sel.length)return;const items=sel.map(cfItem),v=cfVal(items);
  const r=mb32(hs('cfb'+Date.now()+Math.random())),bi=[];let left=v;for(let k=0;k<6&&left>v*.08;k++){const c=candAt(k<5?left*(.35+r()*.5):left,r);if(c.v>left*1.15)continue;bi.push(seedItem(c,r));left-=c.v}
  const bv=cfVal(bi);if(!bi.length||bv<v*.8){toast('Bot nie znalazł pasujących skinów – spróbuj inny zestaw',2500);return}
  takeInv(cfSel);cfSel=[];const f={id:'bot'+Date.now(),uid:G.uid,nick:S.nick||'Ty',items,v,j:{uid:'bot',nick:BOTS[Math.floor(Math.random()*BOTS.length)],items:bi,v:bv},status:'done',jat:NOW(),bot:true};
  f.res=Math.random()<.475*(1+(v-bv)/(v+bv))?'c':'j';save();renderTop();cfShow(f);
  setTimeout(()=>{if(f.res==='c'){withSrc({k:'cf',p:47.5},()=>[...items,...bi].forEach(i=>addInv(reItem(i))));hist('🪙',`Coinflip z botem: wygrana`,bv)}else hist('🪙','Coinflip z botem: przegrana',-v);save();renderTop();cfRender()},CF_ANIM)});
function cfShow(f){cfView=f;const w=cfWin(f),el=$('m-cf'),t0=f.jat||NOW(),left=Math.max(0,t0+CF_ANIM-NOW());
  const pc=f.v/(f.v+f.j.v);
  $('cfStage').innerHTML=`<div class="cfp ct"><div class="cfav">CT</div><b>${esc(f.nick)}</b><em>${fm(f.v)} · ${(pc*100).toFixed(1)}%</em>${cfStack(f.items)}</div>
    <div class="coin3d"><div class="cin" id="cfCoin"><div class="cf-face ct">CT</div><div class="cf-face t">T</div></div><div class="cfsh"></div></div>
    <div class="cfp t"><div class="cfav">T</div><b>${esc(f.j.nick)}</b><em>${fm(f.j.v)} · ${((1-pc)*100).toFixed(1)}%</em>${cfStack(f.j.items)}</div>`;
  $('cfRes').textContent='';el.classList.add('on');el.classList.remove('wc','wj');
  const coin=$('cfCoin'),turns=8+Math.floor(left/600),end=turns*360+(w==='c'?0:180);
  coin.style.transition='none';coin.style.transform='rotateY(0deg)';void coin.offsetWidth;
  if(left>300){sfx('open');coin.style.transition=`transform ${left}ms cubic-bezier(.15,.65,.2,1)`;coin.style.transform=`rotateY(${end}deg)`}else coin.style.transform=`rotateY(${w==='c'?0:180}deg)`;
  clearTimeout(cfShow.t);cfShow.t=setTimeout(()=>{el.classList.add(w==='c'?'wc':'wj');const me=f.uid===G.uid?'c':f.j.uid===G.uid?'j':null,tot=f.v+f.j.v;
    $('cfRes').innerHTML=`🏆 <b>${esc(w==='c'?f.nick:f.j.nick)}</b> zabiera ${fm(tot)}`;if(me){if(me===w){sfx('win');burst($('cfStage'),'#f0b93a',40)}else sfx('lose')}else sfx('msg');cfRender()},left)}
$('cfOk').addEventListener('click',()=>$('m-cf').classList.remove('on'));
/* ===== gablota ===== */
let gabPick=[];
setInterval(()=>{if(G.away||!gabPH())return;S.gabAcc=(S.gabAcc||0)+gabPH()*10/3600;if(S.gabAcc>=.01){const v=Math.floor(S.gabAcc*100)/100;S.gabAcc-=v;addMoney(v);S.st.gabE=r2((S.st.gabE||0)+v);renderTop()}},10000);
if(S&&S.gab&&S.gab.length&&!S.gabI){S.gabI=S.gab.map(id=>S.inv.find(i=>i.id===id)).filter(Boolean);takeInv(S.gabI.map(i=>i.id));delete S.gab;save()}
const gabItems=()=>S.gabI||[];
function gabHTML(list,own){const slots=Array.from({length:own?gabMax():Math.max(5,list.length)},(_,k)=>list[k]);
  return `<div class="gab"><div class="gab-glass"></div><div class="gab-row" style="--gn:${slots.length}">${slots.map((it,k)=>it?`<div class="gab-s" style="--rc:${RC[it.r]||'#888'};--d:${k*.4}s" ${own?'data-gabe="1"':''}><div class="gab-light"></div><div class="gab-it"><img src="${esc(imgOf(it.n))}" alt="" ${IMGERR}></div><div class="gab-ped"></div><div class="gab-plate"><b>${it.st?'<span class="st">ST</span> ':''}${it.sv?'<span class="sv">SV</span> ':''}${esc(it.n)}</b>${varChip(it)}<small>${it.w&&it.w!=='V'?esc(it.w)+' · ':''}${fm(it.v!=null?it.v:priceOf(it))}</small>${it.src?`<span class="gab-src">${SRCI[it.src.k]||''} ${it.src.p!=null?fmtP(it.src.p):SRCN[it.src.k]||''}</span>`:''}</div></div>`:`<div class="gab-s empty" ${own?'data-gabe="1"':''}><div class="gab-ped"></div><div class="gab-plate"><small>${own?'＋ dodaj skin':'pusto'}</small></div></div>`).join('')}</div></div>`}
function renderGab(){const L=gabItems();$('gabBox').innerHTML=gabHTML(L,true);$('gabSum').innerHTML=L.length?`${L.length}/${gabMax()} · ${fm(L.reduce((a,i)=>a+priceOf(i),0))} · <b style="color:var(--green)">+${fm(gabPH())}/h</b>`:'pusta · skiny w gablocie dają pasywny dochód'}
document.addEventListener('pointermove',e=>{const s=e.target.closest&&e.target.closest('.gab');if(!s)return;const r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;s.style.setProperty('--rx',(-y*8)+'deg');s.style.setProperty('--ry',(x*10)+'deg')});
function openGabPick(){gabPick=gabItems().map(i=>i.id);renderGabPick();$('m-gab').classList.add('on')}
function renderGabPick(){const all=[...gabItems(),...S.inv].sort((a,b)=>priceOf(b)-priceOf(a));$('gabInv').innerHTML=all.map(it=>tile(it,`data-gp="${it.id}"`,true,gabPick.includes(it.id)?'sel':'')).join('')||'<div class="empty">Brak skinów.</div>';
  const v=all.filter(i=>gabPick.includes(i.id)).reduce((a,i)=>a+priceOf(i),0);$('gabPN').innerHTML=`${gabPick.length}/${gabMax()} · <span style="color:var(--green)">+${fm(v*gabR())}/h</span>`}
$('gabInv').addEventListener('click',e=>{const el=e.target.closest('[data-gp]');if(!el)return;const id=+el.dataset.gp,k=gabPick.indexOf(id);if(k>=0)gabPick.splice(k,1);else if(gabPick.length<gabMax())gabPick.push(id);else toast(`Gablota mieści ${gabMax()} skinów`);renderGabPick()});
$('gabSave').addEventListener('click',()=>{const old=gabItems(),keep=old.filter(i=>gabPick.includes(i.id)),back=old.filter(i=>!gabPick.includes(i.id)),add=S.inv.filter(i=>gabPick.includes(i.id));
  S.inv.push(...back);takeInv(add.map(i=>i.id));S.gabI=[...keep,...add];save();renderGab();renderTop();$('m-gab').classList.remove('on');sfx('win');if(back.length)toast(`${back.length} skin(y) wróciły do ekwipunku`,1800);try{G.net&&G.net.push(true)}catch(e){}});
$('gabCancel').addEventListener('click',()=>$('m-gab').classList.remove('on'));
$('gabEdit').addEventListener('click',openGabPick);$('gabBox').addEventListener('click',e=>{if(e.target.closest('[data-gabe]'))openGabPick()});
/* ===== naklejanie ===== */
let stkIt=null;
function openStk(it){stkIt=it;renderStkM();$('m-stk').classList.add('on')}
function renderStkM(){const it=stkIt;if(!it)return;const L=it.stk||[];
  $('stkW').innerHTML=`<img src="${esc(imgOf(it.n))}" alt="" ${IMGERR}><div><b>${esc(fullName(it))}</b><div class="mute">wartość ${fm(priceOf(it))}${L.length?` · naklejki +${fm(stkBonus(it))}`:''}</div></div>`;
  $('stkSlots').innerHTML=[0,1,2,3].map(k=>L[k]?`<div class="sslot on"><img src="${esc(imgOf(L[k]))}" alt="" ${IMGERR}><small>${esc(L[k].replace('Sticker | ',''))}</small><em>+${fm(stkP(L[k])*stkK(stkP(L[k])))}</em><button class="ghost" data-sx="${k}" title="Zdrap (naklejka przepada)">✕</button></div>`:`<div class="sslot"><small>wolne miejsce</small></div>`).join('');
  const st=S.inv.filter(i=>isSt(i.n)).sort((a,b)=>priceOf(b)-priceOf(a));
  $('stkInv').innerHTML=st.length?st.map(i=>{const p=priceOf(i);return tile(i,`data-sa="${i.id}"`,true,'')+''}).join(''):'<div class="empty">Nie masz naklejek – zdobądź je z kapsuł w zakładce Skrzynki.</div>';
  $('stkInfo').innerHTML=`Naklejka podnosi wartość broni o część swojej ceny: do $1 → 3%, do $10 → 6%, do $100 → 10%, do $1000 → 15%, droższe → 22%. Naklejka zostaje na broni na zawsze (sprzedaje się razem z nią). Zdrapanie usuwa ją bez zwrotu.`}
$('stkInv').addEventListener('click',e=>{const el=e.target.closest('[data-sa]');if(!el||!stkIt)return;if((stkIt.stk||[]).length>=4){toast('Broń ma już 4 naklejki');return}const st=S.inv.find(i=>i.id===+el.dataset.sa);if(!st)return;
  const before=priceOf(stkIt);takeInv([st.id]);stkIt.stk=[...(stkIt.stk||[]),st.n];stkIt.v0=priceOf(stkIt);sfx('win');burst(el,'#f0b93a',14);save();renderTop();renderStkM();toast(`🏷️ Naklejono! Wartość ${fm(before)} → ${fm(priceOf(stkIt))}`,2200)});
$('stkSlots').addEventListener('click',e=>{const b=e.target.closest('[data-sx]');if(!b||!stkIt)return;if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Na pewno?';setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent='✕'}},3000);return}
  stkIt.stk.splice(+b.dataset.sx,1);if(!stkIt.stk.length)delete stkIt.stk;stkIt.v0=priceOf(stkIt);sfx('lose');save();renderTop();renderStkM()});
$('stkOk').addEventListener('click',()=>{$('m-stk').classList.remove('on');if(stkIt&&shown===stkIt)showItem(stkIt,'inv');if(pane==='inv')renderInv()});
/* ===== drzewko prestiżu ===== */
const PKT=[['p1','Złota moneta','+15% do kliku i auto-klikacza'],['p2','Weteran kolekcji','+25% kasy i XP za skompletowanie'],['p3','Łowca rzadkości','×1,5 szansy na Ruby/Sapphire/Emerald/Black Pearl i więcej niebieskiego w CH'],['p4','Gablota VIP','+1 miejsce w gablocie i +30% jej dochodu'],['p5','Złoty spadochron','po prestiżu zatrzymujesz 10% kasy'],['p6','Mistrz nauki','+20% XP ze wszystkiego']],PKMAX=3;
const pkPts=()=>2*(S.pres|0),pkUsed=()=>PKT.reduce((a,n)=>a+pk(n[0]),0),pkFree=()=>Math.max(0,pkPts()-pkUsed());
function renderPk(){const f=pkFree();$('pkPts').innerHTML=S.pres?`<b style="color:var(--gold);font-size:16px">${f}</b> wolnych punktów prestiżu · wydane ${pkUsed()}/${pkPts()} <span class="mute">· 2 punkty za każdy prestiż · to drzewko zostaje na zawsze</span>`:'<span class="mute">Odblokujesz po pierwszym prestiżu (Global Elite). Każdy prestiż = 2 punkty na stałe, mocne bonusy.</span>';
  $('pkTree').innerHTML=PKT.map(n=>{const l=pk(n[0]);return `<button class="skn pkn${l?' has':''}${l>=PKMAX?' max':''}${!S.pres?' lk':''}" data-pk="${n[0]}" style="--sc:#f0b93a"><b>${n[1]} <u>${l}/${PKMAX}</u></b><small>${n[2]} (za poziom)</small><span class="pips">${[0,1,2].map(i=>`<i class="${i<l?'on':''}"></i>`).join('')}</span></button>`}).join('')}
$('pkTree').addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(!b)return;const id=b.dataset.pk;if(!S.pres){toast('Drzewko prestiżu odblokujesz po pierwszym prestiżu',2200);return}if(pk(id)>=PKMAX){toast('Ta umiejętność jest na maksa');return}if(pkFree()<1){toast('Brak punktów prestiżu – zrób kolejny prestiż',2200);return}
  S.pk=S.pk||{};S.pk[id]=pk(id)+1;sfx('gold');burst(b,'#f0b93a',20);save();renderPk();renderSk();renderTop()});
/* ===== sezon tygodniowy ===== */
const wkEnd=()=>{const t=new Date();t.setHours(0,0,0,0);t.setDate(t.getDate()-((t.getDay()+6)%7)+7);return t.getTime()};
const wkScore=()=>S.wk&&S.wk.id===weekId()?Math.max(0,r2(worth()-S.wk.base)):0;
const MED=['','🥇','🥈','🥉'],SEAS_R=[null,[1,.25],[.6,.15],[.35,.1]];
const crown=p=>p&&p.st&&p.st.pr?`<span class="crown" title="Prestiż ${p.st.pr}">👑${p.st.pr>1?'<sub>'+p.st.pr+'</sub>':''}</span>`:'';
const medal=p=>(p&&p.md&&p.wk===weekId()&&MED[p.md]?`<span class="medal" title="Medal z zeszłego sezonu">${MED[p.md]}</span>`:'')+(p&&p.st&&p.st.ic&&ICONS[p.st.ic]?`<span class="nic">${ICONS[p.st.ic]}</span>`:'')+crown(p);
function seasonInfo(){const l=Math.max(0,wkEnd()-Date.now()),d=Math.floor(l/864e5),h=Math.floor(l%864e5/36e5);
  return `<div class="seas"><b>Sezon tygodniowy</b> · koniec za ${d?d+' d ':''}${h} h<br><span class="mute">Liczy się, o ile urosła wartość twojego konta od poniedziałku (teraz: <b style="color:var(--green)">${fm(wkScore())}</b>). Nagrody: 🥇 25% zarobku + 1 poziom XP · 🥈 15% + 60% XP · 🥉 10% + 35% XP, do tego medal przy nicku na cały tydzień.</span></div>`}
function seasonTick(){if(!D)return;const w=weekId();if(!S.wk||!S.wk.id){S.wk={id:w,base:r2(worth())};save();return}
  if(S.wk.id!==w){const sc=Math.max(0,r2(worth()-S.wk.base));S.wk={id:w,base:r2(worth()),prev:{id:S.wk.id,sc,paid:0}};save()}
  seasonClaim()}
function seasonClaim(){const p=S.wk&&S.wk.prev;if(!p||p.paid||!G.rank||!G.uid)return;
  const L=G.rank.filter(x=>x.id!==G.uid).map(x=>x.wk===p.id?+x.ws||0:x.pw===p.id?+x.pws||0:0).filter(v=>v>0);
  const place=p.sc>0?1+L.filter(v=>v>p.sc).length:99;p.paid=1;
  if(place<=3){const R=SEAS_R[place],xp=Math.round(need(S.lvl)*R[0]),cash=r2(Math.max(10,p.sc*R[1]));addMoney(cash);addXp(xp);S.medal={m:place,w:weekId()};hist(MED[place],`Sezon: ${place}. miejsce`,cash);sfx('gold');
    msg(MED[place],`${place}. miejsce w sezonie!`,`W zeszłym tygodniu twoje konto urosło o ${fm(p.sc)}. Nagroda: ${fm(cash)} + ${xp} XP i medal ${MED[place]} przy nicku przez cały tydzień.`);
    announce(`${MED[place]} ${place}. miejsce w sezonie (+${fm(p.sc)})`,place===1?4:3,cash)}
  save();renderTop();try{G.net&&G.net.push(true)}catch(e){}}
setInterval(seasonTick,30000);
if(S.skv===2&&skUsed()>skPts()){S.sk={};S.skv=3;setTimeout(()=>toast('🌳 Drzewko przebudowane – punkty zwrócone',3500),2500);save()}else if(S.skv===2){S.skv=3}
if(S.sk&&S.skv!==2&&S.skv!==3){const had=Object.values(S.sk).some(v=>v>0);S.sk={};S.skv=2;if(had)setTimeout(()=>toast('🌳 Drzewko zostało rozbudowane – punkty zwrócone, rozdaj je od nowa',4000),2500);save()}else if(!S.skv)S.skv=2;
G.pub=()=>{const w=weekId();return {wk:S.wk?S.wk.id:w,ws:wkScore(),pw:S.wk&&S.wk.prev?S.wk.prev.id:'',pws:S.wk&&S.wk.prev?S.wk.prev.sc:0,md:S.medal&&S.medal.w===w?S.medal.m:0,
  top:S.inv.slice().sort((a,b)=>priceOf(b)-priceOf(a)).slice(0,12).map(i=>({n:i.n,w:i.w||'',st:!!i.st,sv:!!i.sv,r:i.r|0,v:r2(priceOf(i)),...(i.src?{src:i.src}:{})})),achs:Object.keys(S.ach).slice(0,300),gab:gabItems().slice(0,8).map(i=>({n:i.n,w:i.w||'',st:!!i.st,sv:!!i.sv,r:i.r|0,v:r2(priceOf(i)),...(i.stk?{stk:i.stk}:{}),...(i.ph?{ph:i.ph}:{}),...(i.bp!=null?{bp:i.bp}:{}),...(i.src?{src:i.src}:{})}))}};
/* ===== profil gracza: najlepsze skiny + osiągnięcia ===== */
function plTopHTML(p){const t=p.top||[];if(!t.length)return '<p class="mute">Brak skinów w ekwipunku (albo gracz nie grał jeszcze w nowej wersji).</p>';
  return '<div class="pltop">'+t.map(i=>`<div style="--rc:${RC[i.r]||RC[0]}"><img src="${esc(imgOf(i.n))}" alt="" loading="lazy" ${IMGERR}><small>${i.st?'<span class="st">ST</span> ':''}${i.sv?'<span class="sv">SV</span> ':''}${esc(i.n)}${i.w&&i.w!=='V'?' ('+esc(i.w)+')':''}</small><b>${fm(i.v)}</b>${srcTag(i)}</div>`).join('')+'</div>'}
function plAchHTML(p){const a=p.achs||[];if(!a.length)return '<p class="mute">Brak osiągnięć do pokazania.</p>';const H=new Set(a);const out=[];
  FAM.forEach(([k,ico,nm,desc,get,goals])=>{let top=-1;goals.forEach((g,i)=>{if(H.has(`t_${k}${i}`))top=i});if(top>=0)out.push(`<span class="${top===goals.length-1?'mx':''}" title="${esc(nm)} ${ROM[top]} – ${top+1}/${goals.length}">${ico}<small>${esc(nm)} <b>${ROM[top]}</b></small></span>`)});
  let rk=0;RANKS.forEach((r,i)=>{if(i&&H.has('rk'+i))rk=i});if(rk)out.push(`<span title="Najwyższa ranga">🎖️<small>${esc(RANKS[rk][0])}</small></span>`);
  ACH.filter(x=>!x[0].startsWith('t_')&&!/^rk\d/.test(x[0])&&H.has(x[0])).forEach(x=>out.push(`<span title="${esc(x[3])}">${x[1]}<small>${esc(x[2])}</small></span>`));
  return `<p class="mute" style="margin:0 0 6px">${a.length}/${ACH.length} osiągnięć · pokazane najwyższe poziomy</p><div class="plach">${out.join('')}</div>`}
/* ===== reakcje w feedzie ===== */
const RX={f:'🔥',l:'😂',s:'💀',w:'😮'};let RXD={};try{RXD=JSON.parse(localStorage.getItem('casepersec-rx')||'{}')}catch(e){}
const rxHTML=f=>`<span class="rx">${Object.entries(RX).map(([k,e])=>{const n=f.re&&f.re[k]|0;return `<button data-fid="${esc(f.id)}" data-rx="${k}" class="${RXD[f.id]===k?'on':''}${n?'':' z'}">${e}${n?`<u>${n}</u>`:''}</button>`}).join('')}</span>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-rx]');if(!b)return;e.stopPropagation();const id=b.dataset.fid,k=b.dataset.rx;
  if(RXD[id]){toast('Już zareagowałeś na ten wpis',1200);return}if(!G.net||!G.net.react){toast('Reakcje wymagają internetu');return}
  RXD[id]=k;const ks=Object.keys(RXD);if(ks.length>300)delete RXD[ks[0]];try{localStorage.setItem('casepersec-rx',JSON.stringify(RXD))}catch(x){}
  b.classList.add('on');G.net.react(id,k).catch(x=>{delete RXD[id];toast(G.txMsg(x,'Nie udało się dodać reakcji'),2500)})},true);
/* ===== czat ===== */
let rTab='feed',CHAT=[],chatSeen=0,chatLast=0;try{chatSeen=+localStorage.getItem('casepersec-chs')||0}catch(e){}
const chMs=m=>m.t&&m.t.toMillis?m.t.toMillis():(m.at||Date.now());
G.setChat=l=>{const prevTop=CHAT[0]&&chMs(CHAT[0]);CHAT=l;const top=l[0]&&chMs(l[0]);if(prevTop&&top>prevTop&&l[0].uid!==G.uid)sfx('msg');renderChat()};
function renderChat(){const open=pane==='rank'&&rTab==='chat';if(open&&CHAT[0]){chatSeen=chMs(CHAT[0]);try{localStorage.setItem('casepersec-chs',chatSeen)}catch(e){}}
  const unread=CHAT.filter(m=>m.uid!==G.uid&&chMs(m)>chatSeen).length;$('chatDot').classList.toggle('on',unread>0);$('chatTabN').textContent=unread?` (${unread})`:'';
  if(!open)return;const box=$('chatList'),atBot=box.scrollHeight-box.scrollTop-box.clientHeight<40;
  box.innerHTML=CHAT.length?CHAT.slice().reverse().map(m=>`<div class="cm${m.uid===G.uid?' me':''}"><b>${esc(m.nick)}</b><span>${esc(m.txt)}</span><small>${new Date(chMs(m)).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})}</small></div>`).join(''):'<p class="mute">Nikt jeszcze nic nie napisał – zacznij!</p>';
  if(atBot||!box.dataset.init){box.scrollTop=box.scrollHeight;box.dataset.init=1}}
function chatSend(){const v=$('chatIn').value.trim().slice(0,200);if(!v)return;if(!S.nick){toast('Najpierw ustaw nick');return}if(Date.now()-chatLast<2500){toast('Wolniej 🙂',1000);return}
  if(!G.net||!G.net.chat){toast('Czat wymaga internetu');return}chatLast=Date.now();$('chatIn').value='';G.net.chat(v).catch(x=>{$('chatIn').value=v;toast(G.txMsg(x,'Nie udało się wysłać'),2500)})}
$('chatGo').addEventListener('click',chatSend);$('chatIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();chatSend()}});
$('rTabs').addEventListener('click',e=>{const b=e.target.closest('[data-rt]');if(!b)return;rTab=b.dataset.rt;document.querySelectorAll('#rTabs [data-rt]').forEach(x=>x.classList.toggle('on',x===b));$('feedBox').hidden=rTab!=='feed';$('chatBox').hidden=rTab!=='chat';renderChat()});
/* ===== historia w profilu ===== */
function renderHist(){const H=S.hist||[];$('histL').innerHTML=H.length?H.map(h=>{const m=Math.floor((Date.now()-h.t)/6e4);return `<div class="hr"><i>${h.i}</i><span>${esc(h.x)}<small>${m<1?'teraz':m<60?m+' min temu':m<1440?Math.floor(m/60)+' h temu':Math.floor(m/1440)+' d temu'}</small></span><b style="color:${h.d>0?'var(--green)':h.d<0?'var(--red)':'var(--label2)'}">${h.d>0?'+':h.d<0?'−':''}${fm(Math.abs(h.d))}</b></div>`}).join(''):'<p class="mute">Tu pojawią się twoje ostatnie dropy i zakłady.</p>';
  const sum=H.reduce((a,h)=>a+h.d,0);$('histSum').innerHTML=H.length?`bilans: <b style="color:${sum>=0?'var(--green)':'var(--red)'}">${sum>=0?'+':'−'}${fm(Math.abs(sum))}</b>`:''}
$('sndBtn').classList.toggle('on',SND_ON);$('sndBtn').addEventListener('click',()=>setSnd(!SND_ON));
$('rankSort').addEventListener('click',e=>{const b=e.target.closest('[data-rs]');if(!b)return;rSort=b.dataset.rs;renderRank()});
$('rank').addEventListener('click',e=>{const r=e.target.closest('[data-pi]');if(!r)return;const p=rankList[+r.dataset.pi];if(!p)return;
  $('plT').innerHTML=medal(p)+esc(p.nick)+badge(p.st&&p.st.cd||0,true)+(p.lvl?` <span class="mute" style="font-size:14px">poz. ${p.lvl}</span>`:'');
  $('plSub').innerHTML=`Wartość konta ${fm(p.worth)}`+(p.st&&p.st.ch?`<br><b style="color:var(--red)">🚨 Anty-cheat wykrył nieuczciwą grę ${p.st.ch}× – ostatnio: ${esc(p.st.cl||'?')}</b>`:'');
  $('plGab').innerHTML=p.gab&&p.gab.length?gabHTML(p.gab,false):'<p class="mute">Ten gracz nie ustawił jeszcze gabloty.</p>';$('plTop').innerHTML=plTopHTML(p);$('plAch').innerHTML=plAchHTML(p);
  $('plStats').innerHTML=p.st?statsHTML(p.st):'<p class="mute">Ten gracz nie ma jeszcze statystyk – pojawią się, gdy zagra w nowej wersji.</p>';
  $('plBt').hidden=!p.id||p.id===G.uid;$('plBt').dataset.id=p.id||'';$('m-player').classList.add('on')});
$('plOk').addEventListener('click',()=>$('m-player').classList.remove('on'));
$('plBt').addEventListener('click',()=>{const id=$('plBt').dataset.id;$('m-player').classList.remove('on');btNew(id)});
function renderFeed(){
  const l=G.feed||localFeed;
  const L=l.filter(f=>f.r!==1);
  const isLoss=f=>f.r===5&&/^💀/.test(f.name),isAlert=f=>f.r===5&&!isLoss(f);
  const isCas=f=>/^(🚀|🎡|🃏|💰)/.test(f.name);
  const col=f=>isLoss(f)?'var(--red)':isAlert(f)?'var(--orange)':isCas(f)?'var(--green)':f.r===4?'var(--gold)':f.r===3?'#e05aa0':RC[f.r]||RC[0];
  const vcol=f=>isLoss(f)?'var(--red)':isAlert(f)?'var(--orange)':'var(--green)';
  const ago=f=>{const ms=f.t&&f.t.toMillis?f.t.toMillis():f.at;if(!ms)return '';const m=Math.floor((Date.now()-ms)/6e4);return m<1?'teraz':m<60?m+' min':Math.floor(m/60)+' h'};
  const val=f=>!f.v?'':isLoss(f)?`−${fm(f.v)}`:fm(f.v);
  const txt=f=>esc(f.name.replace(/^💀\s*/,'').replace(/:?\s*−\$[\d\s,.]+$/,'').replace(/\s*\(\+\$[\d\s,.]+\)$/,''));
  const row=f=>`<div class="${isLoss(f)?'loss':isAlert(f)?'alert':f.r===4?'gold':''}" style="--rc:${col(f)}"><span class="fi">${isLoss(f)?'💀':isAlert(f)?'🚨':f.r===4?'★':'●'}</span><span class="fn"><b>${esc(f.nick)}</b> ${txt(f)}<small>${ago(f)}</small></span><em class="v" style="color:${vcol(f)}">${val(f)}</em>${f.id?rxHTML(f):''}</div>`;
  const wins=L.filter(f=>!isLoss(f)&&!isAlert(f)&&f.v),losses=L.filter(isLoss);
  const bw=wins.slice().sort((a,b)=>b.v-a.v)[0],bl=losses.slice().sort((a,b)=>b.v-a.v)[0];
  $('feedTop').innerHTML=(bl?`<div class="fcard loss"><span>Największa przegrana</span><b>${esc(bl.nick)}</b><small>${txt(bl)}</small><em>−${fm(bl.v)}</em></div>`:'')+(bw?`<div class="fcard win" style="--rc:var(--green)"><span>Największa wygrana</span><b>${esc(bw.nick)}</b><small>${txt(bw)}</small><em>${fm(bw.v)}</em></div>`:'');
  $('feed').innerHTML=L.length?L.map(f=>row(f).replace('<div class=""',isCas(f)?'<div class="cas"':'<div class=""')).join(''):'<div style="--rc:var(--line)" class="mute">Na razie cisza…</div>';
  if(L[0])$('ticker').innerHTML=`<span style="color:${col(L[0])}">${isLoss(L[0])?'💀':'🔔'}</span> ${esc(L[0].nick)}: ${txt(L[0])} <b style="color:${vcol(L[0])}">${val(L[0])}</b>`;
}

/* ===== konto: wspólny postęp na kilku urządzeniach ===== */
let lastInput=Date.now();document.addEventListener('pointerdown',()=>{lastInput=Date.now()},true);
G.active=()=>Date.now()-lastInput<120000;
G.SS=()=>{S.sig=sigOf(S);return JSON.parse(JSON.stringify(S))};
G.away=false;G.setAway=v=>{G.away=!!v;$('m-away').classList.toggle('on',G.away);if(G.away){spinning=false}};
$('awayGo').addEventListener('click',()=>{G.setAway(false);lastInput=Date.now();G.claim&&G.claim().then(()=>toast('✅ Grasz teraz na tym urządzeniu',2200));G.net&&G.net.push(true)});
G.login=null;G.synced=0;
G.applyCloud=o=>{const cl=o&&o.last;offSince=cl;if(D&&cl)setTimeout(()=>{if(!G.away)offline(cl)},700);if(o&&o.rid===RESET_ID&&(o.sig?o.sig!==sigOf(o):Date.now()>SIG_REQ)){flag('podrobiony zapis w chmurze');return}if(!o||o.rid!==RESET_ID)o={nick:(o&&o.nick)||S.nick||'',rid:RESET_ID,rev:Date.now(),money:5};const n=JSON.parse(JSON.stringify(BASE));S=Object.assign(n,o);S.st=Object.assign({},BASE.st,o.st);S.daily=Object.assign({},BASE.daily,o.daily);S.ach=o.ach||{};S.boost=Object.assign({until:0,lvl:0},o.boost);
  prevCore=core();syncM();S.sig=sigOf(S);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  cur=null;conSel=[];upSel=[];jSel=[];$('caseView').hidden=true;$('caseList').hidden=false;
  renderTop();renderLvl();renderProf();renderRank();({fab:fRender,inv:renderInv,work:renderWork,casino:renderJack})[pane]?.();$('m-nick').classList.toggle('on',!S.nick)};
G.syncInfo=m=>{G.synced=Date.now();if(m)toast(m,2600);if(pane==='prof')renderAcct()};
G.wipe=()=>{wiping=true;try{localStorage.removeItem(KEY);localStorage.removeItem(BAK)}catch(e){}location.reload()};
let acMode='reg';
function renderAcct(){
  if(G.login){$('acSt').textContent=G.synced?'☁️ '+new Date(G.synced).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'}):'☁️';
    $('acInfo').textContent=`Zalogowano jako ${G.login}. Postęp zapisuje się w chmurze i synchronizuje między urządzeniami. Na drugim urządzeniu wejdź w Profil → Zaloguj się.`;
    $('acBtns').innerHTML='<button class="ghost" id="acOut">Wyloguj</button>'}
  else{$('acSt').textContent='';$('acInfo').textContent='Załóż konto, żeby grać tym samym postępem na telefonie i komputerze. Masz już konto? Zaloguj się – postęp z konta zastąpi ten na tym urządzeniu.';
    $('acBtns').innerHTML='<button class="btn" id="acReg">Załóż konto</button><button class="ghost" id="acIn">Zaloguj się</button>'}
}
$('acBtns').addEventListener('click',e=>{const id=e.target.closest('button')?.id;if(!id)return;
  if(id==='acOut'){if(e.target.dataset.arm){G.acct&&G.acct.logout()}else{e.target.dataset.arm=1;e.target.textContent='Na pewno? Postęp zostanie na koncie, z tego urządzenia zniknie';setTimeout(()=>renderAcct(),4000)}return}
  openAcct(id==='acReg'?'reg':'login')});
let gateOn=false,gateOff=false;const LOGF='casepersec-logged';
function openAcct(mode){acMode=mode;$('acT').textContent=gateOn?(mode==='reg'?'Załóż konto, żeby grać':'Zaloguj się'):(mode==='reg'?'Załóż konto':'Zaloguj się');
  $('acD').textContent=(gateOff?'⚠️ Brak połączenia z serwerem – połącz się z internetem, żeby się zalogować. ':'')+(mode==='reg'?(gateOn?'Gra wymaga konta (login + hasło). Twój obecny postęp z tego urządzenia zostanie zapisany na koncie. Login służy tylko do logowania – w rankingu widać nick.':'Twój obecny postęp zostanie zapisany na nowym koncie. Login jest tylko do logowania – w rankingu dalej widać nick.'):'Postęp z konta zastąpi postęp zapisany na tym urządzeniu.');
  $('acGo').textContent=mode==='reg'?'Załóż konto':'Zaloguj się';$('acPass').autocomplete=mode==='reg'?'new-password':'current-password';$('acErr').textContent='';$('acPass').value='';
  $('acCancel').hidden=gateOn;$('acSw').hidden=!gateOn;$('acSw').textContent=mode==='reg'?'Masz już konto? Zaloguj się':'Nie masz konta? Załóż je';
  $('m-acct').classList.toggle('gate',gateOn);$('m-acct').classList.add('on')}
$('acSw').addEventListener('click',()=>openAcct(acMode==='reg'?'login':'reg'));
function gateDone(){try{localStorage.setItem(LOGF,'1')}catch(e){}if(gateOn){gateOn=false;$('m-acct').classList.remove('on','gate')}}
function showGate(off){gateOff=!!off;if(gateOn&&$('m-acct').classList.contains('on')){openAcct(acMode);return}gateOn=true;openAcct('reg')}
G.authReady=()=>{if(G.login)gateDone();else showGate(false)};
setTimeout(()=>{if(G.login)return;let f=null;try{f=localStorage.getItem(LOGF)}catch(e){}if(!G.uid&&f)return;if(!G.uid)showGate(true)},8000);
$('acCancel').addEventListener('click',()=>$('m-acct').classList.remove('on'));
const AERR={'auth/email-already-in-use':'Ten login jest już zajęty.','auth/invalid-credential':'Zły login lub hasło.','auth/wrong-password':'Zły login lub hasło.','auth/user-not-found':'Nie ma takiego konta.','auth/weak-password':'Hasło musi mieć min. 6 znaków.','auth/too-many-requests':'Za dużo prób – spróbuj za chwilę.','auth/network-request-failed':'Brak internetu.','auth/credential-already-in-use':'To konto jest już połączone z innym urządzeniem – użyj „Zaloguj się”.','auth/operation-not-allowed':'Logowanie jest chwilowo wyłączone.'};
$('acGo').addEventListener('click',()=>{const l=$('acLogin').value.trim().toLowerCase(),p=$('acPass').value;
  if(!/^[a-z0-9_.-]{3,20}$/.test(l)){$('acErr').textContent='Login: 3–20 znaków, litery, cyfry, _ . -';return}
  if(p.length<6){$('acErr').textContent='Hasło musi mieć min. 6 znaków.';return}
  if(!G.acct){$('acErr').textContent='Brak połączenia z serwerem. Sprawdź internet.';return}
  $('acGo').disabled=true;$('acErr').textContent='';save();
  (acMode==='reg'?G.acct.register(l,p):G.acct.login(l,p)).then(()=>{gateDone();$('m-acct').classList.remove('on');toast(acMode==='reg'?'✅ Konto założone – postęp jest w chmurze':'✅ Zalogowano – wczytano postęp z konta',3000);renderAcct()})
    .catch(e=>{$('acErr').textContent=AERR[e&&e.code]||('Nie udało się: '+(e&&e.code||e))}).finally(()=>{$('acGo').disabled=false})});

/* ===== profil: poziom, nagroda dnia, osiągnięcia ===== */
const ACH=[['first','📦','Pierwsza skrzynka','Otwórz skrzynkę',1],['c100','🗃️','Kolekcjoner','Otwórz 100 skrzynek',25],['c500','🏭','Fabryka skrzynek','Otwórz 500 skrzynek',100],
 ['pink','💗','Różowo','Wylosuj Classified',3],['red','🔴','Czerwień','Wylosuj Covert',10],['knife','🔪','★ Złoty strzał','Wylosuj nóż lub rękawice',100],['st','📟','StatTrak™','Zdobądź StatTrak™',3],
 ['fn','💎','Fabrycznie nowy','Float poniżej 0.01',20],['bs','🧱','Złom','Float powyżej 0.99',10],['con','📜','Kontraktor','Podpisz kontrakt',5],['conK','🗡️','Kosa z kontraktu','Kontrakt na ★',75],
 ['upg','⬆️','Upgrade','Udany upgrade',5],['upgL','🍀','Farciarz','Upgrade z szansą poniżej 10%',30],['cr10','🚀','Na księżyc','Wypłać crash ×10',30],['green','🟢','Zielone!','Traf zielone w ruletce',20],
 ['jack','💰','Jackpot','Wygraj jackpot',10],['bj21','🃏','Oczko','Trafij blackjacka z ręki',10],['k1','💵','Tysiącznik','Konto warte $1 000',50],['clk','👆','Klikacz','10 000 kliknięć',20],['d7','📅','Tydzień z rzędu','7 dni nagrody pod rząd',15],['lvl10','⭐','Weteran','Poziom 10',25]];
const ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII'];
const T=S=>S.st;
// [id, ikona, nazwa, opis(goal), getter, progi, bazowa nagroda]
const FAM=[
 ['fbl','🎖️','Kapitan',g=>`Drużyna na poziomie ${nf(g)}`,()=>fLvl(),[5,10,20,30,40,50,60,70,80],2],
 ['fbm','🎯','Obóz treningowy',g=>`Wytrenuj graczy na łącznie ${nf(g)} poziomów`,()=>fS().n.reduce((a,x)=>a+(x|0),0),[10,50,100,250,500,1000],3],
 ['fbp','🏆','Gablota z trofeami',g=>`Zdobądź ${nf(g)} trofeów`,()=>fS().pt,[10,100,1000,10000],12],
 ['fba','🤖','Bez rąk',g=>`Automat otworzy ${nf(g)} skrzynek`,()=>fS().a.n,[100,1000,5000,25000,100000],5],
 ['fbo','⚔️','Turniejowiec',g=>`Wygraj ${nf(g)} meczów drużyny`,()=>fS().od|0,[1,10,50,200,1000],3],
 ['fbg','🎁','Złoty refleks',g=>`Złap ${nf(g)} złotych paczek`,()=>fS().pk,[1,10,50,200,1000],4],
 ['op','📦','Otwieracz',g=>`Otwórz ${nf(g)} skrzynek`,()=>S.opened,[1,10,25,50,100,250,500,1000,2500,5000,10000,25000,50000,100000],1],
 ['ock','🧰','Klasyk',g=>`Otwórz ${nf(g)} skrzynek z bronią`,()=>T(S).oCase,[10,100,500,1000,5000,20000],2],
 ['ost','🏷️','Naklejkarz',g=>`Otwórz ${nf(g)} kapsuł z naklejkami`,()=>T(S).oSt,[10,50,250,1000,5000],2],
 ['osv','🏆','Pamiątkarz',g=>`Otwórz ${nf(g)} pakietów pamiątkowych`,()=>T(S).oSv,[5,25,100,500,2000],3],
 ['ocl','🗂️','Archiwista',g=>`Otwórz ${nf(g)} kolekcji`,()=>T(S).oCol,[10,50,250,1000,5000],2],
 ['kn','🔪','Nożownik',g=>`Wylosuj ${nf(g)} ★ ze skrzynek`,()=>T(S).knives,[1,3,5,10,25,50,100,250],60],
 ['cv','🔴','Czerwona seria',g=>`Wylosuj ${nf(g)} Covert`,()=>T(S).cov,[1,5,10,25,50,100,250,500,1000],8],
 ['std','📟','Licznik',g=>`Wylosuj ${nf(g)} StatTrak™`,()=>T(S).stD,[1,10,50,100,500,1000],3],
 ['dry','🥶','Pechowiec',g=>`${nf(g)} skrzynek z rzędu bez ★`,()=>T(S).maxDry,[100,250,500,1000,2000,5000],15],
 ['dryc','🧊','Szara strefa',g=>`${nf(g)} dropów z rzędu bez czerwonego`,()=>T(S).maxDryC,[100,250,500,1000],10],
 ['wo','💵','Majątek',g=>`Konto warte ${fm(g)}`,()=>worth(),[100,500,1000,5000,10000,25000,50000,100000,250000,500000,1e6,1e7],5],
 ['bd','💎','Łowca',g=>`Pojedynczy drop wart ${fm(g)}`,()=>S.best?S.best.v:0,[10,50,100,500,1000,5000,10000,50000],5],
 ['lv','⭐','Weteran',g=>`Poziom ${g}`,()=>S.lvl,[5,10,15,20,25,30,35,40,50,60,75,100,150,200],4],
 ['clk','👆','Klikacz',g=>`${nf(g)} kliknięć`,()=>S.clicks,[100,1000,5000,10000,25000,50000,100000,250000,500000,1e6],2],
 ['crt','💥','Krytyk',g=>`${nf(g)} trafień krytycznych`,()=>T(S).crits,[10,100,1000,5000,20000],3],
 ['cm','🪙','Robotnik',g=>`Zarób ${fm(g)} klikaniem`,()=>T(S).clkM,[10,100,1000,10000,100000],4],
 ['ucl','🖱️','Mocny palec',g=>`Ulepszenie kliku poz. ${g}`,()=>S.cl,[5,10,20,30,40,50],4],
 ['ual','🤖','Bez wysiłku',g=>`Auto-klikacz poz. ${g}`,()=>S.al,[5,10,20,30,40,50],4],
 ['ct','📜','Kontraktor',g=>`Podpisz ${nf(g)} kontraktów`,()=>T(S).contracts,[1,10,25,50,100,250,500,1000],4],
 ['ctk','🗡️','Alchemik',g=>`${nf(g)} ★ z kontraktów`,()=>T(S).conK,[1,3,10,25],80],
 ['up','⬆️','Ryzykant',g=>`${nf(g)} udanych upgrade'ów`,()=>T(S).upW,[1,10,25,50,100,250,500],4],
 ['upa','🎰','Upgrader',g=>`${nf(g)} prób upgrade'u`,()=>T(S).upgrades,[10,50,100,500,1000],3],
 ['bt','🎲','Hazardzista',g=>`${nf(g)} zakładów w kasynie`,()=>T(S).bets,[10,50,100,500,1000,5000,10000],3],
 ['cw','🏦','Wygrany',g=>`Wygraj łącznie ${fm(g)} w kasynie`,()=>T(S).casOut,[100,1000,10000,100000,1e6],6],
 ['cb','🚀','Astronauta',g=>`Wypłać crash ×${g}`,()=>T(S).crBest,[2,5,10,25,50,100],5],
 ['bjh','🃏','Krupier',g=>`Zagraj ${nf(g)} rozdań blackjacka`,()=>T(S).bjH,[10,100,500,1000,5000],3],
 ['bjb','♠️','Oczko',g=>`Traf ${nf(g)} blackjacków`,()=>T(S).bj21,[1,10,50,100],6],
 ['jw','💰','Jackpot',g=>`Wygraj ${nf(g)} jackpotów`,()=>T(S).jackW,[1,5,25,100,250],8],
 ['rg','🟢','Zielony',g=>`Traf zielone ${nf(g)} razy`,()=>T(S).rouG,[1,5,25,100],10],
 ['sp','💸','Inwestor',g=>`Wydaj ${fm(g)} na skrzynki`,()=>T(S).spent,[100,1000,10000,100000,1e6,1e7],5],
 ['sd','🛒','Handlarz',g=>`Sprzedaj skiny za ${fm(g)}`,()=>T(S).sold,[100,1000,10000,100000,1e6],5],
 ['uq','🎒','Kolekcjoner',g=>`Zdobądź ${nf(g)} różnych skinów`,()=>Object.keys(S.got).length,[25,50,100,250,500,1000,2000,3000],5],
 ['cd','📚','Komplet',g=>`Ukończ ${nf(g)} kolekcji`,()=>Object.keys(S.cdone).length,[1,3,5,10,20,40,80,120],15],
 ['md','🎯','Misjonarz',g=>`Wykonaj ${nf(g)} misji`,()=>T(S).misD,[10,50,100,250,500,1000,2500],5],
 ['ds','📅','Wierny',g=>`${nf(g)} dni nagrody z rzędu`,()=>T(S).maxStreak,[3,7,14,30,60,100,180,365],5],
 ['pt','⏱️','Maniak',g=>`Graj łącznie ${g} h`,()=>T(S).play/3600,[1,5,10,24,50,100,250,500,1000],6],
 ['ac','🏅','Łowca trofeów',g=>`Zdobądź ${nf(g)} osiągnięć`,()=>Object.keys(S.ach).length,[10,25,50,100,150,200,250],10]
];
const ACHT=[];
ACH.forEach(a=>{a[4]=r2(a[4]*2);a[5]=0});
FAM.forEach(([k,ico,nm,desc,get,goals,base])=>goals.forEach((g,i)=>{const id=`t_${k}${i}`,rew=r2(base*1.5*Math.pow(2.2,i));ACH.push([id,ico,`${nm} ${ROM[i]}`,desc(g),rew,0]);ACHT.push({id,k,i,get,g})}));
RANKS.forEach((r,i)=>{if(i){const id='rk'+i;ACH.push([id,'🎖️',r[0],`Zdobądź rangę ${r[0]}`,r2(10*Math.pow(1.5,i)),0]);ACHT.push({id,k:'rk',i,get:()=>myR(),g:i})}});
function ach(id,quiet){if(S.ach[id])return 0;const a=ACH.find(x=>x[0]===id);if(!a)return 0;S.ach[id]=Date.now();addMoney(a[4]);if(!quiet){toast(`🏆 ${a[2]} · +${fm(a[4])}${a[5]?` + 🎟️×${a[5]}`:''}`,3000);if(pane==='prof')renderProf()}return a[4]}
function checkAch(){let n=0,sum=0,last=null;for(let pass=0;pass<2;pass++)for(const t of ACHT){if(S.ach[t.id])continue;let v=0;try{v=t.get()}catch(e){}if(v>=t.g){sum+=ach(t.id,true);n++;last=t.id}}
  if(!n)return;const a=ACH.find(x=>x[0]===last);toast(n===1?`🏆 ${a[2]} · +${fm(sum)}`:`🏆 ${n} nowych osiągnięć · +${fm(sum)}`,3200);renderTop();if(pane==='prof')renderProf();save()}
setInterval(()=>{if(D)checkAch()},3000);
/* ===== karnet bojowy (sezon = miesiąc) ===== */
const BP_T=50,BP_XP=650,BP_PREM=750;
const MON=['Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec','Lipiec','Sierpień','Wrzesień','Październik','Listopad','Grudzień'];
const seasonId=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
function bpCheck(){if(!S.bp||S.bp.s!==seasonId()){const had=S.bp&&S.bp.s;S.bp={s:seasonId(),xp:0,cl:{},cp:{},prem:false};if(had)setTimeout(()=>msg('🎖️','Nowy sezon karnetu!',`Startuje sezon ${MON[new Date().getMonth()]}. 50 poziomów nagród czeka.`),500)}}
const bpLvl=()=>{bpCheck();return Math.min(BP_T,Math.floor(S.bp.xp/BP_XP))};
function bpRew(t,p){if(!p){if(t===50)return{k:'cov'};if(t%10===0)return{k:'cls'};return{k:'$',v:r2(3+t*1.5)}}
  if(t%25===0)return{k:'kn'};if(t%10===0)return{k:'cov'};if(t%5===0)return{k:'cls'};return{k:'$',v:r2(6+t*3)}}
const rewTxt=r=>r.k==='$'?fm(r.v).replace(',00',''):r.k==='tok'?`🎟️ ×${r.n}`:r.k==='cls'?'💗 Skin':r.k==='cov'?'🔴 Covert':'🔪 ★';
const rewCol=r=>r.k==='cls'?RC[2]:r.k==='cov'?RC[3]:r.k==='kn'?RC[4]:r.k==='tok'?'#3ddc84':'#c9d1dc';
function giftSkin(k,lab='🎖️ Karnet'){const all=D.cases.filter(c=>kindOf(c)==='case'&&c.rare.length),ul=all.filter(unlocked),c=rnd(ul.length?ul:all);
  let pool=k==='kn'?c.rare:k==='cov'?c.items.filter(n=>D.skins[n].r===3):c.items.filter(n=>D.skins[n].r===(Math.random()<.8?2:3));if(!pool.length)pool=c.items;
  const it=withSrc({k:'bp'},()=>addInv(mkItem(rnd(pool),null,Math.random()<.1)));dropAch(it);if(it.r===4)announce(`${lab}: ${fullName(it)}`,it.r,it.v0);return it}
function bpClaim(t,p){if(!D||t>bpLvl()||(p&&!S.bp.prem))return null;const key=p?'cp':'cl';if(S.bp[key][t])return null;S.bp[key][t]=1;const r=bpRew(t,p);
  if(r.k==='$'){addMoney(r.v);return{txt:fm(r.v)}}if(r.k==='tok'){S.tok=(S.tok|0)+r.n;return{txt:`${r.n}× żeton`}}const it=giftSkin(r.k);return{txt:fullName(it),it}}
const bpCan=()=>{const L=bpLvl();let n=0;for(let t=1;t<=L;t++){if(!S.bp.cl[t])n++;if(S.bp.prem&&!S.bp.cp[t])n++}return n};
function bpAfter(got){if(!got.length)return;save();renderTop();renderProf();const its=got.filter(g=>g.it);if(got.length===1&&its.length===1)showItem(its[0].it,'inv');else msg('🎖️',`Odebrano ${got.length} nagród`,got.map(g=>g.txt).join(' · '))}
function renderPass(){bpCheck();const L=bpLvl(),d=daily(),now=new Date(),end=new Date(now.getFullYear(),now.getMonth()+1,1),days=Math.ceil((end-now)/864e5);
  $('bpSeason').textContent=`Sezon: ${MON[now.getMonth()]} · zostało ${days} dni`;$('bpLvl').textContent=L;
  const inL=L>=BP_T?BP_XP:S.bp.xp%BP_XP;$('bpXpT').textContent=L>=BP_T?'MAX':`${inL} / ${BP_XP} XP`;$('bpBar').style.width=(inL/BP_XP*100)+'%';
  let h='';for(let t=1;t<=BP_T;t++){const f=bpRew(t,false),p=bpRew(t,true),cf=S.bp.cl[t],cp=S.bp.cp[t],ok=t<=L;
    h+=`<div class="bpc${ok?' ok':''}${t===L+1?' next':''}"><i>${t}</i><button data-bt="${t}" data-bp="0" class="${cf?'got':ok?'can':''}" style="--rc:${rewCol(f)}">${cf?'✓':rewTxt(f)}</button><button data-bt="${t}" data-bp="1" class="prem ${cp?'got':ok&&S.bp.prem?'can':''}" style="--rc:${rewCol(p)}">${cp?'✓':rewTxt(p)}</button></div>`}
  const tr=$('bpTrack'),sl=tr.scrollLeft;tr.innerHTML='<div class="bpc lab"><i>Poz.</i><span>Darmowe</span><span>Premium</span></div>'+h;tr.scrollLeft=sl||Math.max(0,(L-2)*64);
  const bonus=250+50*Math.min(Math.max(0,d.next-1),6);
  $('dGo').textContent=d.avail?`Bonus dnia: +${bonus} XP karnetu`:`✓ Bonus odebrany · seria ${S.daily.streak} dni`;$('dGo').disabled=!d.avail;
  const n=bpCan();$('bpAll').textContent=n?`Odbierz wszystko (${n})`:'Nic do odebrania';$('bpAll').disabled=!n;
  $('bpPrem').hidden=S.bp.prem;$('bpPrem').textContent=`Premium ${fm(BP_PREM)}`;
  $('bpInfo').textContent=`XP do karnetu zdobywasz za wszystko: skrzynki, klikanie, kontrakty, kasyno, misje. Codzienny bonus rośnie z serią dni (do +550 XP). Premium daje drugi rząd nagród: więcej kasy, skiny Classified+, Coverty i 2× ★.`}
$('bpTrack').addEventListener('click',e=>{const b=e.target.closest('[data-bt]');if(!b)return;const t=+b.dataset.bt,p=b.dataset.bp==='1';
  if(p&&!S.bp.prem){toast(`Odblokuj Premium za ${fm(BP_PREM)}, żeby odbierać te nagrody`);return}if(t>bpLvl()){toast(`Dostępne od ${t}. poziomu karnetu`);return}
  const g=bpClaim(t,p);if(g)bpAfter([g])});
$('bpAll').addEventListener('click',()=>{const got=[],L=bpLvl();for(let t=1;t<=L;t++){const a=bpClaim(t,false);if(a)got.push(a);if(S.bp.prem){const b=bpClaim(t,true);if(b)got.push(b)}}bpAfter(got)});
$('bpPrem').addEventListener('click',()=>{if(S.bp.prem)return;if(!pay(BP_PREM)){toast(`Premium kosztuje ${fm(BP_PREM)}`);return}S.bp.prem=true;for(let k=0;k<12;k++)setTimeout(spark,k*60);toast('⭐ Karnet Premium odblokowany!',3000);save();renderTop();renderProf()});

function daily(){const t=dstr(new Date()),y=dstr(new Date(Date.now()-864e5));return {avail:S.daily.last!==t,next:S.daily.last===y||S.daily.last===t?S.daily.streak+(S.daily.last===t?0:1):1}}
function renderProf(){
  $('pfNick').innerHTML=esc(S.nick||'Ty')+(evS().on?' '+ICONS[evS().on]:'')+crown({st:{pr:S.pres|0}})+badge(cdN(),true);{const R=RANKS[myR()];$('pfAv').style.setProperty('--rkc',R[1]);$('pfAv').textContent=myR()>=17?'👑':myR()>=13?'🦅':myR()>=9?'⭐':myR()>=5?'🔰':'🎯'}
  $('pfChips').innerHTML=`<span>wartość konta<b>${fm(worth())}</b></span><span>skompletowane<b>${cdN()}</b></span><span>osiągnięcia<b>${Object.keys(S.ach).length}</b></span><span>prestiż<b>${S.pres|0}</b></span><span>punkty drzewka<b>${skFree()}/${skPts()}</b></span>`;$('pfLvl').textContent='Poziom '+S.lvl;$('pfXp').style.width=Math.min(100,S.xp/need(S.lvl)*100)+'%';
  $('pfXpT').textContent=`${S.xp} / ${need(S.lvl)} XP do poziomu ${S.lvl+1} · nagroda ${fm(r2((1+(S.lvl+1)*.8)*((S.lvl+1)%5===0?3:1)))}`;
  $('pfBonus').textContent=(myR()<17?`Ranga = etap gry: następna (${RANKS[myR()+1][0]}) przy ${RK_T[myR()+1]} skompletowanych pojemnikach (masz ${cdN()}). `:'Masz Global Elite! ')+`Poziom wzmacnia monetę: +${Math.round((cMult()-1)*100)}% za klik, auto-klikacz +${Math.round((mult()-1)*100)}%. Nowe skrzynki odblokowujesz, kompletując inne tego samego typu.`;
  const d=daily();renderPass();
  $('achN').textContent=`${Object.keys(S.ach).filter(k=>ACH.some(a=>a[0]===k)).length}/${ACH.length}`;
  $('pfStats').innerHTML=statsHTML(myStats());
  const singles=ACH.filter(a=>!a[0].startsWith('t_')&&!/^rk\d/.test(a[0]));
  const fams=FAM.map(([k,ico,nm,desc,get,goals])=>{const done=goals.filter((g,i)=>S.ach[`t_${k}${i}`]).length,i=Math.min(done,goals.length-1),a=ACH.find(x=>x[0]===`t_${k}${i}`);let v=0;try{v=get()}catch(e){}const full=done===goals.length,pr=full?100:Math.min(100,v/goals[i]*100);
    return `<div class="ach${done?' on':''}${full?' full':''}"><i>${ico}</i><div><b>${a[2]} <small class="mute">${done}/${goals.length}</small></b><span>${full?'Ukończone! ':''}${a[3]} · ${fm(a[4])}${a[5]?` + 🎟️×${a[5]}`:''}</span><u class="achp"><s style="width:${pr}%"></s></u></div></div>`});
  const rkDone=RANKS.filter((r,i)=>i&&S.ach['rk'+i]).length;
  fams.push(`<div class="ach${rkDone?' on':''}"><i>🎖️</i><div><b>Drabinka rang <small class="mute">${rkDone}/17</small></b><span>Każda nowa ranga = osiągnięcie</span><u class="achp"><s style="width:${rkDone/17*100}%"></s></u></div></div>`);
  $('achs').innerHTML=fams.join('')+singles.map(a=>`<div class="ach${S.ach[a[0]]?' on':''}"><i>${a[1]}</i><div><b>${a[2]}</b><span>${a[3]} · ${fm(a[4])}${a[5]?` + 🎟️×${a[5]}`:''}</span></div></div>`).join('');
  $('profDot').classList.toggle('on',d.avail||bpCan()>0||skFree()>0);saveInfo();renderAcct();renderHist();renderSk();renderGab();
}
$('dGo').addEventListener('click',()=>{const d=daily();if(!d.avail)return;const bonus=Math.round((250+50*Math.min(Math.max(0,d.next-1),6))*(1+.15*sk('x2')));S.daily={last:dstr(new Date()),streak:d.next};S.st.maxStreak=Math.max(S.st.maxStreak,d.next);bpCheck();const L0=bpLvl();S.bp.xp+=bonus;addXp(20);if(d.next>=7)ach('d7');toast(`📅 +${bonus} XP karnetu${bpLvl()>L0?` · poziom karnetu ${bpLvl()}!`:''}`,2600);save();renderTop();renderProf()});

/* ===== nick, reset ===== */
const askNick=()=>{$('nick').value=S.nick;$('m-nick').classList.add('on');setTimeout(()=>$('nick').focus(),50)};
$('nickok').addEventListener('click',()=>{const v=$('nick').value.trim();if(!v){toast('Wpisz nick');return}S.nick=v.slice(0,16);$('m-nick').classList.remove('on');save();renderRank();renderProf();G.net&&G.net.push(true);toast('Cześć, '+S.nick+'!')});
$('nick').addEventListener('keydown',e=>{if(e.key==='Enter')$('nickok').click()});
$('rename').addEventListener('click',askNick);
let rArm=false;$('reset').addEventListener('click',()=>{
  if(!rArm){rArm=true;$('reset').textContent='Na pewno? Dotknij ponownie';setTimeout(()=>{rArm=false;$('reset').textContent='Resetuj postęp'},3000);return}
  const n=S.nick,pr=S.pres|0,skk=S.sk||{};S=JSON.parse(JSON.stringify(BASE));S.nick=n;S.pres=pr;S.sk=SKID.reduce((a,id)=>a+(skk[id]|0),0)<=17*pr?skk:{};save();rArm=false;$('reset').textContent='Resetuj postęp';renderTop();renderLvl();renderProf();toast('Postęp zresetowany')});

/* ===== dane skrzynek ===== */
fetch('data.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
  D=d;COLL={};D.cases.forEach((c,i)=>c.items.forEach(n=>(COLL[n]=COLL[n]||[]).push(i)));
  CANDS=[];for(const n in D.skins){const sk=D.skins[n];for(const w in sk.p)CANDS.push({n,w,v:sk.p[w],r:sk.r,st:false});if(sk.s)for(const w in sk.s)CANDS.push({n,w,v:sk.s[w],r:sk.r,st:true})}CANDS.sort((a,b)=>a.v-b.v);
  const gate=(list,free,per)=>list.sort((a,b)=>a.price-b.price).forEach((c,i)=>{c.cn=i<free?0:Math.floor((i-free)/per)+1;c.lv=1});
  D.cases.forEach(c=>{const k=kindOf(c);if(k==='souvenir'||k==='collection'){c.mk=c.price||0;c.ev=evOf(c);c.price=r2(Math.max(.25,c.ev*1.15))}});
  gate(D.cases.filter(c=>kindOf(c)==='collection'),2,1);
  gate(D.cases.filter(c=>kindOf(c)==='case'),3,1);gate(D.cases.filter(c=>kindOf(c)==='sticker'),3,1);gate(D.cases.filter(c=>kindOf(c)==='souvenir'),2,1);
  S.inv.forEach(i=>{S.got[i.n]=1});setTimeout(()=>offline(offSince),500);
  newMis();applyCustom();renderBoostBtn();
  S.tok=0;
  if(loadCheat){const r=loadCheat;loadCheat=null;setTimeout(()=>flag(r),1500)}
  if(G0reset){save();msg('🔄','Wielki reset!','Gra wystartowała od nowa – wszystkie konta, postępy, ranking i feed zostały usunięte. Załóż nowe konto i wybierz nick. Każdy zaczyna od zera z $5. Powodzenia!')}
  renderCases();renderTop();({fab:fRender,inv:renderInv,work:renderWork,casino:renderJack,rank:renderRank})[pane]?.();
}).catch(()=>{$('cases').innerHTML='<div class="empty">Nie udało się wczytać skrzynek. Sprawdź internet i uruchom grę ponownie.</div>'});

/* ===== pętle ===== */
setInterval(()=>{if(G.away)return;if(document.visibilityState==='visible'&&G.active&&G.active())S.st.play++;if(perSec()){addMoney(perSec());renderTop()}},1000);
setInterval(save,5000);
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')save();else{offline();renderTop();renderProf()}});

/* ===== blokada przybliżania ===== */
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));


/* ===== marginesy na Dynamic Island w poziomie ===== */
function sides(){
  const cs=getComputedStyle($('sab'));let l=parseFloat(cs.paddingLeft)||0,r=parseFloat(cs.paddingRight)||0;
  const st=navigator.standalone||matchMedia('(display-mode: standalone)').matches,land=innerWidth>innerHeight,notch=Math.max(screen.width,screen.height)>=812;
  if(st&&land&&notch&&!l&&!r){l=r=44}
  const s=document.documentElement.style;s.setProperty('--sl',l+'px');s.setProperty('--sr',r+'px');
  $('dbg').textContent=`${VERSION} · okno ${innerWidth}×${innerHeight} · boki ${l}/${r}px`;
}
sides();addEventListener('resize',sides);addEventListener('orientationchange',()=>setTimeout(sides,300));

/* ===== wspólny czas + wymuszanie aktualizacji (wszyscy grają tą samą wersją) ===== */
let verReload=false;
async function syncVer(){try{const t0=Date.now(),r=await fetch('ver.txt?t='+t0,{cache:'no-store'}),t1=Date.now();if(!r.ok)return;
  const d=Date.parse(r.headers.get('date'));if(d){const sk=d+500-(t0+t1)/2;SKEW=Math.abs(sk)>1500?Math.round(sk):0}
  const v=(await r.text()).trim();if(v&&v!==VERSION&&!verReload){verReload=true;const go=()=>{if(spinning||cr.state==='run'||bj.state!=='idle'||mn.on||whBusy||document.querySelector('.modal.on')){setTimeout(go,2000);return}toast('🔄 Nowa wersja gry – aktualizuję…',2500);save();setTimeout(()=>location.reload(),1200)};go()}}catch(e){}}
syncVer();setInterval(syncVer,45000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncVer()});

/* ===== PWA: offline + aktualizacje ===== */
let wantReload=false;
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    const offer=w=>w.postMessage('update'); // po cichu: nową wersję i tak wczytuje syncVer
    if(reg.waiting&&navigator.serviceWorker.controller)offer(reg.waiting);
    reg.addEventListener('updatefound',()=>{const w=reg.installing;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer(w)})});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{})});
  }).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!wantReload)return;wantReload=false;location.reload()});
}

/* ===== update 0.30: zakładka Event ===== */
const PNV='0.38';
const evSf=n=>`${nf(n)} ❄️`;
function evTop(){const h=hhInfo(),c=$('hhChip');c.hidden=!h.on;if(h.on){const m=Math.floor(h.left/6e4),s=Math.floor(h.left%6e4/1e3);$('hhT').textContent=m>=60?`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')} h`:`${m}:${String(s).padStart(2,'0')}`}
}
/* --- wspólny rywal dnia --- */
const BOSS=[['BOT Elmer',3000,'#D9A441'],['Rusher B',9000,'#5EA0FF'],['Smurf z Silvera',20000,'#54D6A0'],['AWPer z mida',40000,'#FF8A54'],['Cziter',75000,'#FF4F5E']];
const bossNew=id=>({id,d:0,cl:{}});
function bossRoll(){const e=evS(),id=evDay();if(!e.boss){e.boss=bossNew(id);return}if(e.boss.id===id)return;
  if(e.boss.id<id){const o=e.boss,tot=bossTot(o);let n=0;BOSS.forEach((b,k)=>{if(tot>=b[1]&&!o.cl[k]&&o.d>=bossMin(k)){bossPay(k,o,true);n++}});if(n)msg('🎯','Rywale z wczoraj pokonani!',`Ekipa wygrała – nagrody za ${n} ${n===1?'poziom':'poziomy'} wpadły na konto.`);e.pb={id:o.id,d:o.d};e.boss=bossNew(id);save()}}
const bossMin=k=>[60,150,300,500,800][k];
const bossOth=id=>(G.rank||[]).filter(p=>p.id!==G.uid&&p.st).map(p=>({nick:p.nick,d:p.st.bi===id?+p.st.bd||0:p.st.pbi===id?+p.st.pbd||0:0})).filter(x=>x.d>0);
const bossTot=b=>b.d+bossOth(b.id).reduce((a,x)=>a+x.d,0);
const bossRw=k=>({sf:40+30*k,cash:r2(evM()*(4+4*k)),xp:Math.round(need(S.lvl)*.12*(1+k*.5)),skin:k===4?'kn':k>=2?'cov':k===1?'cls':null});
function bossPay(k,b,quiet){const r=bossRw(k);b.cl[k]=1;addMoney(r.cash);addXp(r.xp);if(evOn()){evS().sf+=r.sf}let it=null;if(r.skin)it=evGift(r.skin);hist('🎯',`Rywal: ${BOSS[k][0]}`,r.cash);if(!quiet){sfx('gold');for(let i=0;i<14;i++)setTimeout(spark,i*60);if(it)showItem(it,'inv');toast(`🎯 +${fm(r.cash)} · +${r.xp} XP${evOn()?` · +${r.sf} ❄️`:''}`,3000)}return it}
let bossUi=0;
function bossHit(n){bossRoll();const b=evS().boss,h=hhInfo().on?1.5:1;b.d=+(b.d+n*h).toFixed(1);if(pane==='ev'&&evTab==='boss'&&!bossUi){bossUi=1;setTimeout(()=>{bossUi=0;if(pane==='ev'&&evTab==='boss')bossRender()},250)}evDot()}
const BGUN=['P250 | Sand Dune','P90 | Sand Spray','AK-47 | Safari Mesh','AWP | Safari Mesh','AK-47 | Redline'],BPRE=['P250','P90','AK-47','AWP','AK-47'];
const bGun=k=>D?imgOf(D.skins[BGUN[k]]?BGUN[k]:Object.keys(D.skins).find(n=>n.startsWith(BPRE[k]+' |'))):'';
// postać rywala: strój, głowa i dodatki zależą od poziomu
function bossMan(k){const O=[['#9A4A3C','#6E3128','#3B4150'],['#2F67B8','#1F4683','#E3B58E'],['#3E8F70','#28624C','#E9C09A'],['#6E7A45','#4A5430','#5B6438'],['#23252F','#15161D','#1B1D26']][k],skin='#E3B58E',e=k===4?'#FF2D3F':'#1B2030';
  const camo=k===3?'<g fill="#4A5430" opacity=".8"><circle cx="66" cy="150" r="9"/><circle cx="138" cy="140" r="7"/><circle cx="128" cy="176" r="10"/><circle cx="78" cy="186" r="8"/></g>':'';
  const stripe=k===1?'<path d="M55 132l-8 68M62 126l-6 74M145 132l8 68M138 126l6 74" stroke="#fff" stroke-width="4" opacity=".9"/>':'';
  const head=k===0?`<path d="M70 58c0-22 12-36 30-36s30 14 30 36v14c0 18-12 30-30 30S70 90 70 72z" fill="${O[2]}"/><rect x="77" y="50" width="46" height="19" rx="9.500" fill="${skin}"/><circle cx="89" cy="59.500" r="6" fill="#fff"/><circle cx="111" cy="59.500" r="6" fill="#fff"/><circle cx="91.500" cy="60" r="2.800" fill="${e}"/><circle cx="108.500" cy="60" r="2.800" fill="${e}"/><path d="M90 84h20" stroke="#262B37" stroke-width="3" stroke-linecap="round"/>`
   :k===1?`<path d="M71 56c0-20 12-32 29-32s29 12 29 32v16c0 18-12 30-29 30S71 90 71 72z" fill="${skin}"/><path d="M68 50c0-20 14-31 32-31s32 11 32 31l-10-5H78z" fill="#E4483D"/><path d="M118 40h26c3 0 3 6 0 7l-26 1z" fill="#C23329"/><path d="M74 55h23v8c0 6-5 9-11 9s-12-4-12-10zM103 55h23v7c0 6-6 10-12 10s-11-3-11-9z" fill="#14161D"/><path d="M96 58h8" stroke="#14161D" stroke-width="3"/><path d="M79 59l6 0M108 59l6 0" stroke="#7E93B8" stroke-width="2.500" stroke-linecap="round"/><path d="M89 87q11 7 22 0" stroke="#7A3F2C" stroke-width="3" fill="none" stroke-linecap="round"/>`
   :k===2?`<path d="M71 56c0-20 12-32 29-32s29 12 29 32v16c0 18-12 30-29 30S71 90 71 72z" fill="${skin}"/><path d="M69 52c-2-22 12-35 31-35s33 13 31 35c-20-7-42-7-62 0z" fill="#4C7BE0"/><path d="M68 47c20-8 44-8 64 0v9c-20-7-44-7-64 0z" fill="#3560BE"/><circle cx="100" cy="15" r="7" fill="#fff"/><path d="M80 60l14 4M120 60l-14 4" stroke="#5A3A26" stroke-width="3.500" stroke-linecap="round"/><circle cx="88" cy="69" r="3.600" fill="${e}"/><circle cx="112" cy="69" r="3.600" fill="${e}"/><path d="M88 86q14 8 24-3" stroke="#7A3F2C" stroke-width="3" fill="none" stroke-linecap="round"/>`
   :k===3?`<path d="M71 56c0-20 12-32 29-32s29 12 29 32v16c0 18-12 30-29 30S71 90 71 72z" fill="${O[2]}"/><rect x="77" y="54" width="46" height="17" rx="8.500" fill="${skin}"/><path d="M80 57l12 3M120 57l-12 3" stroke="#3B2A1C" stroke-width="3" stroke-linecap="round"/><circle cx="89" cy="64" r="3.300" fill="${e}"/><circle cx="111" cy="64" r="3.300" fill="${e}"/><path d="M52 47c14-7 20-8 22-20 10-9 42-9 52 0 2 12 8 13 22 20-28 9-68 9-96 0z" fill="#59653A"/><path d="M75 34c16-6 34-6 50 0v7c-16-5-34-5-50 0z" fill="#3E4828"/>`
   :`<path d="M60 74c-4-34 14-58 40-58s44 24 40 58c-2 20-16 34-40 34S62 94 60 74z" fill="#23252F"/><path d="M73 62c0-18 11-29 27-29s27 11 27 29v10c0 16-11 27-27 27S73 88 73 72z" fill="#0C0D12"/><g class="bge"><path d="M81 58l15 6-13 5zM119 58l-15 6 13 5z" fill="#FF2D3F"/><path d="M84 84h4v-4h5v4h5v-4h5v4h5v-4h5v4h4" stroke="#FF2D3F" stroke-width="2.500" fill="none"/></g>`;
  return manBody(O,head,bGun(k),k===0,camo+stripe,k===1||k===2?'#CF9E78':O[2])}
const manBody=(O,head,gun,small,extra='',neck='#CF9E78')=>`<ellipse cx="100" cy="198" rx="58" ry="7" fill="#000" opacity=".35"/><path d="M46 200l6-66c2-16 14-24 32-27h32c18 3 30 11 32 27l6 66z" fill="${O[0]}"/>${extra}<path d="M88 96h24v14c-6 7-18 7-24 0z" fill="${neck}"/>
   <path d="M66 116h68v62c-20 7-48 7-68 0z" fill="${O[1]}"/><path d="M74 112v10M126 112v10" stroke="${O[1]}" stroke-width="9"/><path d="M73 156h15v16H73zM92.500 158h15v16h-15zM112 156h15v16h-15z" fill="#0003"/><g class="bh">${head}</g>
   <path d="M52 134c-8 10-8 26 6 32l20-8M148 134c8 10 8 26-6 32l-20-8" fill="none" stroke="${O[0]}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><g class="gn">${gun?`<image href="${esc(gun)}" x="${small?56:22}" y="${small?112:96}" width="${small?80:148}" height="${small?72:104}"/>`:''}</g><circle cx="80" cy="159" r="9.500" fill="#23262F"/><circle cx="122" cy="157" r="9.500" fill="#23262F"/>`;
/* moi gracze: [strój, kamizelka, cera, włosy, twarz, nakrycie] */
const TM=[['#8492AD','#5C6985','#E9C09A','#6B4428','ok',''],['#57A978','#3A7A56','#D9A276','#2A2220','sun','cap:#2F8F5B'],['#3F7FD6','#27559A','#E3B58E','#3A2A20','ok','hel:#2B5DA8'],['#3B4263','#272C46','#2B3045','','bal','hood:#30365A'],['#E8743C','#A64A20','#C98D62','#241C1A','ok','hel:#C2541F'],
 ['#2F9A94','#1E6A66','#E9C09A','','ok','bea:#1F7F7A'],['#C99524','#8A6414','#E3B58E','#4B3020','sun','hs:#2A2E3B'],['#D0618F','#8F3B60','#D9A276','#8E8E97','ok','cap:#A3406A'],['#8565DC','#5B41A6','#E9C09A','#C98A3A','ok','hs:#3E2F78'],['#C93F3F','#8A2525','#E3B58E','#241C1A','sun','hel:#E0A92E']];
function manHead(c){const [,,sk,hr,fc,g]=c,[gt,gc]=g.split(':');let o='';
  if(gt==='hood')o+=`<path d="M62 74c-3-32 14-54 38-54s41 22 38 54c-2 18-16 32-38 32S64 92 62 74z" fill="${gc}"/>`;
  o+=`<path d="M71 56c0-20 12-32 29-32s29 12 29 32v16c0 18-12 30-29 30S71 90 71 72z" fill="${sk}"/>`;
  if(hr&&gt!=='hel')o+=`<path d="M69 58c-3-24 12-38 31-38s35 14 31 38c-4-8-8-14-14-17-10 5-26 5-36 1-6 4-9 9-12 16z" fill="${hr}"/>`;
  if(fc==='bal')o+=`<rect x="77" y="52" width="46" height="18" rx="9" fill="#E3B58E"/>`;
  if(fc==='sun')o+=`<path d="M74 56h23v8c0 6-5 9-11 9s-12-4-12-10zM103 56h23v7c0 6-6 10-12 10s-11-3-11-9z" fill="#14161D"/><path d="M96 59h8" stroke="#14161D" stroke-width="3"/><path d="M79 60h6M108 60h6" stroke="#8FA6CF" stroke-width="2.500" stroke-linecap="round"/>`;
  else o+=`<circle cx="88" cy="62" r="3.800" fill="#1B2030"/><circle cx="112" cy="62" r="3.800" fill="#1B2030"/><path d="M82 53q6-4 12-1M106 52q6-3 12 1" stroke="#3B2A1C" stroke-width="2.600" fill="none" stroke-linecap="round"/>`;
  if(fc!=='bal')o+='<path d="M90 84q10 7 20 0" stroke="#7A3F2C" stroke-width="3" fill="none" stroke-linecap="round"/>';
  if(gt==='cap')o+=`<path d="M68 48c0-20 14-31 32-31s32 11 32 31c-20-5-44-5-64 0z" fill="${gc}"/><path d="M82 42c-10 0-24 3-27 8 12 3 28 1 40-3z" fill="${gc}" style="filter:brightness(.8)"/>`;
  if(gt==='bea')o+=`<path d="M69 50c-2-22 12-34 31-34s33 12 31 34c-20-7-42-7-62 0z" fill="${gc}"/><path d="M68 46c20-8 44-8 64 0v9c-20-7-44-7-64 0z" fill="${gc}" style="filter:brightness(1.250)"/>`;
  if(gt==='hel')o+=`<path d="M65 58c-4-28 13-42 35-42s39 14 35 42l-7-2c-2-7-4-10-7-12-14 4-28 4-42 0-3 2-5 5-7 12z" fill="${gc}"/><path d="M80 25c12-5 28-5 40 0" stroke="#fff" stroke-width="3" opacity=".35" fill="none"/><path d="M70 58v18l12 14" stroke="#23262F" stroke-width="3" fill="none"/>`;
  if(gt==='hs')o+=`<path d="M68 62c-3-30 12-46 32-46s35 16 32 46" fill="none" stroke="${gc}" stroke-width="6"/><rect x="61" y="54" width="13" height="23" rx="6" fill="${gc}"/><rect x="126" y="54" width="13" height="23" rx="6" fill="${gc}"/><path d="M68 76c2 12 10 16 20 16" stroke="${gc}" stroke-width="3" fill="none"/><circle cx="89" cy="92" r="3.500" fill="${gc}"/>`;
  return o}
const teamMan=i=>manBody(TM[i],manHead(TM[i]),fImg(i),[0,1,3,7,8,9].includes(i),'',TM[i][4]==='bal'?TM[i][2]:TM[i][2]);
const teamPic=(i,vb='24 8 152 152')=>`<svg viewBox="${vb}" aria-hidden="true">${teamMan(i)}</svg>`;
const MAPBG=(id,dusk)=>`<svg class="mapbg" viewBox="0 0 960 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1">${dusk?'<stop offset="0" stop-color="#2A1B3D"/><stop offset=".55" stop-color="#8E3B46"/><stop offset="1" stop-color="#FF9A54"/>':'<stop offset="0" stop-color="#6FA6D8"/><stop offset="1" stop-color="#F0D2A0"/>'}</linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1">${dusk?'<stop offset="0" stop-color="#6B3A3C"/><stop offset="1" stop-color="#2E1A24"/>':'<stop offset="0" stop-color="#D9B27A"/><stop offset="1" stop-color="#A87C48"/>'}</linearGradient></defs>
  <rect width="960" height="400" fill="url(#${id}a)"/>${dusk?'<circle cx="480" cy="225" r="120" fill="#FFD08A" opacity=".35"/><circle cx="480" cy="225" r="70" fill="#FFE2AE" opacity=".5"/>':''}
  <path d="M0 250V150h60v-36h52v36h70v-54h30v-26c0-26 44-26 44 0v26h30v90h388v-70h40V92h78v24h40v44h56v-26h72v116z" fill="${dusk?'#4A2738':'#C99F66'}" opacity=".8"/>
  <path d="M0 330V200h110v-28h90v28h120v40h320v-40h96v-44h104v44h120v130z" fill="url(#${id}b)"/><path d="M0 200h110v7H0zM110 172h90v7h-90zM200 200h120v7H200zM640 200h96v7h-96zM736 156h104v7H736zM840 200h120v7H840z" fill="${dusk?'#C77A52':'#EBCB95'}" opacity=".75"/><g fill="${dusk?'#1D1019':'#6B4B2C'}"><path d="M40 330v-56c0-30 52-30 52 0v56zM868 330v-56c0-30 52-30 52 0v56z"/><path d="M136 206h26v32h-26zM234 226h24v30h-24zM768 190h30v36h-30zM668 226h24v30h-24z"/></g>${dusk?'<g fill="#FFC46B" opacity=".85"><path d="M140 210h8v24h-8zM772 194h9v28h-9zM781 194h13v28h-13z"/></g>':''}
  <path d="M0 326h960v74H0z" fill="${dusk?'#3A2029':'#C59A62'}"/><path d="M0 326h960v5H0z" fill="${dusk?'#7A4238':'#A87C48'}"/></svg>`;
function bossSvg(k){return `<svg viewBox="30 4 140 140" aria-hidden="true">${bossMan(k)}</svg>`}
function bossScene(k){return `<svg viewBox="0 0 480 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="bsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FA6D8"/><stop offset="1" stop-color="#F0D2A0"/></linearGradient><linearGradient id="bwl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9B27A"/><stop offset="1" stop-color="#A87C48"/></linearGradient></defs>
  <rect width="480" height="270" fill="url(#bsk)"/><path d="M0 70h70V44h46v26h60V30h22V18h64v12h22v40h70V52h52v18h74v200H0z" fill="url(#bwl)"/><path d="M0 70h176v8H0zM286 70h194v8H286zM176 30h108v7H176z" fill="#EBCB95"/><path d="M196 230v-88c0-46 88-46 88 0v88z" fill="#5E4227"/><path d="M196 142c0-46 88-46 88 0" fill="none" stroke="#EBCB95" stroke-width="7"/><path d="M36 104h40v48H36zM392 104h40v48h-40z" fill="#6B4B2C"/><path d="M56 104v48M36 128h40M412 104v48M392 128h40" stroke="#EBCB95" stroke-width="3"/><g stroke="#8F683B" stroke-width="2" opacity=".5"><path d="M100 100h30M118 116h26M320 96h34M344 118h28M96 186h34M330 176h32"/></g><path d="M0 222h480v48H0z" fill="#C59A62"/><path d="M0 222h480v5H0z" fill="#A87C48"/>
  <text x="342" y="168" font-size="46" font-weight="900" fill="#B8402F" opacity=".75" transform="rotate(-6 342 168)">B</text>
  <g transform="translate(140 52)"><g class="who w${k}"><g class="wb">${bossMan(k)}</g></g></g>
  <g><path d="M10 176h92v94H10z" fill="#8A5E2E"/><path d="M10 176h92v94H10zM10 176l92 94M102 176l-92 94" fill="none" stroke="#5F3F1C" stroke-width="7"/><path d="M372 196h96v74h-96z" fill="#96682F"/><path d="M372 196h96v74h-96zM372 220h96M372 246h96" fill="none" stroke="#5F3F1C" stroke-width="6"/></g></svg><img class="fpv" alt=""><div class="kfd" id="bossKf"></div>`}
function bossRender(){bossRoll();const b=evS().boss,tot=bossTot(b);let k=BOSS.findIndex(x=>tot<x[1]);const all=k<0;if(all)k=4;const lo=k?BOSS[k-1][1]:0,hi=BOSS[k][1],hp=Math.max(0,hi-tot),pc=all?0:hp/(hi-lo)*100,c=BOSS[k][2];
  const box=$('bossArt');if(box.dataset.k!==String(k)){box.dataset.k=k;box.innerHTML=bossScene(k)}box.style.setProperty('--bc',c);box.classList.toggle('dead',all);if(!box.querySelector('.fpv').getAttribute('src'))$('bossGw').dataset.k='';gwRender();$('bossSt').innerHTML=BOSS.map((x,i)=>`<i class="${tot>=x[1]?'dn':i===k&&!all?'on':''}">${bossSvg(i)}</i>`).join('');
  $('bossNm').innerHTML=all?'🏆 Cziter dostał VAC-a!':`<small>Runda ${k+1}/5</small>${BOSS[k][0]}`;$('bossHp').style.width=pc+'%';$('bossHp2').style.width=pc+'%';$('bossHp').style.background=c;$('bossHpT').textContent=all?'Nowi rywale o północy':`${nf(Math.ceil(hp))} / ${nf(hi-lo)} HP`;
  $('bossRw').innerHTML=BOSS.map((x,i)=>{const r=bossRw(i),dn=tot>=x[1],cl=b.cl[i],my=b.d>=bossMin(i);return `<div class="brw${dn?' dn':''}${cl?' cl':''}"><b>${i+1}. ${x[0]}</b><small>${evOn()?`${r.sf} ❄️ · `:''}${fm(r.cash)} · ${r.xp} XP${r.skin?` · ${rewTxt({k:r.skin})}`:''}</small>${cl?'<em>✓</em>':dn&&my?`<button class="btn green" data-bk="${i}">Odbierz</button>`:dn?`<em>zadaj min. ${bossMin(i)} obr.</em>`:`<em>${Math.floor(Math.min(1,tot/x[1])*100)}%</em>`}</div>`}).join('');
  const L=[{nick:(S.nick||'Ty')+' (ty)',d:b.d,me:1},...bossOth(b.id)].sort((a,z)=>z.d-a.d),mx=Math.max(1,L[0].d);
  $('bossDmg').innerHTML=L.slice(0,8).map((x,i)=>`<div class="bdr${x.me?' me':''}"><span>${['🥇','🥈','🥉'][i]||(i+1)+'.'} ${esc(x.nick)}</span><i style="width:${x.d/mx*100}%"></i><b>${nf(x.d)}</b></div>`).join('')}
$('bossArt').addEventListener('pointerdown',e=>{if(!acOk(e))return;coinHit(e,$('bossArt'));bossShot(e)});
// strzał: obrażenia zależą od broni (GW), +1 daje samo kliknięcie (BDMG); AWP przeładowuje 1,2 s
const GW={p:['Pistolet',1,3,/^(Glock-18|USP-S|P250|P2000|Five-SeveN|Tec-9|CZ75-Auto|Desert Eagle|R8 Revolver|Dual Berettas|Zeus x27) \|/],a:['AK / M4',2,5,/^(AK-47|M4A4|M4A1-S) \|/],w:['AWP',11,23,/^AWP \|/]};let gwC=null,gwT=0,awT=0;
function gwBest(){if(gwC&&Date.now()-gwT<2500)return gwC;gwT=Date.now();const o={p:null,a:null,w:null};for(const it of [...S.inv,...(S.gabI||[])])for(const k in GW)if(GW[k][3].test(it.n)){const v=priceOf(it);if(!o[k]||v>o[k].v)o[k]={it,v};break}return gwC=o}
const gwCur=()=>{const k=evS().gw||'p';return k==='p'||gwBest()[k]?k:'p'};
function gwRender(){const b=gwBest(),c=gwCur(),key=c+'|'+Object.values(b).map(x=>x?x.it.id:'').join();const el=$('bossGw');if(el.dataset.k===key)return;el.dataset.k=key;el.innerHTML=Object.keys(GW).map(k=>{const x=b[k],ok=k==='p'||x,im=x?imgOf(x.it.n):imgOf(FSX[{p:0,a:4,w:5}[k]]);return `<button data-gw="${k}" class="${k===c?'on':''}${ok?'':' lk'}"><img src="${esc(im)}" alt="" ${IMGERR}><span><b>${GW[k][0]}</b><small>${ok?`głowa ${GW[k][2]+1} · ciało ${GW[k][1]+1}`:`zdobądź ${GW[k][0]}`}</small></span></button>`}).join('');const x=b[c],g=$('bossArt').querySelector('.fpv');if(g)g.src=x?imgOf(x.it.n):imgOf(FSX[0])}
$('bossGw').addEventListener('click',e=>{const b=e.target.closest('[data-gw]');if(!b)return;const k=b.dataset.gw;if(k!=='p'&&!gwBest()[k]){toast(`Zdobądź skin ${k==='w'?'AWP':'AK-47 albo M4'}, żeby strzelać z tej broni`,2400);return}evS().gw=k;save();gwRender()});
const BSAY=[['Gdzie jest B?','Ja tylko planuję','Mam P250!'],['RUSH B!','Nie stójcie!','Go go go!'],['Jestem Silver, serio','To moje drugie konto','gg ez'],['Trzymam mid','Nie peekuj','Jeden strzał'],['To tylko ustawienia','Lag!','Zgłaszajcie, śmiało']];
setInterval(()=>{if(pane!=='ev'||evTab!=='boss'||document.visibilityState!=='visible'||document.querySelector('.modal.on'))return;const a=$('bossArt'),h=a.querySelector('.bh');if(!h||a.classList.contains('dead')||Math.random()<.45)return;const r=a.getBoundingClientRect(),b=h.getBoundingClientRect(),L=BSAY[+a.dataset.k||0],d=document.createElement('div');d.className='bsay';d.textContent=L[Math.floor(Math.random()*3)];d.style.left=Math.max(70,Math.min(r.width-70,b.left-r.left+b.width/2))+'px';d.style.top=Math.max(30,b.top-r.top-6)+'px';a.appendChild(d);setTimeout(()=>d.remove(),1900)},2600);
let kfN=0;function bossShot(e){const gk=gwCur(),gg=GW[gk];if(gk==='w'){if(Date.now()-awT<1200)return;awT=Date.now()}{const g=$('bossArt').querySelector('.fpv');if(g){g.classList.remove('rc','bolt');void g.offsetWidth;g.classList.add(gk==='w'?'bolt':'rc')}}const a=$('bossArt'),r=a.getBoundingClientRect(),x=e.clientX,y=e.clientY,inR=(q,p=0)=>{const b=q&&q.getBoundingClientRect();return b&&x>b.left-p&&x<b.right+p&&y>b.top-p&&y<b.bottom+p},dead=a.classList.contains('dead');
  const hs=!dead&&inR(a.querySelector('.bh'),3),hit=hs||(!dead&&inR(a.querySelector('.wb')));const m=document.createElement('i');m.className=hit?'hm'+(hs?' hs':''):'bhl';m.style.left=x-r.left+'px';m.style.top=y-r.top+'px';a.appendChild(m);setTimeout(()=>m.remove(),hit?320:2600);
  sfx(hs?'hs':'shot');if(!hit)return;bossHit(hs?gg[2]:gg[1]);{const d=document.createElement('u');d.className='dmg'+(hs?' hs':'');d.textContent='−'+((hs?gg[2]:gg[1])+1);d.style.left=x-r.left+'px';d.style.top=y-r.top+'px';a.appendChild(d);setTimeout(()=>d.remove(),700)}vib(hs?14:5);if(hs)FX.spark(x,y,'#FF5A4A',6,220);const w=a.querySelector('.wb');w.classList.remove('ow');void w.getBoundingClientRect();w.classList.add('ow');
  if(hs&&++kfN%4===0){const k=$('bossKf'),d=document.createElement('div');d.innerHTML=`<b>${esc(S.nick||'Ty')}</b> <em>HEADSHOT</em> ${esc(BOSS[+a.dataset.k||0][0])}`;k.prepend(d);while(k.children.length>3)k.lastChild.remove();setTimeout(()=>d.remove(),2600)}}
$('bossRw').addEventListener('click',e=>{const b=e.target.closest('[data-bk]');if(!b)return;const k=+b.dataset.bk,o=evS().boss;if(o.cl[k]||bossTot(o)<BOSS[k][1]||o.d<bossMin(k))return;bossPay(k,o);save();renderTop();evRender();evDot()});
/* --- prezenty --- */
const evGift=k=>{const it=giftSkin(k,'🎄 Event');it.src={k:'ev'};return it};
/* --- koło fortuny --- */
const WH=[['cash',3,20,'#2b6cb0'],['sf',15,17,'#1f8a8a'],['xp',.1,14,'#6b46c1'],['cash',8,11,'#2f855a'],['sf',40,9,'#1f8a8a'],['boost',15,8,'#b7472a'],['cls',0,8,RC[2]],['spin',1,5,'#4a5568'],['cash',25,4,'#2f855a'],['sf',150,2.2,'#12b5b5'],['cov',0,1.5,RC[3]],['kn',0,.3,RC[4]]];
const WHX=[0,4,2,6,3,10,1,5,8,7,9,11],WHC=7200000,WHM=4;
const whLbl=w=>w[0]==='cash'||(w[0]==='sf'&&!evOn())?fm(evM()*(w[0]==='sf'?w[1]/12:w[1])).replace(/,\d\d$/,''):w[0]==='sf'?w[1]+' ❄️':w[0]==='xp'?nf(need(S.lvl)*w[1])+' XP':w[0]==='boost'?'2× XP 15m':w[0]==='spin'?'+1 spin':w[0]==='cls'?'💗 skin':w[0]==='cov'?'🔴 Covert':'🔪 NÓŻ';
function whFree(){const e=evS(),n=Date.now();if(e.ft>n)e.ft=n;if(e.fs>=WHM){e.ft=n;return e.fs}const k=Math.floor((n-e.ft)/WHC);if(k>0){e.fs=Math.min(WHM,e.fs+k);e.ft+=k*WHC}return e.fs}
let whRot=0,whBusy=false;
function whRender(){const n=WHX.length,a=360/n;$('whl').style.background=`conic-gradient(from ${-a/2}deg,${WHX.map((i,k)=>`${WH[i][3]} ${k*a}deg ${(k+1)*a-.8}deg,#0b1018 ${(k+1)*a-.8}deg ${(k+1)*a}deg`).join(',')})`;
  $('whl').innerHTML=WHX.map((i,k)=>`<span style="transform:rotate(${k*a}deg)"><b>${whLbl(WH[i])}</b></span>`).join('');whInfo()}
function whInfo(){const f=whFree(),e=evS();$('whGo').disabled=whBusy||(!f&&(!evOn()||e.sf<40));$('whGo').textContent=whBusy?'Kręci się…':f?`Zakręć za darmo (${f})`:evOn()?'Zakręć za 40 ❄️':'Brak spinów';const l=WHC-(Date.now()-e.ft);$('whN').textContent=e.fs>=WHM?`Pełny zapas: ${WHM} spiny. Wykorzystaj, żeby naliczały się kolejne.`:`Następny darmowy spin za ${Math.floor(l/36e5)} h ${Math.floor(l%36e5/6e4)} min · zapas maks. ${WHM}`}
$('whGo').addEventListener('click',()=>{if(whBusy||!D)return;const e=evS();if(whFree()>0){if(e.fs>=WHM)e.ft=Date.now();e.fs--}else{if(!evOn()||e.sf<40)return;e.sf-=40}
  let x=Math.random()*WH.reduce((a,w)=>a+w[2],0),i=0;for(;i<WH.length-1;i++){x-=WH[i][2];if(x<0)break}
  const w=WH[i],txt=whLbl(w);let it=null;// nagroda zapisana od razu, animacja tylko ją pokazuje
  if(w[0]==='cash')addMoney(r2(evM()*w[1]));else if(w[0]==='sf'){if(evOn())e.sf+=w[1];else addMoney(r2(evM()*w[1]/12))}else if(w[0]==='boost')e.fxp=Math.max(Date.now(),e.fxp||0)+9e5;else if(w[0]==='spin')e.fs++;else if(w[0]!=='xp')it=evGift(w[0]);
  if(w[0]==='xp')addXp(Math.round(need(S.lvl)*w[1]/evXP()));S.st.whl=(S.st.whl|0)+1;save();
  whBusy=true;whInfo();evTop();const k=WHX.indexOf(i),a=360/WHX.length,to=360*6-k*a+(Math.random()-.5)*a*.7;whRot=Math.ceil(whRot/360)*360+to;$('whl').style.transform=`rotate(${whRot}deg)`;
  let t=0;const tk=()=>{if(!whBusy)return;sfx('tick');t++;if(t<34)setTimeout(tk,45+t*t*.32)};tk();
  setTimeout(()=>{whBusy=false;sfx(it?'gold':'win');burst($('whl'),w[3],26);toast(`🎡 ${txt}!`,2400);if(it)(it.r===4?showcase(it,0):showItem(it,'inv'));renderTop();if(pane==='ev')evRender();evDot()},4300)});
const ICONS=['','❄️','🎅','🎄','⛄','🦌','🔥','🐐','⚡','👾','🍀','🦈'];
/* --- skrzynka dnia i list gończy --- */
let dcC=null,dcI=-1;
function dayCase(){if(!D)return null;const t=evDay();if(dcC===t)return D.cases[dcI];const L=D.cases.map((c,i)=>({c,i})).filter(x=>kindOf(x.c)==='case'&&x.c.rare.length&&x.c.price<12).sort((a,b)=>a.c.name<b.c.name?-1:1);
  // bez skrzynek, na których z rabatem dałoby się zarabiać w kółko
  const ev=c=>[0,1,2,3,4].reduce((a,r)=>{const l=r===4?c.rare:c.items.filter(n=>D.skins[n].r===r);return a+(l.length?ODDS[r]/100*l.reduce((s,n)=>s+expPrice(n,false),0)/l.length:0)},0);
  const r=rng(hash('dc'+t));for(let k=0;k<60&&L.length;k++){const x=L.splice(Math.floor(r()*L.length),1)[0];if(ev(x.c)<=(x.c.price+keyOf(x.c))*.7*.85){dcC=t;dcI=x.i;return x.c}}dcC=t;dcI=-1;return null}
const isDay=c=>!!c&&D&&dayCase()===c;
const HW=['AK-47','AWP','M4A4','M4A1-S','Desert Eagle','USP-S','Glock-18','P250','MP9','MAC-10','UMP-45','P90','FAMAS','Galil AR','SSG 08','Five-SeveN','Tec-9','MP7','Nova','XM1014'];
const HT=[{t:'dowolny skin',f:()=>true,sf:20,m:4},{t:'Restricted lub lepszy',f:i=>RK(i.r)>=3,sf:50,m:10},{t:'Classified lub lepszy',f:i=>RK(i.r)>=4,sf:130,m:30}];
const huntL=()=>{const r=rng(hash('hunt'+evDay())),p=HW.slice();return HT.map(t=>({w:p.splice(Math.floor(r()*p.length),1)[0],...t}))};
function huntChk(it){if(!it||it.sv||!it.n)return;const e=evS(),t=evDay();if(e.hunt.d!==t)e.hunt={d:t};huntL().forEach((h,k)=>{if(e.hunt[k]||!it.n.startsWith(h.w+' | ')||!h.f(it))return;e.hunt[k]=1;const c=r2(evM()*h.m);addMoney(c);if(evOn())e.sf+=h.sf;setTimeout(()=>{sfx('gold');toast(`🎯 List gończy: ${h.w}! +${fm(c)}${evOn()?` · +${h.sf} ❄️`:''}`,3500);if(pane==='ev')evRender()},spinning?3200:300)})}
function dayRender(){const c=dayCase(),e=evS(),t=evDay();$('dayBox').innerHTML=c?`<img src="${esc(IMG(c.img))}" alt="" ${IMGERR}><div><b>${esc(c.name)}</b><small>−30% ceny · otwarta dla wszystkich, nawet bez odblokowania · 2× XP${evOn()?' i śnieżynki':''}</small><span><s>${fm(c.price+keyOf(c))}</s> <b>${fm((c.price+keyOf(c))*.7)}</b></span></div><button class="btn" id="dayGo">Otwieraj</button>`:'<p class="mute">Dziś bez skrzynki dnia.</p>';
  $('huntL').innerHTML=huntL().map((h,k)=>{const ok=e.hunt.d===t&&e.hunt[k];return `<div class="mi${ok?' claimed':''}"><i>${['🥉','🥈','🥇'][k]}</i><div><b>${h.w} – ${h.t}</b><span class="mute">wylosuj ze skrzynki · ${fm(evM()*h.m)}${evOn()?` + ${h.sf} ❄️`:''}</span></div>${ok?'<span class="mute">✓ złapany</span>':''}</div>`}).join('')}
$('dayBox').addEventListener('click',e=>{if(!e.target.closest('#dayGo')||spinning)return;const c=dayCase();if(!c)return;document.querySelector('#rail [data-p=cases]').click();ckind='case';document.querySelectorAll('#caseTabs button').forEach(x=>x.classList.toggle('on',x.dataset.k==='case'));openView(D.cases.indexOf(c))});
/* --- całość --- */
let evTab='boss';
function evBon(){const h=hhInfo(),e=evS(),o=evMates(),L=(t)=>{const m=Math.ceil((t-Date.now())/6e4);return m>=60?`${Math.floor(m/60)} h ${m%60} min`:m+' min'};const B=[[h.on,`Happy Hour: 2× kasa i XP`,h.on?`jeszcze ${L(Date.now()+h.left)}`:h.done?'jutro od 19 (weekend od 18)':`dziś ${h.a}:00–${h.b}:00`],[o.length>0,`Razem raźniej: +${Math.min(5,o.length)*10}%`,o.length?`online: ${o.map(p=>esc(p.nick)).join(', ')}`:'+10% kasy i XP za każdego znajomego online'],[evLag(),'Pościg: +50% XP','gdy masz poziom poniżej 40% lidera'],[e.fxp>Date.now(),'Eliksir: +100% XP',e.fxp>Date.now()?L(e.fxp):'z koła fortuny'],[e.rush>Date.now(),'Turbo: +200% kasy',e.rush>Date.now()?L(e.rush):'po prestiżu']];
  $('evBon').innerHTML=B.map(b=>`<span class="${b[0]?'on':''}"><b>${b[1]}</b><small>${b[2]}</small></span>`).join('')}
function evRender(){if(!D)return;evTop();evBon();document.querySelectorAll('#evTabs [data-et]').forEach(b=>b.classList.toggle('on',b.dataset.et===evTab));
  ['boss','whl','day'].forEach(k=>$('et-'+k).hidden=k!==evTab);({boss:bossRender,whl:whRender,day:dayRender})[evTab]()}
$('evTabs').addEventListener('click',e=>{const b=e.target.closest('[data-et]');if(!b)return;evTab=b.dataset.et;evRender()});
const evDot=()=>{const e=evS();const b=e.boss,t=b&&window.G&&b.id===evDay()?bossTot(b):0,ds={boss:!!b&&BOSS.some((x,k)=>t>=x[1]&&!b.cl[k]&&b.d>=bossMin(k)),whl:whFree()>0,cal:false};$('evDot').classList.toggle('on',ds.boss||ds.whl||ds.cal);document.querySelectorAll('#evTabs [data-et]').forEach(x=>x.classList.toggle('has',!!ds[x.dataset.et]))};
let hhWas=null;setInterval(()=>{evTop();const h=hhInfo().on;if(hhWas===false&&h){toast('⚡ HAPPY HOUR! 2× kasa i XP – wołaj ekipę!',5000);sfx('gold')}hhWas=h;if(pane==='ev'&&!whBusy&&!spinning){evBon();if(evTab==='whl')whInfo();if(evTab==='boss')bossRender()}},1000);
setInterval(()=>{if(!D||G.away)return;bossRoll();evDot()},5000);
/* --- Miny --- */
const mn={on:false,bet:0,n:3,b:[],o:[]};
const mnX=(k,m=mn.n)=>{let x=.97;for(let i=0;i<k;i++)x*=(25-i)/(25-m-i);return k?x:1};
function mnRender(){const k=mn.o.length;$('mnG').innerHTML=Array.from({length:25},(_,i)=>{const op=mn.o.includes(i),bm=!mn.on&&mn.b.includes(i);return `<button data-mn="${i}" class="${op?'gem':bm?'bomb'+(mn.hit===i?' hit':''):''}" ${mn.on&&!op?'':'disabled'} aria-label="pole ${i+1}">${op?'💎':bm?'💣':''}</button>`}).join('');
  $('mnGo').textContent=mn.on?(k?`Wypłać ${fm(mn.bet*mnX(k))} (${mnX(k).toFixed(2)}×)`:'Odkryj pierwsze pole'):'Postaw';$('mnGo').disabled=mn.on&&!k;$('mnGo').classList.toggle('green',mn.on);$('mnNx').textContent=mn.on?(25-mn.n-k>0?`Następny 💎: ${mnX(k+1).toFixed(2)}× · szansa ${Math.round((25-mn.n-k)/(25-k)*100)}%`:''):`Pierwszy 💎: ${mnX(1,+$('mnN').value).toFixed(2)}× · trzy: ${mnX(3,+$('mnN').value).toFixed(2)}×`;$('mnN').disabled=$('mnBet').disabled=mn.on}
function mnEnd(w){mn.on=false;const box=$('mnG');if(w){const v=r2(mn.bet*mnX(mn.o.length)*(1+.006*sk('h3')));addMoney(v);S.st.casOut=r2(S.st.casOut+v);hist('💣',`Miny: wypłata ${mnX(mn.o.length).toFixed(2)}×`,v-mn.bet);if(v>mn.bet)mis('cwin');sfx('win');flashEl(box,true);burst(box,'#3ddc84');toast(`💎 +${fm(v)}`);if(mnX(mn.o.length)>=10&&v>=5)announce(`💣 Miny ${mnX(mn.o.length).toFixed(2)}× (+${fm(v)})`,3,v)}
  else{hist('💣','Miny: wybuch',-mn.bet);insure(mn.bet);sfx('boom');flashEl(box,false);if(mn.bet>=250)announce(`💣 Wszedł na minę: −${fm(mn.bet)}`,5,mn.bet)}renderTop();save();mnRender()}
$('mnGo').addEventListener('click',()=>{if(mn.on){if(mn.o.length)mnEnd(true);return}const bet=r2(+$('mnBet').value);if(!(bet>=.01)){toast('Podaj stawkę');return}if(!pay(bet)){toast('Za mało kasy');return}mn.bet=bet;mn.n=+$('mnN').value;mn.o=[];mn.hit=null;const p=Array.from({length:25},(_,i)=>i);mn.b=[];while(mn.b.length<mn.n)mn.b.push(p.splice(Math.floor(Math.random()*p.length),1)[0]);mn.on=true;S.st.bets++;betXp(bet);renderTop();save();mnRender()});
$('mnG').addEventListener('click',e=>{const b=e.target.closest('[data-mn]');if(!b||!mn.on)return;const i=+b.dataset.mn;if(mn.o.includes(i))return;if(mn.b.includes(i)){mn.hit=i;mnEnd(false);return}mn.o.push(i);sfx('drop');if(mn.o.length>=25-mn.n||mnX(mn.o.length)>=1000)mnEnd(true);else mnRender()});
$('mnN').addEventListener('change',mnRender);mnRender();
/* --- co nowego + paczka na start --- */
const pnOpen=()=>{$('m-pn').classList.add('on');$('pnBody').scrollTop=0};
let pnSeen=false;try{pnSeen=localStorage.getItem('casepersec-pn')===PNV}catch(e){}
$('pnBtn').addEventListener('click',pnOpen);
$('pnOk').addEventListener('click',()=>{$('m-pn').classList.remove('on');pnSeen=true;try{localStorage.setItem('casepersec-pn',PNV)}catch(e){}});
let rdyAt=0;
setInterval(()=>{if(!D||G.away||!S.nick||!G.login||!G.synced||gateOn){rdyAt=0;return}if(!rdyAt)rdyAt=Date.now();if(Date.now()-rdyAt<4000||spinning||document.querySelector('.modal.on'))return;
  if(!pnSeen){pnOpen();return}const e=evS(),n=Date.now();
  if(!e.bye){e.bye=1;const sf=e.sf|0,c=r2(sf*evM()/12);if(c>0)addMoney(c);e.sf=0;const it=evGift('kn');save();renderTop();sfx('gold');msg('🎁','Koniec eventu',`Nóż z Wigilii dostajesz od razu: ${fullName(it)} (${fm(it.v0)}).${sf?` ${nf(sf)} śnieżynek zamieniło się na ${fm(c)}.`:''}`);return}
  if(!e.wb){e.wb=1;e.vis=n;const c=r2(Math.max(100,Math.min(5000,worth()*.08+evM()*15)));addMoney(c);e.fs+=3;e.fxp=n+36e5;if(S.pres)e.rush=n+864e5;const it=evGift('cov');save();renderTop();sfx('gold');burst($('money'),'#f0b93a');msg('🎁','Paczka na powrót!',`${fm(c)}, 3 dodatkowe spiny kołem, 2× XP przez godzinę i ${fullName(it)} (${fm(it.v0)}).${S.pres?' Do tego Turbo: +200% kasy z kliku przez 24 h za twój prestiż.':''} Rywal i koło są na ekranie Graj.`);evDot();return}
  if(e.vis&&n-e.vis>1728e5){const dn=Math.min(7,Math.floor((n-e.vis)/864e5)),c=r2(evM()*6*dn);e.vis=n;addMoney(c);e.fs+=2;e.fxp=Math.max(n,e.fxp||0)+36e5;save();renderTop();msg('👋','Dobrze cię widzieć!',`Nie było cię ${dn}${dn===7?'+':''} dni. Na rozgrzewkę: ${fm(c)}, 2 spiny kołem i 2× XP przez godzinę.`);return}
  if(!e.vis||n-e.vis>6e5)e.vis=n},1500);


/* ===== nowy wygląd: ekran Graj, motyw, arkusze ===== */
$('navBack').addEventListener('click',()=>go(lastMain));document.body.classList.add('pane-click');
let goalC=null,goalT=0;
function nextGoal(){if(goalC&&Date.now()-goalT<2500)return goalC;goalT=Date.now();const L=D.cases.filter(c=>c.kind!=='custom'&&!S.cdone[c.name]&&unlocked(c)).map(c=>({c,p:collProg(c)})).sort((a,b)=>b.p.done-a.p.done||(b.p.have/b.p.total-a.p.have/a.p.total)||(kindOf(b.c)==='case')-(kindOf(a.c)==='case')||(a.c.price+keyOf(a.c))-(b.c.price+keyOf(b.c)));const g=L[0];if(!g)return goalC=null;
  const k=kindOf(g.c),nx=D.cases.filter(c=>kindOf(c)===k&&c.cn===cdK(k)+1)[0],r=myR();return goalC={...g,nx,rk:r<17&&RK_T[r+1]===cdN()+1?RANKS[r+1][0]:null}}
function renderGoal(){const g=nextGoal(),b=$('goal');b.hidden=!g;if(!g)return;const key=g.c.name+g.p.have+g.p.done+(g.nx?g.nx.name:'');if(b.dataset.k===key)return;b.dataset.k=key;
  b.innerHTML=`<img src="${esc(IMG(g.c.img))}" alt="" ${IMGERR}><div><small>${g.p.done?'Kolekcja gotowa':'Następny cel'}</small><b>${esc(g.c.name.replace(/ Case$/,''))}</b><div class="xpbar"><i style="width:${g.p.have/g.p.total*100}%"></i></div><span>${g.p.done?'Nagroda czeka w Misjach':`${g.p.have} z ${g.p.total}`}${g.rk?` · ranga ${g.rk}`:g.nx?` · odblokuje ${esc(g.nx.name)}`:''}</span></div><span class="btn${g.p.done?' green':''}">${g.p.done?'Odbierz':'<svg viewBox="0 0 24 24" aria-label="Otwórz"><path d="M9 5l7 7-7 7"/></svg>'}</span>`}
$('goal').addEventListener('click',()=>{const g=nextGoal();if(!g||spinning)return;if(g.p.done){go('mis');return}go('cases');ckind=kindOf(g.c);document.querySelectorAll('#caseTabs button').forEach(x=>x.classList.toggle('on',x.dataset.k===ckind));openView(D.cases.indexOf(g.c))});
const art=(id,k,h)=>{const e=$(id);if(e.dataset.k!==String(k)){e.dataset.k=k;e.innerHTML=h()}};
function renderHome(){if(!D||pane!=='click')return;renderGoal();hSquad();$('lobN').textContent=fName();const d=(S.mis&&S.mis.d)||[],rd=[...d,...((S.mis&&S.mis.w)||[])].filter(m=>m.done&&!m.cl).length,dn=d.filter(m=>m.done).length,nn=d.length||3;
  $('hMis').textContent=rd?`Odbierz ${rd}`:`${dn} z ${nn}`;$('hMisD').textContent=rd?'nagroda czeka':$('misReset').textContent||'nowe co 2 h';$('hMis').closest('.hc').classList.toggle('rdy',!!rd);{const pr=d.reduce((a,m)=>a+Math.min(1,m.prog/m.goal),0)/nn*100;art('aMis',Math.round(pr),()=>`<i class="aring" style="--p:${pr}"></i>`)}
  if(window.G){bossRoll();const b=evS().boss,t=bossTot(b),k=BOSS.findIndex(x=>t<x[1]),kk=k<0?4:k;$('hBoss').textContent=k<0?'Pokonany':BOSS[k][0];$('hBossD').textContent=k<0?'wróci o północy':`poz. ${k+1}/5 · ${Math.floor(t/BOSS[k][1]*100)}%`;art('aBoss',kk,()=>bossSvg(kk))}
  const f=whFree(),l=WHC-(Date.now()-evS().ft);$('hWh').textContent=f?`${f} ${f===1?'spin':f<5?'spiny':'spinów'}`:'Wkrótce';$('hWhD').textContent=f?'za darmo':`za ${Math.floor(l/36e5)} h ${Math.floor(l%36e5/6e4)} min`;$('hWh').closest('.hc').classList.toggle('rdy',!!f);
  const c=dayCase();$('hDay').textContent=c?c.name.replace(/ Case$/,''):'Brak';$('hDayD').textContent=c?`−30% · ${fm((c.price+keyOf(c))*.7)}`:'';art('aDay',c?c.name:'-',()=>c?`<img src="${esc(IMG(c.img))}" alt="" ${IMGERR}>`:'')}
$('p-click').addEventListener('scroll',e=>document.body.classList.toggle('scr',e.target.scrollTop>24),{passive:true});
/* podpowiedzi dla nowych graczy */
function tipTick(){const t=$('tip');let el=null,tx='';if(D&&S.nick&&!gateOn&&!document.querySelector('.modal.on')&&!spinning&&S.lvl<4&&!S.pres){
    if(S.clicks<12&&!S.opened){if(pane==='click'){el=$('coin');tx='Klikaj w monetę, żeby zarobić pierwszą kasę'}}
    else if(!S.opened&&S.money>=3){if(pane==='click'){el=$('goal');tx='Stać cię na pierwszą skrzynkę!'}else if(pane==='cases'&&cur!=null){el=$('openBtn');tx='Otwórz i zobacz, co wypadnie'}else if(pane==='cases'){el=$('cases').querySelector('[data-ci]');tx='Wybierz skrzynkę'}}
    else if(S.opened&&S.opened<4&&pane==='click'){el=$('goal');tx='Zbierz wszystkie skiny ze skrzynki, a odblokujesz następną'}}
  if(!el&&D&&S.nick&&!gateOn&&!spinning&&!document.querySelector('.modal.on')&&(S.opened||S.clicks>=12)&&!fBest()&&!fS().n.length){if(pane==='click'){el=document.querySelector('#rail [data-p=fab]');tx='Nowość: zbierz drużynę, która zarabia nawet, gdy śpisz'}else if(pane==='fab'){el=$('fbM').querySelector('.btn');tx='Zatrudnij pierwszego gracza'}}
  if(!el||el.hidden){t.classList.remove('on');return}const r=el.getBoundingClientRect();t.textContent=tx;t.classList.add('on');const sd=!!el.closest('#rail');t.classList.toggle('sd',sd);if(sd){t.classList.remove('dn');t.style.left=r.right+12+'px';t.style.top=r.top+r.height/2+'px';return}const up=el.id!=='coin'&&r.top>90;t.classList.toggle('dn',!up);t.style.left=Math.max(130,Math.min(innerWidth-130,r.left+r.width/2))+'px';t.style.top=(up?r.top-10:r.bottom+10)+'px'}
setInterval(tipTick,500);
/* drobne reakcje interfejsu */
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button,.rrow,.mi,.lrow');if(!b||b.disabled||b.id==='coin'||b.closest('#mnG'))return;if(b.closest('#rail'))sfx('nav');else sfx('tap');vib(4)},{passive:true});
function navFx(){document.body.classList.remove('nav');void document.body.offsetWidth;document.body.classList.add('nav');clearTimeout(navFx.t);navFx.t=setTimeout(()=>document.body.classList.remove('nav'),900)}
const tiltOf=(box,sel,k=16)=>box.addEventListener('pointermove',e=>{const i=box.querySelector(sel);if(!i||!fxOk())return;const r=box.getBoundingClientRect();i.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*k*2+'deg');i.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*k+'deg')},{passive:true});
tiltOf($('dImg'),'img',18);
$('fxBtn').classList.toggle('on',FXON);document.documentElement.classList.toggle('nofx',!FXON);$('fxBtn').addEventListener('click',()=>{FXON=!FXON;try{localStorage.setItem('casepersec-fx',FXON?'1':'0')}catch(e){}$('fxBtn').classList.toggle('on',FXON);document.documentElement.classList.toggle('nofx',!FXON)});
/* ekran startowy */
{const t0=Date.now(),sp=$('splash'),iv=setInterval(()=>{if((D&&Date.now()-t0>900)||Date.now()-t0>7000){clearInterval(iv);sp.classList.add('out');navFx();setTimeout(()=>sp.remove(),520)}},80)}
setInterval(()=>{renderHome();$('avL').textContent=(S.nick||'C').slice(0,1).toUpperCase();$('avDot').classList.toggle('on',$('profDot').classList.contains('on'))},1000);
const MCL={'m-sk':'skOk','m-cf':'cfOk','m-gab':'gabCancel','m-stk':'stkOk','m-msg':'msgOk','m-var':'varX','m-boost':'bX','m-multi':'mmKeep','m-cust':'cbX','m-bt':'btX','m-chal':'chNo','m-player':'plOk','m-pn':'pnOk'};
const mClose=m=>{if(m.id==='m-item'){const k=m.querySelector('[data-a=keep]');if(k)k.click()}else if(m.id==='m-acct'){if(!gateOn)$('acCancel').click()}else if(MCL[m.id])$(MCL[m.id]).click()};
document.querySelectorAll('.modal').forEach(m=>{const bx=m.querySelector('.box');let y0=null,dy=0;m.addEventListener('click',e=>{if(e.target===m)mClose(m)});
  bx.addEventListener('touchstart',e=>{y0=bx.scrollTop<=0&&getComputedStyle(m).alignItems==='flex-end'&&!e.target.closest('input,select,.grid,.gauge')?e.touches[0].clientY:null;dy=0},{passive:true});
  bx.addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy<0){y0=null;dy=0;bx.style.transform='';return}bx.style.transition='none';bx.style.transform=`translateY(${dy}px)`},{passive:true});
  bx.addEventListener('touchend',()=>{if(y0==null)return;bx.style.transition='transform .25s';bx.style.transform='';if(dy>110)mClose(m);y0=null})});
function icoRender(){$('icoG').innerHTML=ICONS.map((x,i)=>`<button data-ico="${i}" class="${(evS().on|0)===i?'on':''}">${x||'Brak'}</button>`).join('')}
$('icoG').addEventListener('click',e=>{const b=e.target.closest('[data-ico]');if(!b)return;evS().on=+b.dataset.ico;save();icoRender();renderProf();try{G.net&&G.net.push()}catch(x){}});icoRender();

/* ===== DRUŻYNA, AUTOMAT, ZŁOTA PACZKA =====
   Drużyna ma osobną walutę (fragi), żeby liczby mogły rosnąć bez końca, a prawdziwe ceny skrzynek dalej miały sens.
   Do kasy trafiają tylko nagrody zależne od poziomu drużyny (logarytm z fragów).
   Każdy gracz nosi najdroższy skin swojej broni z ekwipunku lub gabloty i dostaje za niego premię. */
const FM=[['Kumpel',10,.2,'#9FB3CE','Glock-18'],['Random',150,2,'#5EB0FF','P250'],['Support',2.5e3,20,'#54E594','MP9'],['Lurker',5e4,220,'#8F9BFF','USP-S'],['Entry fragger',1.2e6,3e3,'#FF8A54','AK-47'],
 ['AWPer',3.5e7,4.5e4,'#4FD8D0','AWP'],['IGL',1.2e9,8e5,'#FFD04F','M4A'],['Trener',5e10,1.6e7,'#FF7AB0','Desert Eagle'],['Akademia',2.5e12,3.5e8,'#BB8CFF','rękawice'],['Skład marzeń',1.5e14,9e9,'#FF6B5E','nóż']];
const isGlv=n=>/^★ .*(Gloves|Wraps)/.test(n),fFits=(i,n)=>{const w=FM[i][4];return w==='rękawice'?isGlv(n):w==='nóż'?n.startsWith('★')&&!isGlv(n):w==='M4A'?/^M4A(4|1-S) \|/.test(n):n.startsWith(w+' |')};
const FSX=['Glock-18 | Candy Apple','P250 | Sand Dune','MP9 | Hypnotic','USP-S | Dark Water','AK-47 | Redline','AWP | BOOM','M4A4 | Zirka','Desert Eagle | Hypnotic'];let fSkC=null,fSkT=0,fDef=null;
function fSkins(){if(fSkC&&Date.now()-fSkT<2500)return fSkC;fSkT=Date.now();const all=[...S.inv,...(S.gabI||[])],b=FM.map(()=>null);if(D)for(const it of all)for(let i=0;i<10;i++)if(fFits(i,it.n)){const v=priceOf(it);if(!b[i]||v>b[i].v)b[i]={it,v};break}
  return fSkC=b.map(x=>x&&{it:x.it,v:x.v,b:Math.min(1,.1*Math.log2(1+x.v))})}
const fSkB=i=>{const x=fSkins()[i];return x?x.b:0};
function fImg(i){if(!fDef)fDef=FM.map((m,k)=>{const L=Object.keys(D.skins);return FSX[k]&&D.skins[FSX[k]]?FSX[k]:L.find(n=>fFits(k,n))});const x=fSkins()[i];return imgOf(x?x.it.n:fDef[i])}
const FMS=[10,25,50,100],fNext=n=>FMS.find(q=>q>n)||(Math.floor(n/50)+1)*50,fMul=n=>2**(FMS.filter(q=>n>=q).length+(n>=150?Math.floor(n/50)-2:0));
const FST={k:['Rush B','klik monety +50% $ i 3× więcej fragów z kliku'],f:['Kontrola mida','cała drużyna +60% fragów'],c:['Eko na skrzynki','automat 2× szybszy, złote paczki o 30% częściej']};
const FR=[['aut','Automat','otwiera skrzynki za ciebie',7,l=>5e3*40**l,l=>l?`co ${AUTS[l]} s`:'wyłączony',l=>l?`co ${AUTS[l+1]} s`:`odblokuj: co ${AUTS[1]} s`],
 ['clk','Trening celu','więcej $ za klik',10,l=>1e3*30**l,l=>`+${l*10}%`,l=>`+${(l+1)*10}%`],
 ['off','Nocne granie','drużyna gra dłużej, gdy cię nie ma',4,l=>1e4*100**l,l=>`${OFFH[l]} h`,l=>`${OFFH[l+1]} h`],
 ['pkg','Zrzut zaopatrzenia','częstsze złote paczki',5,l=>2e4*60**l,l=>`co ok. ${nf1(5.5*.88**l)} min`,l=>`co ok. ${nf1(5.5*.88**(l+1))} min`],
 ['zam','Menedżer','lepsze nagrody za mecze',5,l=>3e4*50**l,l=>`+${l*20}%`,l=>`+${(l+1)*20}%`]];
const nf1=x=>x.toFixed(1).replace('.',',');const AUTS=[0,12,10,8,6,5,4,3],OFFH=[6,8,10,12,16];
const SFX=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
const big=n=>{n=+n||0;if(n<100)n=Math.round(n*10)/10;if(n<1e3)return n<100&&n%1?n.toFixed(1).replace('.',','):String(Math.floor(n));const e=Math.min(SFX.length-1,Math.floor(Math.log10(n)/3+1e-9)),v=n/1e3**e;return (v>=100?v.toFixed(0):v>=10?v.toFixed(1):v.toFixed(2)).replace('.',',')+' '+SFX[e]};
function fS(){const f=S.f||(S.f={p:60,t:0,tm:0,n:[],pt:0,rb:0,st:'',r:{},o:[],a:{on:0,cs:'',res:100,thr:1,n:0,net:0},pk:0});if(!f.a)f.a={on:0,cs:'',res:100,thr:1,n:0,net:0};f.n=f.n||[];f.r=f.r||{};f.o=f.o||[];return f}
const fr=k=>fS().r[k]|0;let fRush=0,fFrz=0;
const fProd=i=>{const n=fS().n[i]|0;return n?FM[i][2]*n*fMul(n)*(1+fSkB(i)):0};
const fAll=()=>(1+.05*fS().pt)*(fS().st==='f'?1.6:1)*(1+.01*cdN());
const fSec=(raw)=>FM.reduce((a,m,i)=>a+fProd(i),0)*fAll()*(!raw&&fRush>Date.now()?10:1);
const fLvlOf=t=>Math.floor(5*Math.log10(t/10+1)),fBest=()=>Math.max(fS().tm,fS().t),fLvl=()=>fLvlOf(fBest()),fNeed=l=>10*(10**(l/5)-1);
const fDiv=(l=fLvl())=>r2(.012*l**1.5);           // $/s na zawsze, nie spada po nowym modelu
const fClk=()=>(fFrz>Date.now()?7:1)*(1+.1*(S.f?fr('clk'):0))*(S.f&&S.f.st==='k'?1.5:1);
const fGain=()=>{const t=fS().t;return t>=1e9?Math.floor(10*(t/1e9)**.25):0};
const fCost=(i,k=1)=>FM[i][1]*1.15**(fS().n[i]|0)*(1.15**k-1)/.15;
let fBuy='1';const fMaxK=i=>Math.max(0,Math.floor(Math.log(fS().p*.15/(FM[i][1]*1.15**(fS().n[i]|0))+1)/Math.log(1.15)+1e-9));
const fK=i=>{const n=fS().n[i]|0;return fBuy==='p'?fNext(n)-n:fBuy==='m'?Math.max(1,fMaxK(i)):+fBuy};
const fSee=i=>!i||(fS().n[i-1]|0)>0||(fS().n[i]|0)>0||fS().rb>0&&i<3;
function fEarn(v){const f=fS(),l0=fLvl();f.p+=v;f.t+=v;if(f.t>f.tm)f.tm=f.t;const l1=fLvl();if(l1>l0&&l1%5===0&&!fEarn.q){toast(`🎖️ Drużyna poziom ${l1}! Nagrody ${fm(fDiv(l1))}/s`,2600);sfx('win')}}
function fClickPart(e){const v=Math.max(1,fSec()*.2)*(fS().st==='k'?3:1);fEarn(v)}

/* --- maszyny --- */
const fIc=(i,lk)=>{const x=fSkins()[i];return `<div class="fsi${lk?' lk':''}" style="--rc:${lk?'#737990':FM[i][3]}">${teamPic(i)}</div>`};
const SKU='<svg class="sku" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c-5 0-8.500 3.500-8.500 8 0 3 1.500 5 3.500 6.200V20a1.500 1.500 0 0 0 1.500 1.500h7A1.500 1.500 0 0 0 17 20v-3.300c2-1.200 3.500-3.200 3.500-6.200 0-4.500-3.500-8-8.500-8z"/><path d="M10 21v-2.500M14 21v-2.500" class="d"/><circle cx="8.700" cy="11" r="2.100" class="d"/><circle cx="15.300" cy="11" r="2.100" class="d"/></svg>';
let fabTab='m';
function fTop(){const f=fS(),l=fLvl(),a=fNeed(l),b=fNeed(l+1);$('fbP').textContent=big(f.p);$('fbS').textContent=`drużyna robi ${big(fSec())}/s`;$('fbS').classList.toggle('rush',fRush>Date.now());$('fbL').textContent=l;$('fbD').textContent=`${fm(fDiv(l))}/s`;$('fbN').textContent=`Na poziomie ${l+1}: ${fm(fDiv(l+1))}/s`;$('fbX').style.width=Math.max(0,Math.min(100,(fBest()-a)/(b-a)*100))+'%'}
function fMach(){const vis=FM.map((m,i)=>i).filter(fSee),lk=FM.findIndex((m,i)=>!fSee(i));const sk=fSkins(),key=vis.length+'|'+lk+'|'+sk.map(x=>x?x.it.id:'').join();const g=$('fbM');
  if(g.dataset.k!==key){g.dataset.k=key;g.innerHTML=vis.map(i=>`<div class="fmc" data-i="${i}">${fIc(i)}<div class="txt"><b>${FM[i][0]} <u></u></b><span class="mute"></span><span class="fsk${sk[i]?'':' no'}">${sk[i]?`Twój skin +${Math.round(sk[i].b*100)}%: ${esc(sk[i].it.n)}`:`Zdobądź skin: ${FM[i][4]==='M4A'?'M4':FM[i][4]}`}</span><div class="fpr"><div class="xpbar"><i></i></div><em class="fnx"></em></div></div><button class="btn" data-fb="${i}"><small></small><b></b></button></div>`).join('')+(lk>0?`<div class="fmc lk">${fIc(lk,1)}<div class="txt"><b>???</b><span class="mute">Najpierw zatrudnij: ${FM[lk-1][0]}</span></div></div>`:'')}
  const bst=fBst();g.querySelectorAll('[data-i]').forEach(e=>{const i=+e.dataset.i,n=fS().n[i]|0,k=fK(i),c=fCost(i,k),q=fNext(n),lo=FMS.filter(x=>x<=n).pop()||0,l2=n>=100?Math.floor(n/50)*50:lo;
    e.querySelector('u').textContent=n?'poz. '+n:'nowy';e.querySelector('.mute').textContent=n?`robi ${big(fProd(i)*fAll())} fragów/s`:`będzie robić ${big(FM[i][2]*(1+fSkB(i))*fAll())} fragów/s`;e.querySelector('.fnx').textContent=n?`poz. ${q}: fragi ×2`:'';e.classList.toggle('best',i===bst);e.querySelector('i').style.width=(n-l2)/(q-l2)*100+'%';
    const b=e.querySelector('.btn');b.disabled=fS().p<c;b.children[0].textContent=n?`Trenuj +${k}`:'Zatrudnij';b.children[1].innerHTML=SKU+big(c)})}
// polecany zakup: najwięcej fragów za wydany frag, z uwzględnieniem progu ×2
function fBst(){let r=-1,m=0;const f=fS();for(let i=0;i<10;i++){if(!fSee(i))continue;const n=f.n[i]|0,c=fCost(i);if(c>f.p*4+60)continue;const a=x=>FM[i][2]*x*fMul(x)*(1+fSkB(i)),q=fNext(n);let v=(a(n+1)-a(n))/c;if(q-n<=25)v=Math.max(v,(a(q)-a(n))/fCost(i,q-n));if(v>m){m=v;r=i}}return r}
function fbuy(i,el){const k=fK(i),c=fCost(i,k),f=fS();if(f.p<c)return;const m0=fMul(f.n[i]|0);f.p-=c;f.n[i]=(f.n[i]|0)+k;if(fMul(f.n[i])>m0){sfx('win');burst(el,FM[i][3],22);toast(`🎯 ${FM[i][0]} poz. ${f.n[i]}: fragi ×${fMul(f.n[i])/m0}!`,2000)}else sfx('tick');fRender();save()}

/* --- zamówienia --- */
const FO=[['Sparing',5,10,1],['Mecz ligowy',20,30,3],['Turniej',60,90,7]],FMAP=['Mirage','Inferno','Nuke','Ancient','Anubis','Dust II','Overpass','Train'];
function fOrd(){const f=fS(),n=Date.now();FO.forEach((o,i)=>{const x=f.o[i];if(!x||(x.at&&n>=x.at))f.o[i]={c:Math.max([60,400,2500][i],fSec(1)*60*o[1]),at:0,s:Math.floor(Math.random()*3),mp:Math.floor(Math.random()*8)}})}
const fORew=(i,x)=>{const z=1+.2*fr('zam');return {m:r2(evM()*FO[i][3]*z),x:x.s===0||i===2?Math.round((12+S.lvl*3)*FO[i][3]*z):0,sp:x.s===1&&i>0?1:0,pk:x.s===2&&i>0?1:0}};
function fOrdR(){fOrd();const f=fS(),n=Date.now();$('fbO').innerHTML=FO.map((o,i)=>{const x=f.o[i];if(x.at){const s=Math.ceil((x.at-n)/1000);return `<div class="fmc wait"><div class="txt"><b>${o[0]} <u>${x.sc?'wygrana '+x.sc:''}</u></b><span class="mute">Następny za ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}</span></div></div>`}
  const r=fORew(i,x),pc=Math.min(100,f.p/x.c*100);return `<div class="fmc"><div class="txt"><b>${o[0]} <u>${FMAP[x.mp|0]}</u></b><span class="mute">Wpisowe: ${big(x.c)} fragów</span><div class="xpbar"><i style="width:${pc}%"></i></div><div class="frew"><span>${fm(r.m)}</span>${r.x?`<span>${r.x} XP</span>`:''}${r.sp?'<span>spin kołem</span>':''}${r.pk?'<span>złota paczka</span>':''}</div></div><button class="btn green" data-fo="${i}" ${f.p<x.c?'disabled':''}>Graj mecz</button></div>`}).join('')}
function fSend(i,el){const f=fS(),x=f.o[i];if(!x||x.at||f.p<x.c)return;const r=fORew(i,x);f.p-=x.c;addMoney(r.m);if(r.x)addXp(r.x);if(r.sp)evS().fs++;x.at=Date.now()+FO[i][2]*6e4;x.sc='13:'+(2+Math.floor(Math.random()*10));f.od=(f.od|0)+1;hist('🏆',`${FO[i][0]}: wygrana ${x.sc} na ${FMAP[x.mp|0]}`,r.m);mtShow(i,x,r);save();renderTop();fRender()}

/* --- rozwój: badania i nowy model --- */
function fResR(){const f=fS();$('fbR').innerHTML=FR.map(([k,n,d,mx,c,now,nx])=>{const l=fr(k),max=l>=mx;return `<div class="fmc"><div class="txt"><b>${n} <u>${l}/${mx}</u></b><span class="mute">${d} · ${now(l)}${max?'':` → ${nx(l)}`}</span></div>${max?'<em class="fmax">MAX</em>':`<button class="btn" data-fr="${k}" ${f.p<c(l)?'disabled':''}><b>${SKU}${big(c(l))}</b></button>`}</div>`}).join('');if(document.activeElement!==$('fbNm'))$('fbNm').value=fName();
  const g=fGain();$('fbPt').innerHTML=`<b>${nf(f.pt)}</b> trofeów · fragi +${nf(f.pt*5)}%`;$('fbNd').textContent=g?`Nowy sezon daje teraz +${nf(g)} trofeów. Trening graczy i fragi zaczynasz od zera, ale zostają sztab, poziom drużyny i nagrody.`:`Zdobądź ${big(1e9)} fragów w jednym sezonie, żeby wygrać pierwsze trofea (masz ${big(f.t)}).`;$('fbNb').style.width=Math.min(100,Math.log10(f.t+1)/9*100)+'%';$('fbNg').disabled=!g;
  $('fbNg').textContent=g?`Nowy sezon: +${nf(g)} trofeów`:'Jeszcze nie teraz';$('fbSt').innerHTML=Object.entries(FST).map(([k,v])=>`<button class="fst${f.st===k?' on':''}" data-fst="${k}"><b>${v[0]}</b><small>${v[1]}</small></button>`).join('');$('fbSn').textContent=f.st?'Taktykę zmienisz w następnym sezonie.':'Pierwszy wybór jest darmowy. Potem zmienisz taktykę przy nowym sezonie.'}
let fStP='',fNarm=0;
function fNew(){const f=fS(),g=fGain();if(!g)return;f.pt+=g;f.rb=(f.rb|0)+1;f.tm=Math.max(f.tm,f.t);f.t=0;f.p=10;f.n=[];f.o=[];f.sc=1;if(fStP){f.st=fStP;fStP='';f.sc=0}sfx('gold');FX.confetti(130);msg('👑',`Sezon ${f.rb+1} startuje!`,`+${nf(g)} trofeów, razem fragi +${nf(f.pt*5)}%. Możesz teraz zmienić taktykę w Sztabie.`);if(f.rb%5===0)announce(`🏆 Drużyna gra sezon ${f.rb+1}`,3,0);fabTab='m';save();fRender()}

/* --- automat --- */
let AUT=0,autT=0;const autLog=[];
const autInt=()=>AUTS[fr('aut')]*(fS().st==='c'?.5:1);
const autCost=c=>r2((c.price+keyOf(c))*(isDay(c)?.7:1));
function autPick(){const a=fS().a;if(a.cs){const c=D.cases.find(x=>x.name===a.cs);if(c&&unlocked(c)&&kindOf(c)!=='custom')return c}
  const lim=Math.max(5,S.money*.02);const L=D.cases.filter(c=>c.kind!=='custom'&&!S.cdone[c.name]&&unlocked(c)&&autCost(c)<=lim).map(c=>({c,p:collProg(c)})).filter(x=>!x.p.done).sort((x,y)=>y.p.have/y.p.total-x.p.have/x.p.total||autCost(x.c)-autCost(y.c));return L[0]?L[0].c:null}
// jedno otwarcie bez animacji; sum = zbiorcze podsumowanie (praca pod nieobecność)
function autOpen(cs,sum){const f=fS(),a=f.a,one=autCost(cs);if(S.money-one<a.res)return null;addMoney(-one);S.st.spent=r2(S.st.spent+one);S.opened++;{const k={case:'oCase',sticker:'oSt',souvenir:'oSv',collection:'oCol'}[kindOf(cs)];if(k)S.st[k]++}a.n++;
  let w;AUT=1;try{w=roll(cs);rollVar(w)}finally{AUT=0}const v=priceOf(w),nw=!S.got[w.n],keep=w.r===4||v>=a.thr;let back=0;
  if(w.src)w.src.k='aut';if(keep)w=addInv(w);else{if(nw){S.got[w.n]=1;checkColl(w.n)}back=sellVal(w);addMoney(back);S.st.sold=r2(S.st.sold+back)}
  trackDrop(w,cs);if(!sum)dropAch(w);S.cst=S.cst||{};const c0=S.cst[cs.name]||{o:0,n:0};c0.o++;c0.n=r2(c0.n+v-one);S.cst[cs.name]=c0;a.net=r2(a.net+(keep?v:back)-one);
  const xp=Math.min(60,6+one*2)*.25;if(sum)sum.xp+=xp;else addXp(xp);
  if(v/Math.max(.01,one)>=20&&v>=5){announce(fullName(w)+` ×${Math.round(v/one)}`,w.r,v)}if(keep&&(w.r===4||RK(w.r)>=5))hist('🤖',`Automat: ${cs.name} → ${fullName(w)}`,r2(v-one));
  const o={w,v,nw,keep,cs:cs.name};if(sum){sum.n++;sum.cost=r2(sum.cost+one);sum.back=r2(sum.back+(keep?v:back));if(nw)sum.nw++;if(!sum.best||v>sum.best.v)sum.best={v,w}}else{autLog.unshift(o);autLog.length=Math.min(autLog.length,10)}return o}
setInterval(()=>{if(!D||G.away||!S.f||!S.f.a.on||!fr('aut')||document.visibilityState!=='visible')return;autT+=.5;if(autT<autInt())return;autT=0;const cs=autPick(),o=cs&&autOpen(cs);a_st=!cs?'Brak skrzynki do kompletowania w twoim budżecie':!o?`Pauza: na koncie ma zostać ${fm(S.f.a.res)}`:'';if(o){if(o.w.r===4||RK(o.w.r)>=5){toast(`🤖 Automat: ${fullName(o.w)} (${fm(o.v)})!`,3200);dropSfx(o.w.r)}renderTop()}if(pane==='fab'&&fabTab==='a')fAutR(1)},500);
let a_st='';
function fAutR(anim){const f=fS(),a=f.a,l=fr('aut');$('fbAu').hidden=!!l;$('fbAo').hidden=!l;if(!l){$('fbAc').innerHTML=`${SKU}<b>${big(FR[0][4](0))} fragów</b>`;$('fbAc').disabled=f.p<FR[0][4](0);return}
  $('fbAt').classList.toggle('on',!!a.on);const cs=autPick();$('fbAn').textContent=a.on?(a_st||`Otwiera co ${String(autInt()).replace('.',',')} s: ${cs?cs.name:'—'}`):'Wyłączony';
  $('fbAi').innerHTML=cs?`<img src="${esc(IMG(cs.img))}" alt="" ${IMGERR}>`:'';$('fbAi').classList.toggle('run',!!a.on&&!a_st);
  $('fbAs').innerHTML=`<span>otwarte<b>${nf(a.n)}</b></span><span>bilans<b style="color:var(${a.net<0?'--red':'--green'})">${a.net<0?'−':'+'}${fm(Math.abs(a.net))}</b></span>${cs?`<span>kolekcja<b>${collProg(cs).have}/${collProg(cs).total}</b></span>`:''}`;
  const s=$('fbAcs');if(!s.dataset.k||s.dataset.k!==cdN()+a.cs){s.dataset.k=cdN()+a.cs;s.innerHTML='<option value="">Automatycznie: najbliższa kolekcja</option>'+D.cases.filter(c=>c.kind!=='custom'&&unlocked(c)).sort((x,y)=>(S.cdone[x.name]?1:0)-(S.cdone[y.name]?1:0)||autCost(x)-autCost(y)).map(c=>`<option value="${esc(c.name)}">${S.cdone[c.name]?'✓ ':''}${esc(c.name)} · ${fm(autCost(c))}</option>`).join('');s.value=a.cs}
  $('fbAr').value=a.res;$('fbAh').value=a.thr;$('fbAl').innerHTML=autLog.length?autLog.map((o,i)=>tile(o.w,'',true,(i===0&&anim?'aIn':'')+(o.nw?' nwk':''))).join(''):'<p class="mute">Tu pojawią się ostatnie dropy automatu.</p>'}

/* --- złota paczka: losowa nagroda za obecność --- */
let pkEl=null,pkAt=Date.now()+9e4;const pkGap=()=>(3.5+Math.random()*4)*6e4*.88**fr('pkg')*(fS().st==='c'?.7:1);
function pkSpawn(now){if(pkEl)return;const b=document.createElement('button');b.id='gpk';b.setAttribute('aria-label','Złota paczka');b.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 22l24-11 24 11v23L32 57 8 45z" fill="#E89B12"/><path d="M8 22l24 11v24L8 45z" fill="#FFC53D"/><path d="M8 22l24-11 24 11-24 11z" fill="#FFE59A"/><path d="M19 16.800l24 11.200v9l-6-3v-3L13 19.600z" fill="#FF6A3A"/></svg>';
  const w=innerWidth,h=innerHeight;b.style.left=(w*.2+Math.random()*w*.55)+'px';b.style.top=(h*.24+Math.random()*h*.45)+'px';b.style.setProperty('--dx',(Math.random()<.5?-1:1)*w*.14+'px');document.body.appendChild(b);pkEl=b;sfx('open');
  const off=()=>{if(pkEl===b){pkEl=null;pkAt=Date.now()+pkGap()}b.remove()};b._t=setTimeout(off,now?25000:16000);
  b.addEventListener('click',e=>{if(!e.isTrusted)return;clearTimeout(b._t);const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;FX.spark(x,y,'#FFC95C',50,480);FX.coins(x,y,18,'#FFD36E','#E8920C');sfx('gold');vib([20,30,40]);off();pkRew()})}
function pkRew(){const f=fS(),q=Math.random(),n=Date.now();f.pk++;if(q<.34){fFrz=n+25e3;toast('⚡ SZAŁ: klik ×7 przez 25 sekund!',2600)}else if(q<.6&&fSec()>0){fRush=n+45e3;toast('🎯 ACE: drużyna ×10 przez 45 sekund!',2600)}else if(q<.8){const v=r2(evM()*3);addMoney(v);hist('🎁','Złota paczka',v);toast(`💰 Złota paczka: +${fm(v)}`,2600)}else if(q<.93&&fSec()>0){const v=fSec(1)*900;fEarn(v);toast(`🎯 Złota paczka: +${big(v)} fragów`,2600)}else{evS().fs++;toast('🎡 Złota paczka: darmowy spin kołem!',2600)}renderTop();save()}
setInterval(()=>{const n=Date.now(),c=fFrz>n?['Klik ×7',fFrz]:fRush>n?['Drużyna ×10',fRush]:null,b=$('buffT');b.hidden=!c;if(c)b.innerHTML=`${c[0]} <b>${Math.ceil((c[1]-n)/1000)} s</b>`;document.body.classList.toggle('frenzy',fFrz>n);
  if(pane==='click'&&!pkEl&&n>pkAt&&D&&S.nick&&!gateOn&&document.visibilityState==='visible'&&!document.querySelector('.modal.on')&&(!G.active||G.active()))pkSpawn()},500);

/* --- skład na scenie, nazwa drużyny --- */
const fName=()=>(fS().nm||('Drużyna '+(S.nick||'Ty'))).slice(0,18);
const fHas=()=>FM.map((m,i)=>i).filter(i=>(fS().n[i]|0)>0);
function sqHTML(L,flip){return L.map((i,k)=>`<div class="sqm" data-m="${i}" style="--k:${k}"><div${flip&&flip(k)?' class="fl"':''}>${teamPic(i,'20 6 160 198')}</div></div>`).join('')}
function fSquad(){const L=fHas(),b=$('fbSq'),k=L.join()+'|'+fSkins().map(x=>x?x.it.id:'').join();if(b.dataset.k===k)return;b.dataset.k=k;b.innerHTML=L.length?sqHTML(L,()=>true):'<p>Zatrudnij pierwszego gracza, a stanie tutaj</p>'}
function hSquad(){const L=fHas().reverse().slice(0,4),b=$('sq'),k=L.join()+'|'+fSkins().map(x=>x?x.it.id:'').join();if(b.dataset.k===k)return;b.dataset.k=k;b.innerHTML=L.length?sqHTML(L,q=>q%2===0):`<button class="sqm lone" data-go="fab" style="--k:0"><div class="fl">${teamPic(0,'20 6 160 198')}</div><span>Zatrudnij mnie!</span></button>`}
function sqPop(box,v){if(!fxOk())return;const M=box.querySelectorAll('.sqm');if(!M.length)return;const m=M[Math.floor(Math.random()*M.length)],d=document.createElement('span');d.className='fpop';d.innerHTML=SKU+'+'+big(v);m.appendChild(d);setTimeout(()=>d.remove(),1300);sqFire(m)}
function sqFire(m){m.classList.remove('fire');void m.offsetWidth;m.classList.add('fire')}
setInterval(()=>{if(!D||!S.f||document.visibilityState!=='visible'||document.querySelector('.modal.on'))return;const v=fSec();if(v<=0)return;if(pane==='click')sqPop($('sq'),v*1.4);else if(pane==='fab')sqPop($('fbSq'),v*1.4)},1400);
$('fbNm').addEventListener('change',e=>{fS().nm=e.target.value.trim().replace(/[<>&"]/g,'').slice(0,18);save();toast('Nazwa drużyny zapisana');$('lobN').textContent=fName()});

/* --- mecz na żywo: nagroda jest już zapisana, tu tylko widać, jak padł wynik --- */
let mtT=0,mtX=null;function mtShow(i,x,r){const mine=fHas().slice(-5).reverse(),a=[],w=+x.sc.split(':')[1];for(let k=0;k<13;k++)a.push(1);for(let k=0;k<w;k++)a.splice(Math.floor(Math.random()*a.length),0,0);if(!a[a.length-1]){a.splice(a.lastIndexOf(1),1);a.push(1)}
  $('mtBg').innerHTML=MAPBG('mt',i===2);$('mtMap').textContent=`${FO[i][0]} · ${FMAP[x.mp|0]}`;$('mtA').textContent=fName();$('mtB').textContent=['Mix z osiedla','Mirage Enjoyers','Bez Kałacha','Silver Dream','Full Eko','Rushownia'][Math.floor(Math.random()*6)];$('mtL').innerHTML=sqHTML(mine.length?mine:[0],()=>true);$('mtR').innerHTML=[0,1,2,3,4].slice(0,Math.max(3,mine.length)).map(k=>`<div class="sqm" style="--k:${k}"><div><svg viewBox="20 6 160 198" aria-hidden="true">${bossMan(k)}</svg></div></div>`).join('');
  $('mtK').innerHTML='';$('mtW').hidden=true;$('mtOk').textContent='Pomiń';$('m-match').classList.add('on');let A=0,B=0,k=0;const st=Math.max(170,4600/a.length);const sc=()=>{$('mtS').innerHTML=`<b class="${A>B?'lead':''}">${A}</b><i>:</i><b>${B}</b>`};sc();
  mtX=()=>{clearInterval(mtT);mtX=null;A=13;B=w;sc();$('mtK').innerHTML='';$('mtR').querySelectorAll('.sqm').forEach(m=>m.classList.add('ko'));$('mtW').hidden=false;const mv=mine[Math.floor(Math.random()*mine.length)]??0;$('mtW').innerHTML=`<h2>Wygrana!</h2><p>MVP meczu: <b>${FM[mv][0]}</b></p><div class="frew"><span>${fm(r.m)}</span>${r.x?`<span>${r.x} XP</span>`:''}${r.sp?'<span>spin kołem</span>':''}${r.pk?'<span>złota paczka na ekranie Graj</span>':''}</div>`;$('mtOk').textContent='Odbierz';sfx('gold');FX.confetti(i===2?130:60);if(r.pk){pkAt=Date.now()+1500}renderTop()};
  mtT=setInterval(()=>{const win=a[k++];if(k>a.length){mtX&&mtX();return}win?A++:B++;sc();const T=$(win?'mtR':'mtL').children,F=$(win?'mtL':'mtR').children,t=T[Math.floor(Math.random()*T.length)],f=F[Math.floor(Math.random()*F.length)];if(t){t.classList.remove('ko1');void t.offsetWidth;t.classList.add('ko1')}if(f)sqFire(f);sfx(Math.random()<.4?'hs':'shot');
    const d=document.createElement('div'),me=FM[mine[Math.floor(Math.random()*mine.length)]??0][0],op=BOSS[Math.floor(Math.random()*5)][0];d.innerHTML=win?`<b>${me}</b> ${Math.random()<.4?'<em>HEADSHOT</em>':'›'} ${op}`:`${op} › <b>${me}</b>`;$('mtK').prepend(d);while($('mtK').children.length>3)$('mtK').lastChild.remove()},st)}
$('mtOk').addEventListener('click',()=>{if(mtX){mtX();return}$('m-match').classList.remove('on')});

/* --- wyjaśnienie w trzech obrazkach --- */
const HOW={fab:['Jak działa drużyna?',[()=>[teamPic(4)+`<span class="hwb">${SKU}+25</span>`,'Gracze robią fragi','Sami, cały czas, także gdy gra jest zamknięta.'],()=>[teamPic(5)+`<span class="hwb g">Trenuj +1</span>`,'Wydajesz fragi na trening','Lepszy gracz robi więcej fragów. Twoje skiny dają mu premię.'],()=>['<div class="hwm">$</div><span class="hwb g">co sekundę</span>','Drużyna płaci ci $','Im więcej fragów łącznie, tym wyższy poziom i większa wypłata. Nigdy nie spada.']]],
 boss:['Na czym polega rywal dnia?',[()=>[`<svg viewBox="30 4 140 140">${bossMan(0)}<g stroke="#50FF7A" stroke-width="4" fill="none"><circle cx="100" cy="62" r="26"/><path d="M100 26v18M100 80v18M64 62h18M118 62h18"/></g></svg>`,'Dotykaj rywala, żeby strzelać','Głowa zabiera dwa razy więcej HP niż ciało.'],()=>['<div class="hwp"><i style="width:35%"></i><b>HP</b></div><span class="hwb">ty + ekipa</span>','Bijecie go wszyscy','HP jest wspólne dla całej ekipy z gry. Po pokonaniu wchodzi następny, razem pięciu.'],()=>[(it=>it?`<img src="${esc(imgOf(it))}" alt="">`:'')(D&&(FSX.find(n=>D.skins[n]&&n.startsWith('AWP'))||Object.keys(D.skins)[0]))+'<span class="hwb g">Odbierz</span>','Każdy dostaje nagrody','$, XP i skiny za każdego pokonanego. O północy przychodzą nowi.']]]};
function howShow(k){const h=HOW[k];$('hwT').textContent=h[0];$('hwG').innerHTML=h[1].map((f,i)=>{const [p,t,d]=f();return `<div><div class="hwi">${p}</div><b>${i+1}. ${t}</b><span>${d}</span></div>`}).join('');$('m-how').classList.add('on');try{localStorage.setItem('casepersec-how-'+k,'1')}catch(e){}}
const howOnce=k=>{let v=0;try{v=localStorage.getItem('casepersec-how-'+k)}catch(e){}if(!v&&D&&!gateOn&&!document.querySelector('.modal.on'))howShow(k)};
$('hwOk').addEventListener('click',()=>$('m-how').classList.remove('on'));document.querySelectorAll('[data-how]').forEach(b=>b.addEventListener('click',()=>howShow(b.dataset.how)));
setInterval(()=>{if(pane==='fab')howOnce('fab');else if(pane==='ev'&&evTab==='boss')howOnce('boss')},600);
$('lbg').innerHTML=MAPBG('lb',1);$('fbBg').innerHTML=MAPBG('fb',1);

/* --- render i pętla --- */
function fRender(){if(!D)return;fTop();fSquad();document.querySelectorAll('#fbTabs button').forEach(b=>b.classList.toggle('on',b.dataset.ft===fabTab));['m','o','a','r'].forEach(k=>$('ft-'+k).hidden=k!==fabTab);document.querySelectorAll('#fbBuy button').forEach(b=>b.classList.toggle('on',b.dataset.k===fBuy));({m:fMach,o:fOrdR,a:fAutR,r:fResR})[fabTab]();fDot()}
function fDot(){if(!S.f)return;fOrd();const f=fS(),o=FO.some((_,i)=>!f.o[i].at&&f.p>=f.o[i].c),r=FR.some(([k,,,mx,c])=>fr(k)<mx&&f.p>=c(fr(k))),g=fGain()>=Math.max(10,f.pt);$('fabDot').classList.toggle('on',o||r||g);const t=$('fbTabs').children;t[1].classList.toggle('has',o);t[3].classList.toggle('has',r||g)}
let fDn=0;$('p-fab').addEventListener('pointerdown',()=>{fDn=Date.now()},{passive:true});
let fTk=Date.now();setInterval(()=>{const n=Date.now(),dt=Math.min(3,(n-fTk)/1000);fTk=n;if(G.away||!S.f)return;const v=fSec();if(v)fEarn(v*dt);if(pane==='fab'&&D){fTop();if(fabTab==='m')fMach()}},250);
setInterval(()=>{if(!D||!S.f)return;if(pane==='fab'&&(fabTab==='o'||fabTab==='r')&&Date.now()-fDn>1200)(fabTab==='o'?fOrdR:fResR)();fDot();if(pane==='click'){$('hFab').textContent=fLvl()?`Poziom ${fLvl()}`:'Zbierz skład!';$('hFabD').textContent=fLvl()?`${big(fS().p)} fragów`:'gra 24/7'}},1000);
$('p-fab').addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;if(b=q('[data-ft]')){fabTab=b.dataset.ft;$('p-fab').scrollTop=0;fRender()}else if(b=q('#fbBuy [data-k]')){fBuy=b.dataset.k;fRender()}else if(b=q('[data-fb]'))fbuy(+b.dataset.fb,b);else if(b=q('[data-fo]'))fSend(+b.dataset.fo,b);
  else if(b=q('[data-fr],#fbAc')){const k=b.dataset.fr||'aut',d=FR.find(x=>x[0]===k),l=fr(k),c=d[4](l),f=fS();if(l>=d[3]||f.p<c)return;f.p-=c;f.r[k]=l+1;sfx('win');burst(b,'#FF9C5A',26);if(k==='aut'&&!l){f.a.on=1;toast('🤖 Automat działa! Ustaw, co ma otwierać',3000);fabTab='a'}save();fRender();renderTop()}
  else if(b=q('[data-fst]')){const f=fS(),k=b.dataset.fst;if(f.st===k)return;if(f.st&&!f.sc){toast('Taktykę zmienisz w następnym sezonie',2200);return}f.st=k;f.sc=0;sfx('win');burst(b,'#FF9C5A',22);save();fRender();renderTop()}
  else if(b=q('#fbNg')){if(Date.now()-fNarm>4000){fNarm=Date.now();toast('Dotknij jeszcze raz, żeby zacząć nowy sezon',2500);return}fNarm=0;fNew()}
  else if(b=q('#fbAt')){const a=fS().a;a.on=a.on?0:1;a_st='';save();fAutR()}});
$('fbAcs').addEventListener('change',e=>{fS().a.cs=e.target.value;a_st='';save();fAutR()});$('fbAr').addEventListener('change',e=>{fS().a.res=+e.target.value;a_st='';save();fAutR()});$('fbAh').addEventListener('change',e=>{fS().a.thr=+e.target.value;save()});

/* --- powrót do gry: podsumowanie --- */
function offline(from=S.last){if(!from||!D||G.away)return;fS();const away=(Date.now()-from)/1000,cap=(OFFH[fr('off')]+sk('i1'))*3600,dt=Math.min(away,cap);if(dt<60)return;fTk=Date.now();
  const k=.5+.04*sk('i1'),ac=r2(dt*r2(S.al*0.08*mult()*(1+.08*sk('k4'))*presM())*k),dv=r2(dt*fDiv()*k),gb=r2(gabPH()*dt/3600*.75),pt=fSec(1)*dt*k,l0=fLvl();
  addMoney(r2(ac+dv+gb));fEarn.q=1;if(pt)fEarn(pt);fEarn.q=0;const sum={n:0,cost:0,back:0,nw:0,xp:0,best:null};
  if(S.f.a.on&&fr('aut')){const N=Math.min(3000,Math.floor(dt*.25/autInt()));let cs=null;for(let i=0;i<N;i++){if(i%8===0)cs=autPick();if(!cs||!autOpen(cs,sum))break}if(sum.xp)addXp(sum.xp)}
  S.last=Date.now();save();renderTop();if(!ac&&!dv&&!gb&&!pt&&!sum.n)return;
  const h=Math.floor(dt/3600),m=Math.floor(dt%3600/60),row=(a,b,c)=>`<div><span>${a}</span><b${c?` style="color:var(${c})"`:''}>${b}</b></div>`;
  $('bkT').textContent=`Twój skład grał ${h?h+' h ':''}${m} min${away>cap+60?` (limit ${Math.round(cap/3600)} h)`:''}`;
  $('bkR').innerHTML=(ac?row('Auto-klikacz','+'+fm(ac),'--green'):'')+(dv?row('Nagrody drużyny','+'+fm(dv),'--green'):'')+(gb?row('Gablota','+'+fm(gb),'--green'):'')+(pt?row('Fragi','+'+big(pt),'--gold'):'')+(fLvl()>l0?row('Poziom drużyny',`${l0} → ${fLvl()}`,'--gold'):'')+(sum.n?row(`Automat otworzył`,nf(sum.n)+' szt.')+row('Bilans automatu',(sum.back-sum.cost<0?'−':'+')+fm(Math.abs(sum.back-sum.cost)),sum.back<sum.cost?'--red':'--green')+(sum.nw?row('Nowe w kolekcjach','+'+sum.nw,'--gold'):''):'');
  $('bkB').innerHTML=sum.best?tile(sum.best.w,'',true):'';$('bkB').hidden=!sum.best;$('m-back').classList.add('on');sfx('win')}
$('bkOk').addEventListener('click',()=>{$('m-back').classList.remove('on');const r=$('money').getBoundingClientRect();FX.coins(r.left+r.width/2,r.bottom,24,'#FFD36E','#E8920C')});

/* ===== start ===== */
let offSince=S.last;renderTop();renderLvl();renderFeed();renderRank();renderProf();save();
if(!S.nick)askNick();
}
