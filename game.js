import {initSDK,loadingDone,deviceType,load,save,gpStart,gpStop,requestAd} from './sdk.js';
import {Audio} from './audio.js';

const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d');
const clone=o=>JSON.parse(JSON.stringify(o));
const DEF={coins:0,up:[0,0,0,0],skins:[1,0,0,0],skin:0,best:0,muted:false,kills:0,runs:0,earned:0,claimed:[]};
const UP=[['Blaster Power','Hits harder',20],['Rapid Fire','Shoots faster',20],['Thrusters','Flies faster',15],['Coin Magnet','Pulls coins from afar',15]];
const SK=[['Cyan','#4de1ff','#0077b6',0],['Pink','#ff5fa8','#9d174d',150],['Gold','#ffd54a','#b45309',400],['Rainbow','','',900]];
const MS=[{id:'k1',t:'Pop 100 aliens',s:'kills',n:100,r:50},{id:'r1',t:'Play 5 runs',s:'runs',n:5,r:60},{id:'b1',t:'Score 1500 in one run',s:'best',n:1500,r:100},{id:'e1',t:'Earn 1000 coins',s:'earned',n:1000,r:150},{id:'k2',t:'Pop 1000 aliens',s:'kills',n:1000,r:400},{id:'b2',t:'Score 4000 in one run',s:'best',n:4000,r:300}];
const MAXL=8,RUN=60,ECOL=['#7dff6b','#ff9a3c','#b36bff'],ECORE=['#1b4332','#7c2d12','#3b0764'];
let D=clone(DEF),W=0,H=0,dpr=1,st='menu',adOn=false,busy=false,snap='',tm=0,shake=0,stopT=0,bgG=null,nebG=null,shopFrom='menu';
const R={t:0,score:0,rc:0,kills:0,hp:3,fire:0,spawn:0,inv:0,revived:false,doubled:false};
const pl={x:0,y:0,a:0,spd:0};
const mk=(n,f)=>Array.from({length:n},f);
const B=mk(70,()=>({a:0,x:0,y:0,vx:0,vy:0,l:0}));
const E=mk(75,()=>({a:0,x:0,y:0,r:0,hp:0,mhp:1,sp:0,k:0,fl:0,ph:Math.random()*6.28}));
const C=mk(100,()=>({a:0,x:0,y:0,v:1,l:0}));
const P=mk(180,()=>({a:0,x:0,y:0,vx:0,vy:0,l:0,ml:.5,s:3,c:'#fff'}));
const FT=mk(35,()=>({a:0,x:0,y:0,t:'',l:0,c:'#ffd54a'}));
const STARS=mk(85,()=>({x:Math.random(),y:Math.random(),s:Math.random()*2.2+.5,v:Math.random()*.8+.15,al:Math.random()*.6+.3}));
const get=a=>{for(let i=0;i<a.length;i++)if(!a[i].a)return a[i];return null;};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const cost=i=>Math.round(UP[i][2]*1.55**D.up[i]);
const sfx=n=>{if(st==='play')Audio.sfx(n);};
const mval=m=>m.s==='best'?D.best:D[m.s];

function resize(){
  dpr=Math.min(window.devicePixelRatio||1,1.5);
  W=innerWidth;H=innerHeight;
  cv.width=W*dpr;cv.height=H*dpr;
  g.setTransform(dpr,0,0,dpr,0,0);
  bgG=null;nebG=null;setHint();
}
function setHint(){$('hint').textContent=deviceType()==='mobile'?'Drag anywhere to steer. Your ship fires automatically.':'Move with WASD, arrow keys or mouse drag. Your ship fires automatically.';}
function show(id){['menu','shop','over','pauseP'].forEach(p=>$(p).classList.toggle('hide',p!==id));}
function hudOn(b){$('hud').classList.toggle('hide',!b);$('pause').classList.toggle('hide',!b);}
function setT(el,v){if(el._v!==v){el._v=v;el.textContent=v;}}

const K={},J={on:0,id:-1,ox:0,oy:0,x:0,y:0};
addEventListener('keydown',e=>{K[e.code]=1;Audio.init();if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();if(e.code==='KeyP'||e.code==='Escape')togglePause();});
addEventListener('keyup',e=>{K[e.code]=0;});
cv.addEventListener('pointerdown',e=>{Audio.init();Audio.resume();J.on=1;J.id=e.pointerId;J.ox=J.x=e.clientX;J.oy=J.y=e.clientY;try{cv.setPointerCapture(e.pointerId);}catch(x){}});
cv.addEventListener('pointermove',e=>{if(J.on&&e.pointerId===J.id){J.x=e.clientX;J.y=e.clientY;}});
const pup=e=>{if(e.pointerId===J.id)J.on=0;};
cv.addEventListener('pointerup',pup);cv.addEventListener('pointercancel',pup);

function burst(x,y,c,n,sz=3.5){
  for(let i=0;i<n;i++){
    const p=get(P);if(!p)return;
    const a=Math.random()*6.283,s=55+Math.random()*175,l=.35+Math.random()*.25;
    p.a=1;p.x=x;p.y=y;p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s;p.l=p.ml=l;p.s=sz;p.c=c;
  }
}
function popText(x,y,t,c='#ffd54a'){
  const f=get(FT);if(!f)return;
  f.a=1;f.x=x;f.y=y-8;f.t=t;f.l=.65;f.c=c;
}
function spawnE(live){
  const e=get(E);if(!e)return;
  const s=Math.random()*4|0,t=live?R.t:0,q=Math.random();
  e.x=s<2?Math.random()*W:(s===2?-24:W+24);
  e.y=s<2?(s?H+24:-24):Math.random()*H;
  e.k=t>25&&q<.16?2:t>12&&q<.42?1:0;
  e.r=[14,11,24][e.k];
  e.hp=e.mhp=[1+(t/30|0),1,5+(t/12|0)][e.k];
  e.sp=([74+t,145+t,54][e.k])*(live?1:.6);
  e.fl=0;e.a=1;
}
function kill(e){
  e.a=0;burst(e.x,e.y,ECOL[e.k],e.k===2?22:12,e.k===2?4.5:3.2);
  if(e.k===2)shake=Math.max(shake,8);
  sfx('pop');
  if(st==='play'){R.score+=[10,15,40][e.k];R.kills++;}
  const c=get(C);if(c){c.a=1;c.x=e.x;c.y=e.y;c.v=e.k===2?4:e.k?2:1;c.l=10;}
}
function movePlayer(dt){
  let mx=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),my=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);
  if(J.on){const dx=J.x-J.ox,dy=J.y-J.oy,l=Math.hypot(dx,dy);if(l>6){const m=Math.min(l/48,1);mx+=dx/l*m;my+=dy/l*m;}}
  const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l;}
  pl.spd=l;
  const sp=240+D.up[2]*22;
  pl.x=clamp(pl.x+mx*sp*dt,18,W-18);pl.y=clamp(pl.y+my*sp*dt,18,H-18);
  if(l>.2)pl.a=Math.atan2(my,mx);
}
function update(dt){
  if(st==='pause')return;
  tm+=dt;if(stopT>0){stopT-=dt;return;}
  const live=st==='play';shake=Math.max(0,shake-dt*42);
  if(live){R.t+=dt;R.inv-=dt;movePlayer(dt);if(R.t>=RUN){R.rc+=40;end(true);return;}}
  else{
    const nx=W/2+Math.cos(tm*.8)*W*.28,ny=H/2+Math.sin(tm*1.1)*H*.2;
    pl.a=Math.atan2(ny-pl.y,nx-pl.x);pl.x=nx;pl.y=ny;pl.spd=1;
  }
  if(pl.spd>.15&&Math.random()<.65){
    const p=get(P);
    if(p){p.a=1;p.x=pl.x-Math.cos(pl.a)*14+(Math.random()-.5)*4;p.y=pl.y-Math.sin(pl.a)*14+(Math.random()-.5)*4;p.vx=-Math.cos(pl.a)*90;p.vy=-Math.sin(pl.a)*90;p.l=p.ml=.22;p.s=3;p.c='#4de1ff';}
  }
  R.spawn-=dt;if(R.spawn<=0){R.spawn=live?Math.max(.2,.85-R.t*.011):1.0;spawnE(live);}
  R.fire-=dt;
  if(R.fire<=0){
    let n=null,bd=1e9;
    for(const e of E)if(e.a){const d=(e.x-pl.x)**2+(e.y-pl.y)**2;if(d<bd){bd=d;n=e;}}
    const b=n&&get(B);
    if(b&&bd<(Math.max(W,H)*.65)**2){
      const a=Math.atan2(n.y-pl.y,n.x-pl.x);
      b.a=1;b.x=pl.x+Math.cos(a)*14;b.y=pl.y+Math.sin(a)*14;b.vx=Math.cos(a)*600;b.vy=Math.sin(a)*600;b.l=1.1;
      pl.a=a;R.fire=.48*.88**D.up[1];sfx('shoot');
    }
  }
  const dmg=1+D.up[0]*.6;
  for(const b of B)if(b.a){
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;if(b.l<=0){b.a=0;continue;}
    for(const e of E)if(e.a&&(e.x-b.x)**2+(e.y-b.y)**2<(e.r+5)**2){
      b.a=0;e.hp-=dmg;e.fl=.08;burst(b.x,b.y,'#fff',3,2);
      if(e.hp<=0)kill(e);else sfx('hit');
      break;
    }
  }
  for(const e of E)if(e.a){
    const dx=pl.x-e.x,dy=pl.y-e.y,d=Math.hypot(dx,dy)||1;
    e.x+=dx/d*e.sp*dt;e.y+=dy/d*e.sp*dt;e.fl-=dt;
    if(live&&R.inv<=0&&d<e.r+13){
      e.a=0;burst(e.x,e.y,'#ff4d6d',16,4);R.hp--;R.inv=1.35;shake=15;stopT=.07;sfx('hurt');
      if(R.hp<=0){end(false);return;}
    }
  }
  const mr=95+D.up[3]*45;
  for(const c of C)if(c.a){
    c.l-=dt;if(c.l<=0){c.a=0;continue;}
    const dx=pl.x-c.x,dy=pl.y-c.y,d=Math.hypot(dx,dy)||1;
    if(d<mr){c.x+=dx/d*380*dt;c.y+=dy/d*380*dt;}
    if(d<24){c.a=0;if(live){R.rc+=c.v;popText(pl.x,pl.y,'+'+c.v);sfx('coin');}}
  }
  for(const p of P)if(p.a){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.l<=0)p.a=0;}
  for(const f of FT)if(f.a){f.y-=32*dt;f.l-=dt;if(f.l<=0)f.a=0;}
  if(live){setT($('hT'),'⏱ '+Math.ceil(RUN-R.t));setT($('hS'),'★ '+R.score);setT($('hC'),'🪙 '+R.rc);setT($('hH'),'❤'.repeat(Math.max(R.hp,0)));}
}

function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();}
function drawShip(x,y,a){
  const sk=SK[D.skin],hue=(tm*220)%360;
  const main=sk[1]||`hsl(${hue},92%,62%)`;
  const trim=sk[2]||`hsl(${(hue+60)%360},85%,38%)`;
  g.save();g.translate(x,y);g.rotate(a);
  // thruster flame
  const fl=10+Math.sin(tm*45)*4+(pl.spd>.1?5:0);
  g.fillStyle='#ff9a3c';g.beginPath();g.moveTo(-10,-5);g.lineTo(-10-fl,0);g.lineTo(-10,5);g.closePath();g.fill();
  g.fillStyle='#fff3b0';g.beginPath();g.moveTo(-10,-2.5);g.lineTo(-10-fl*.6,0);g.lineTo(-10,2.5);g.closePath();g.fill();
  // wing pods
  g.fillStyle=trim;
  g.beginPath();g.moveTo(4,-14);g.lineTo(-13,-16);g.lineTo(-9,-7);g.closePath();g.fill();
  g.beginPath();g.moveTo(4,14);g.lineTo(-13,16);g.lineTo(-9,7);g.closePath();g.fill();
  // main hull
  g.fillStyle=main;
  g.beginPath();g.moveTo(19,0);g.lineTo(-11,-12);g.lineTo(-7,0);g.lineTo(-11,12);g.closePath();g.fill();
  // highlight stripe & cockpit
  g.fillStyle='#ffffff66';g.beginPath();g.moveTo(17,0);g.lineTo(-5,-4);g.lineTo(-5,0);g.closePath();g.fill();
  g.fillStyle='#0a192f';g.beginPath();g.ellipse(2,0,6,3.2,0,0,6.283);g.fill();
  g.fillStyle='#a5f3fc';g.beginPath();g.ellipse(3,-0.8,3.2,1.4,0,0,6.283);g.fill();
  g.restore();
}
function drawAlien(e){
  const col=e.fl>0?'#ffffff':ECOL[e.k];
  const pulse=1+Math.sin(tm*7+e.ph)*.06;
  g.save();g.translate(e.x,e.y);
  // outer glow halo
  g.globalAlpha=.22;dot(0,0,e.r*1.32*pulse,col);g.globalAlpha=1;
  // spikes / antennae
  g.strokeStyle=col;g.lineWidth=e.k===2?3:2;
  const cnt=e.k===2?6:e.k===1?3:2;
  for(let i=0;i<cnt;i++){
    const ang=(i/cnt)*6.283+tm*(e.k===1?3:1.2);
    g.beginPath();g.moveTo(Math.cos(ang)*e.r*.7,Math.sin(ang)*e.r*.7);
    g.lineTo(Math.cos(ang)*e.r*1.22,Math.sin(ang)*e.r*1.22);g.stroke();
  }
  // body + inner core
  dot(0,0,e.r*pulse,col);
  dot(0,0,e.r*.62,e.fl>0?'#e2e8f0':ECORE[e.k]);
  // glowing eyes
  const ex=e.r*.3,ey=-e.r*.15,er=e.r*.18;
  dot(-ex,ey,er,'#fff');dot(ex,ey,er,'#fff');
  dot(-ex,ey,er*.5,'#090d16');dot(ex,ey,er*.5,'#090d16');
  // tank HP bar
  if(e.k===2&&e.hp<e.mhp){
    const bw=e.r*1.7;
    g.fillStyle='#000000aa';g.fillRect(-bw/2,-e.r-10,bw,4);
    g.fillStyle='#ff5fa8';g.fillRect(-bw/2,-e.r-10,bw*(e.hp/e.mhp),4);
  }
  g.restore();
}
function draw(){
  if(!bgG){
    bgG=g.createLinearGradient(0,0,0,H);bgG.addColorStop(0,'#17093e');bgG.addColorStop(.5,'#0b1138');bgG.addColorStop(1,'#030c22');
    nebG=g.createRadialGradient(W*.3,H*.35,10,W*.3,H*.35,Math.max(W,H)*.65);
    nebG.addColorStop(0,'rgba(127,107,255,.16)');nebG.addColorStop(.5,'rgba(255,95,168,.07)');nebG.addColorStop(1,'rgba(0,0,0,0)');
  }
  g.fillStyle=bgG;g.fillRect(0,0,W,H);
  g.fillStyle=nebG;g.fillRect(0,0,W,H);
  g.save();if(shake>0)g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  for(const s of STARS){g.globalAlpha=s.al;g.fillStyle='#fff';g.fillRect(s.x*W,(s.y*H+tm*s.v*28)%H,s.s,s.s);}
  g.globalAlpha=1;
  for(const c of C)if(c.a){
    g.globalAlpha=Math.min(1,c.l);
    const r=c.v>1?7.5:6;
    dot(c.x,c.y,r+2,'rgba(255,213,74,.25)');dot(c.x,c.y,r,'#ffd54a');dot(c.x-1.5,c.y-1.5,r*.45,'#fff9db');
  }
  g.globalAlpha=1;
  for(const e of E)if(e.a)drawAlien(e);
  for(const b of B)if(b.a){
    g.strokeStyle='rgba(77,225,255,.45)';g.lineWidth=5;g.lineCap='round';
    g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-b.vx*.025,b.y-b.vy*.025);g.stroke();
    dot(b.x,b.y,4,'#ffffff');
  }
  for(const p of P)if(p.a){g.globalAlpha=clamp(p.l/p.ml,0,1);g.fillStyle=p.c;g.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s);}
  g.globalAlpha=1;
  if(!(st==='play'&&R.inv>0&&((tm*20)|0)%2))drawShip(pl.x,pl.y,pl.a);
  g.font='bold 14px system-ui,sans-serif';g.textAlign='center';
  for(const f of FT)if(f.a){g.globalAlpha=clamp(f.l*1.6,0,1);g.fillStyle=f.c;g.fillText(f.t,f.x,f.y);}
  g.globalAlpha=1;
  g.restore();
  if(J.on&&st==='play'){
    const dx=J.x-J.ox,dy=J.y-J.oy,l=Math.min(Math.hypot(dx,dy),48),a=Math.atan2(dy,dx);
    g.strokeStyle='#ffffff55';g.lineWidth=3;g.beginPath();g.arc(J.ox,J.oy,48,0,6.283);g.stroke();
    dot(J.ox+Math.cos(a)*l,J.oy+Math.sin(a)*l,19,'#ffffff77');
  }
}

let last=0;
function loop(ts){
  requestAnimationFrame(loop);
  const dt=Math.min((ts-last)/1000,1/30);last=ts;
  if(!adOn&&dt>0)update(dt);
  draw();
}

function renderMenu(){
  $('best').textContent='Best '+D.best+'   🪙 '+D.coins;
  const ms=MS.filter(m=>!D.claimed.includes(m.id)).slice(0,3);
  $('missions').innerHTML='<b>Missions</b>'+(ms.length?ms.map(m=>`<div class="ms"><span>${m.t} (+${m.r} 🪙)</span><i style="--p:${Math.min(mval(m)/m.n*100,100)}%"></i></div>`).join(''):'<div class="ms">All missions complete!</div>');
}
function renderShop(){
  $('sCoins').textContent='🪙 '+D.coins;let h='';
  UP.forEach((u,i)=>{const l=D.up[i];h+=`<div class="item"><div><b>${u[0]}</b> Lv ${l}/${MAXL}<small>${u[1]}</small></div><button data-u="${i}" ${l>=MAXL||D.coins<cost(i)?'disabled':''}>${l>=MAXL?'MAX':'🪙 '+cost(i)}</button></div>`;});
  SK.forEach((s,i)=>{const own=D.skins[i];h+=`<div class="item"><div><b>${s[0]} Ship</b></div><button data-s="${i}" ${!own&&D.coins<s[3]?'disabled':''}>${D.skin===i?'Equipped':own?'Equip':'🪙 '+s[3]}</button></div>`;});
  $('shopList').innerHTML=h;
}
function openShop(from){shopFrom=from;gpStop();Audio.sfx('click');renderShop();show('shop');}
function goMenu(){st='menu';gpStop();Audio.music(0);hudOn(0);J.on=0;Audio.sfx('click');renderMenu();show('menu');}
$('openShop').onclick=()=>openShop('menu');
$('toShop').onclick=()=>openShop('over');
$('closeShop').onclick=()=>{Audio.sfx('click');renderMenu();show(shopFrom);};
$('overMenu').onclick=goMenu;
$('pauseMenu').onclick=goMenu;
$('shopList').onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.u!==undefined){const i=+b.dataset.u;if(D.up[i]<MAXL&&D.coins>=cost(i)){D.coins-=cost(i);D.up[i]++;Audio.sfx('coin');}}
  else{const i=+b.dataset.s;if(!D.skins[i]&&D.coins>=SK[i][3]){D.coins-=SK[i][3];D.skins[i]=1;}if(D.skins[i]){D.skin=i;Audio.sfx('coin');}}
  save(D);renderShop();
};

function startRun(){
  Audio.init();Audio.resume();
  Object.assign(R,{t:0,score:0,rc:0,kills:0,hp:3,fire:0,spawn:.3,inv:1,revived:false,doubled:false});
  for(const a of [B,E,C,FT])for(const o of a)o.a=0;
  pl.x=W/2;pl.y=H*.6;st='play';show();hudOn(1);Audio.music(1);Audio.sfx('click');gpStart();
}
function end(win){
  st='over';gpStop();Audio.music(0);hudOn(0);J.on=0;snap=JSON.stringify(D);
  D.runs++;D.kills+=R.kills;D.best=Math.max(D.best,R.score);D.coins+=R.rc;D.earned+=R.rc;
  let bonus=0;for(const m of MS)if(!D.claimed.includes(m.id)&&mval(m)>=m.n){D.claimed.push(m.id);D.coins+=m.r;bonus+=m.r;}
  save(D);Audio.sfx(win?'win':'over');
  $('oTitle').textContent=win?'You survived!':'Game over';
  $('oStats').innerHTML=`Score ${R.score}<br>Coins +${R.rc}${bonus?`<br>Mission bonus +${bonus}`:''}<br>Best ${D.best}`;
  $('revive').classList.toggle('hide',win||R.revived);$('dbl').classList.toggle('hide',R.rc<1);
  renderMenu();show('over');
}
function adGate(type,done){
  if(busy)return;busy=true;
  requestAd(type,()=>{adOn=true;Audio.setForced(true);},ok=>{busy=false;adOn=false;Audio.setForced(false);done(ok);});
}
function showMidgameAd(next){adGate('midgame',()=>next());}
function showRewardedAd(onReward){adGate('rewarded',ok=>{if(ok)onReward();});}
$('play').onclick=startRun;
$('again').onclick=()=>{Audio.init();if(D.runs>0&&D.runs%2===0)showMidgameAd(startRun);else startRun();};
$('revive').onclick=()=>showRewardedAd(()=>{
  D=JSON.parse(snap);R.revived=true;R.hp=2;R.inv=2.5;for(const e of E)e.a=0;
  st='play';show();hudOn(1);Audio.music(1);gpStart();
});
$('dbl').onclick=()=>showRewardedAd(()=>{
  D.coins+=R.rc;D.earned+=R.rc;R.doubled=true;save(D);
  $('dbl').classList.add('hide');$('revive').classList.add('hide');
  $('oStats').insertAdjacentHTML('beforeend','<br>Doubled! +'+R.rc);renderMenu();
});
function togglePause(){
  if(st==='play'){st='pause';gpStop();Audio.music(0);show('pauseP');}
  else if(st==='pause'){st='play';show();Audio.music(1);gpStart();}
}
$('pause').onclick=togglePause;$('resume').onclick=togglePause;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&st==='play')togglePause();});
addEventListener('blur',()=>{if(st==='play')togglePause();});
$('mute').onclick=()=>{D.muted=!D.muted;Audio.init();Audio.setMuted(D.muted);$('mute').textContent=D.muted?'🔇':'🔊';save(D);};

addEventListener('resize',resize);addEventListener('orientationchange',resize);
resize();requestAnimationFrame(loop);
(async()=>{
  await initSDK();
  const d=await load();if(d)D=Object.assign(clone(DEF),d);
  Audio.setMuted(D.muted);$('mute').textContent=D.muted?'🔇':'🔊';
  renderMenu();setHint();loadingDone();
})();
