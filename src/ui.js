/* ---------- voice: every line of text lives here so friends can add more ---------- */
const pick=a=>a[Math.floor(Math.random()*a.length)];
const V={
 intro:["I HAVE COME TO SMITE A TINY WHITE ORB. THE GRASS KNOWS. THE GRASS HAS ALWAYS KNOWN.","Golf. A game where grown men hit a pebble and then drive a small car to look for it. I was born for this.","Five holes a day. Same five for everyone. Fate is a golf course and I am its most confident visitor."],
 hole:["Par {par}. {yds} yards. A man, a ball, and a deep personal grudge against the number {par}.","{yds} yards to the flag. The flag has not done anything to me yet, but it has the energy.","Par {par}. The fairway stretches ahead like a green carpet rolled out by destiny.","Hole {n}. {yds} yards of beautiful, judgmental grass."],
 pure:["PURE. The club met the ball like two old friends at a funeral.","That sound. That sound is the sound of my ancestors applauding in a bunker somewhere.","Flush! I do not know how. I do not want to know how. Do not tell me how."],
 early:["Too early! I swung like a man late for a bus that was already in the past.","Early! The ball hooks away like it heard a rumor.","I rushed it. I have never rushed anything except every decision I have ever made."],
 late:["Late! The ball slices off like a guest leaving the party at the first sign of me.","I waited too long. The ball is gone to the right, and so, in a sense, am I.","Late swing. I blinked. I always blink. My eyelids are traitors."],
 fairway:["Fairway. I will tell my grandchildren about this fairway. I do not have grandchildren. I will find some.","Right in the short grass! The grass is short. My excitement is not.","Fairway! A perfect lie, which is also a nice way of saying a true thing."],
 rough:["Rough. The grass here has opinions and they are all about me.","In the rough, where the grass is tall and my confidence is not.","Rough lie. The ball is sitting down in there like it paid for a seat."],
 sand:["BUNKER. Sand. So much sand. I did not come here to build a castle. I might build a castle.","In the sand. The beach is for relaxing. This beach is for weeping.","Bunker! The ball buries itself like a pirate who has seen my scorecard."],
 tree:["TREE! The tree took my ball and gave it a new personality.","I hit a tree. The tree was standing there. Minding its own business. I respect it now.","BONK! Nature has entered the conversation, loudly."],
 water:["SPLASH. The water takes it. The water always takes it. The water has a hunger.","In the lake! A fish just got a brand new ball and a story to tell.","Water! One stroke penalty. I accept this the way a king accepts a damp sock."],
 green:["ON THE GREEN. The grass is so smooth I could weep. I will weep later, privately, in a bush.","Green! I stand on it like a lighthouse in spikes.","On the putting surface. The cup stares up at me. We both know what is about to happen."],
 kacper:["KACPER. The ball hits his mower, rattles around his hat, and trundles toward the pin. He did not mean to. He never means to.","Kacper has helped. Kacper did not know he was helping. Kacper is a weather event.","The ball bounces off Kacper's mower toward the flag. The greenskeeper's union will hear about this."],
 puttMiss:["Missed it. The hole simply moved. I saw it. Everyone saw it.","Short. Or long. Or the hole was emotionally unavailable.","The ball rolls past the cup like a stranger at a party."],
 puttLip:["It LIPS OUT. The cup spat it back like a bad oyster.","So close! The ball peeked in, thought better of it, and ghosted the cup."],
 gimme:["Tap-in. A gimme. The universe pats me on the head and slides me a cookie.","Close enough! The rules of golf, in their wisdom, allow me to cry later."],
 holed:["IT'S IN. THE BALL HAS FOUND ITS HOME. I HAVE FOUND MINE.","In the cup! The ball drops like a sleeping bat."],
 pickup:["Pick it up. Pick it up! The hole has beaten me, and the hole knows it, and the hole is smiling.","Maximum strokes. I lift the ball with the dignity of a man leaving a restaurant mid-meal."],
 score:{ace:["HOLE IN ONE. I AM A MYTH. I AM A LEGEND. I AM A PERSON WHO NEEDS TO SIT DOWN."],eagle:["EAGLE! Two under. The bird has landed and it is me."],birdie:["BIRDIE! Sweet, small, feathered victory."],par:["Par. Respectable. Honest. A sensible sandwich of a score."],bogey:["Bogey. One over. A dignified stumble in a nice hat."],double:["Double bogey or worse. I will not be speaking about this hole. I will be speaking about it for years."],pickup:["Picked up. The hole wins. The hole is a smug little rectangle."]},
 power:["RIP IT! I swing like the ball owes me money.","Ripping it. Fifteen percent more distance, a hundred percent more regret."]
};
const ARROWS=['↑','↗','→','↘','↓','↙','←','↖'];
const clamp2=clamp, $=id=>document.getElementById(id);
const cv=$('cv'), ctx=cv.getContext('2d'), W=cv.width, H=cv.height;
const today=new Date(), ymd=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');
const dayNo=Math.floor((Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())-Date.UTC(2026,11,16))/864e5)+1;
const LEVELS=['Easy','Normal','Hard'], COARSE=window.matchMedia&&window.matchMedia('(pointer:coarse)').matches;
const KEY='golf:v1';
function load(){ try{return JSON.parse(localStorage.getItem(KEY))||{days:{}};}catch(e){return {days:{}};} }
let level=+(load().level)||0; setDiff(level);
let D=makeDay(strHash('golf'+ymd)), hole, ball, bp, st='intro', power=false, aim={x:0,y:0}, latched=false, holdByPtr=false;
let swing=null, fl=null, particles=[], shake=0, banTimer=null, practice=false, lastRes=null, hAt=0;
const cam={cx:0,y0:-30,vh:300};
$('meta').textContent=today.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})+' · No. '+dayNo;

/* ---------- coordinates ---------- */
const sc=()=>H/cam.vh, sx=x=>(x-cam.cx)*sc()+W/2, sy=y=>H-(y-cam.y0)*sc();
const wx=px=>(px-W/2)/sc()+cam.cx, wy=py=>(H-py)/sc()+cam.y0;
function camTarget(){ const vh=clamp(Math.abs(hole.pin.y-ball.y)+60,120,330); return {cx:clamp((ball.x+hole.pin.x)/2,-45,45),y0:ball.y-.12*vh,vh}; }
const isPutt=()=>ball.lie==='green';
const capNow=()=>CLUBS[CLUBS.length-1][1]*capFor(ball.lie,power);
function clampAim(){ if(isPutt()) return; const dx=aim.x-ball.x, dy=aim.y-ball.y, d=Math.hypot(dx,dy), c=capNow(); if(d>c){ aim.x=ball.x+dx*c/d; aim.y=ball.y+dy*c/d; } }
function defaultAim(){ if(isPutt()){ aim={x:hole.pin.x,y:hole.pin.y}; return; } const dx=hole.pin.x-ball.x, dy=hole.pin.y-ball.y, d=Math.hypot(dx,dy), c=capNow()*.92, k=d>c?c/d:1; aim={x:ball.x+dx*k,y:ball.y+dy*k}; }

/* ---------- panels ---------- */
function say(big,sub,tone,ms){ clearTimeout(banTimer); const b=$('banner'); $('bigTxt').textContent=big||''; $('bigTxt').style.display=big?'':'none'; $('subTxt').textContent=sub||''; $('subTxt').style.display=sub?'':'none';
  b.className=''; void b.offsetWidth; b.className='on '+(tone||''); if(ms) banTimer=setTimeout(()=>{b.className='';},ms); }
function panels(){
  $('chipHole').textContent='Hole '+(hole.i+1)+' of 5 · Par '+hole.par+' · '+hole.L+' yd';
  $('chipShot').textContent='Stroke '+(ball.strokes+1)+' · '+ball.lie;
  $('chipWind').textContent='Wind '+hole.wind.spd+' mph '+ARROWS[Math.round(hole.wind.ang/(Math.PI/4))%8];
  const d=Math.hypot(aim.x-ball.x,aim.y-ball.y);
  $('chipAim').textContent=isPutt()?'Putt · '+Math.round(d*3)+' ft':pickClub(d/(power?1.15:1))+' · '+Math.round(d)+' yd';
  $('total').textContent=lastRes?lastRes.points:0;
  const mb=$('mainBtn'); mb.textContent=st==='swing'?(COARSE?'SWING NOW!':'SWING NOW! (Space or click)'):st==='hold'?((latched||COARSE)?'Tap to swing down':'Let go to swing down'):(COARSE?'Tap to wind up':'Hold to wind up (Space)');
  mb.disabled=!(st==='ready'||st==='hold'||st==='swing');
  const W_=WINDOW_MS(), a=E(IDEAL-W_/SWING_MS), b=E(IDEAL+W_/SWING_MS); $('win').style.left=(a*100)+'%'; $('win').style.width=((b-a)*100)+'%';
}
function setPower(p){ power=p; $('mS').classList.toggle('on',!p); $('mR').classList.toggle('on',p); clampAim(); if(p) say(null,pick(V.power),'',1400); }
$('mS').onclick=()=>setPower(false); $('mR').onclick=()=>setPower(true);

/* ---------- state machine: ready, hold (frozen), swing, flight, result ---------- */
function startHole(){ hole=D.holes[hAt]; ball=newBall(hole); bp={x:0,y:0}; lastRes=null; Object.assign(cam,camTarget()); nextShot(true); }
function nextShot(first){ st='ready'; fl=null; swing=null; bp={x:ball.x,y:ball.y}; defaultAim(); clampAim(); panels();
  if(first) say('Hole '+(hole.i+1)+' · Par '+hole.par,pick(V.hole).replace('{par}',hole.par).replace('{yds}',hole.L).replace('{n}',hole.i+1),'',3600); }
function holdStart(){ if(st!=='ready') return; st='hold'; swing={tHold:performance.now(),p:0}; panels(); }
function swingStart(){ if(st!=='hold') return; st='swing'; swing.t0=performance.now(); panels(); }
function hit(forced){
  if(st!=='swing') return; const now=performance.now(), el=now-swing.t0;
  const tErr=forced!==undefined?forced:el-IDEAL*SWING_MS; latched=false; st='flight';
  swing.clickAt=now; swing.pClick=clubP(el);
  const res=playShot(hole,ball,{x:aim.x,y:aim.y},power,tErr); res.tErr=tErr; lastRes=lastRes||{points:0};
  fl={res,t0:now+70,phase:0}; panels();
}
function space(){ if(st==='ready') holdStart(); else if(st==='swing') hit(); }
function release(){ if(st==='hold') swingStart(); }
const clubP=el=>clamp(E(el/SWING_MS)/E(IDEAL+70/SWING_MS),0,1);
function afterShot(){
  const r=fl.res, ev=r.events; let big,tone='',key,line;
  if(ev.includes('holed')||ev.includes('gimme')){ const sc_=scoreOf(hole,ball); big=ev.includes('gimme')?'TAP-IN':'IN THE CUP'; key=null; line=pick(V[ev.includes('gimme')?'gimme':'holed']); tone='good'; lastRes=sc_; }
  else if(ev.includes('pickup')){ big='PICK IT UP'; line=pick(V.pickup); tone='bad'; lastRes=scoreOf(hole,ball); }
  else if(ev.includes('water')){ big='SPLASH! +1'; line=pick(V.water); tone='bad'; }
  else if(ev.includes('kacper')){ big='KACPER!'; line=pick(V.kacper); tone='good'; }
  else if(ev.includes('tree')){ big='TREE BONK'; line=pick(V.tree); tone='bad'; }
  else if(r.putt){ big=ev.includes('lip')?'LIPPED OUT':'MISSED'; line=pick(ev.includes('lip')?V.puttLip:V.puttMiss); tone='bad'; }
  else if(ev.includes('pure')){ big='PURE STRIKE'; line=pick(V.pure); tone='good'; }
  else { const m={fairway:'FAIRWAY',rough:'ROUGH',sand:'BUNKER',green:'ON THE GREEN'}; const k=ev.find(e=>m[e])||'fairway'; big=m[k]; line=Math.abs(r.tN)>.5&&k!=='sand'?pick(r.tN<0?V.early:V.late):pick(V[k]); tone=k==='sand'||k==='rough'?'bad':'good'; }
  say(big,r.label+' — '+line,tone,ball.done?0:2000);
  panels(); st='result';
  if(ball.done){ setTimeout(showEnd,2600); }
  else setTimeout(()=>{ if(st==='result') nextShot(false); },2300);
}

/* ---------- input: Space only on document, ignore repeats, buttons never keep focus ---------- */
document.addEventListener('keydown',e=>{ if(st==='intro'||st==='end') return;
  if(e.key===' '){ e.preventDefault(); if(!e.repeat) space(); }
  else if((e.key==='r'||e.key==='R')&&!e.repeat) setPower(!power);
  else if(e.key.startsWith('Arrow')&&(st==='ready'||st==='hold')){ e.preventDefault(); const k=e.shiftKey?6:2; if(e.key==='ArrowLeft')aim.x-=k; if(e.key==='ArrowRight')aim.x+=k; if(e.key==='ArrowUp')aim.y+=k; if(e.key==='ArrowDown')aim.y-=k; clampAim(); } });
document.addEventListener('keyup',e=>{ if(e.key===' '){ e.preventDefault(); release(); } });
const toWorld=e=>{ const r=cv.getBoundingClientRect(); return {x:wx((e.clientX-r.left)*W/r.width),y:wy((e.clientY-r.top)*H/r.height)}; };
cv.addEventListener('pointermove',e=>{ if(st==='ready'||st==='hold'){ aim=toWorld(e); clampAim(); } });
cv.addEventListener('pointerdown',e=>{ e.preventDefault(); if(st==='ready'||st==='hold'){ aim=toWorld(e); clampAim(); } else if(st==='swing') hit(); });
$('mainBtn').addEventListener('pointerdown',e=>{ e.preventDefault();
  if(e.pointerType==='touch'||e.pointerType==='pen'){ if(st==='ready'){ latched=true; holdStart(); } else if(st==='hold'&&latched){ latched=false; swingStart(); } else if(st==='swing') hit(); }
  else { if(st==='ready'){ holdByPtr=true; holdStart(); } else if(st==='swing') hit(); } });
document.addEventListener('pointerup',()=>{ if(holdByPtr){ holdByPtr=false; release(); } });

/* ---------- drawing ---------- */
const nz=(i,k)=>(Math.sin(i*127.1+k*311.7)*43758.5453)%1;
function blob(cx,cy,r,seed,n){ n=n||20; ctx.beginPath(); for(let i=0;i<=n;i++){ const a=i/n*6.2832, rr_=r*(1+.07*nz(seed,i%n)); const x=cx+Math.cos(a)*rr_, y=cy+Math.sin(a)*rr_; i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.closePath(); }
function fillStroke(f,lw){ ctx.fillStyle=f; ctx.fill(); ctx.lineWidth=lw||2.5; ctx.strokeStyle='#2a2a2a'; ctx.lineJoin='round'; ctx.stroke(); }
function guy(x,y,s,a,shirt){ ctx.save(); ctx.strokeStyle='#2a2a2a'; ctx.lineWidth=2.5; ctx.lineCap='round';
  ctx.beginPath(); ctx.arc(x,y-s,s*.14,0,6.3); ctx.fillStyle='#fbe3c4'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x,y-s*.86); ctx.lineTo(x,y-s*.42); ctx.lineTo(x-s*.18,y); ctx.moveTo(x,y-s*.42); ctx.lineTo(x+s*.18,y); ctx.stroke();
  ctx.strokeStyle=shirt||'#e5484d'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(x,y-s*.84); ctx.lineTo(x,y-s*.5); ctx.stroke(); ctx.strokeStyle='#2a2a2a'; ctx.lineWidth=2.5;
  const hx=x+s*.14, hy=y-s*.52; ctx.beginPath(); ctx.moveTo(x,y-s*.78); ctx.lineTo(hx,hy); ctx.stroke();
  if(a!==undefined){ ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(hx+Math.cos(a)*s*.95,hy+Math.sin(a)*s*.95); ctx.lineWidth=2; ctx.stroke(); }
  ctx.restore(); }
function drawCourse(h){
  ctx.fillStyle='#a7d07e'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(60,110,40,.12)'; for(let i=0;i<70;i++){ const gx=nz(i,3)*W, gy=nz(i,9)*H; ctx.fillRect(Math.abs(gx),Math.abs(gy),2,6); }
  const top=Math.min(h.L+h.gr+4,cam.y0+cam.vh+10), bot=Math.max(-8,cam.y0-10);
  ctx.beginPath(); let first=true; for(let y=bot;y<=top;y+=8){ const px=sx(h.fx(y)-h.fw*(1+.06*nz(y,1))), py=sy(y); first?ctx.moveTo(px,py):ctx.lineTo(px,py); first=false; }
  for(let y=top;y>=bot;y-=8){ ctx.lineTo(sx(h.fx(y)+h.fw*(1+.06*nz(y,2))),sy(y)); } ctx.closePath(); fillStroke('#cfe8a0',2.5);
  ctx.save(); ctx.beginPath(); ctx.rect(sx(-9),sy(2),18*sc(),10*sc()); fillStroke('#bfe08c',2); ctx.restore();
  for(const z of h.haz){ if(z.t!=='sand') continue; blob(sx(z.x),sy(z.y),z.r*sc(),z.x*3+z.y); fillStroke('#f3e1a0',2.5); ctx.fillStyle='#b99f55'; for(let i=0;i<6;i++) ctx.fillRect(sx(z.x)+nz(z.y,i)*z.r*sc()*.7,sy(z.y)+nz(z.x,i+9)*z.r*sc()*.7,2,2); }
  blob(sx(h.gx),sy(h.L),h.gr*sc(),h.L,26); fillStroke('#8fd16f',3);
  for(const z of h.haz){ if(z.t!=='water') continue; blob(sx(z.x),sy(z.y),z.r*sc(),z.x*7+z.y,24); fillStroke('#8fd0ee',3); ctx.strokeStyle='#3a8fd9'; ctx.lineWidth=2; for(let i=0;i<3;i++){ const wx_=sx(z.x)+(i-1)*z.r*sc()*.45, wy_=sy(z.y)+(i%2?-1:1)*z.r*sc()*.25; ctx.beginPath(); ctx.moveTo(wx_-9,wy_); ctx.quadraticCurveTo(wx_-4,wy_-5,wx_,wy_); ctx.quadraticCurveTo(wx_+4,wy_+5,wx_+9,wy_); ctx.stroke(); } }
  const pcx=sx(h.pin.x), pcy=sy(h.pin.y); ctx.fillStyle='#2a2a2a'; ctx.beginPath(); ctx.ellipse(pcx,pcy,4,2.5,0,0,6.3); ctx.fill();
  ctx.strokeStyle='#2a2a2a'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(pcx,pcy); ctx.lineTo(pcx,pcy-34); ctx.stroke(); ctx.beginPath(); ctx.moveTo(pcx,pcy-34); ctx.lineTo(pcx+18,pcy-28); ctx.lineTo(pcx,pcy-21); ctx.closePath(); fillStroke('#e5484d',2);
  for(const z of h.haz){ if(z.t!=='tree') continue; const px=sx(z.x), py=sy(z.y), r=z.r*sc(); blob(px,py,r,z.x*5+z.y,16); fillStroke('#4f9a45',2.5); ctx.strokeStyle='#2f6a2a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(px-r*.1,py-r*.1,r*.45,0.5,5.2); ctx.stroke(); }
  if(h.kacper){ const k=h.kacper, px=sx(k.x), py=sy(k.y)+Math.sin(performance.now()/500)*1.5; ctx.save(); ctx.fillStyle='#e8b923'; ctx.strokeStyle='#2a2a2a'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.rect(px+8,py-14,28,14); ctx.fill(); ctx.stroke(); ctx.fillStyle='#2a2a2a'; ctx.beginPath(); ctx.arc(px+14,py+1,4,0,6.3); ctx.arc(px+31,py+1,4,0,6.3); ctx.fill(); ctx.restore(); guy(px,py,34,undefined,'#3a8fd9'); ctx.fillStyle='#2a2a2a'; ctx.font='700 13px "Comic Sans MS",cursive'; ctx.textAlign='center'; ctx.fillText('Kacper',px+8,py-44); }
  const fans=[[-1,.6],[1,.8],[-1.2,-.2],[1.1,1.05],[0,1.5]]; fans.forEach((f,i)=>{ const x=h.gx+f[0]*(h.gr+14), y=h.L+f[1]*(h.gr+4); guy(sx(x),sy(y),22,undefined,['#e5484d','#3a8fd9','#e8b923','#7a4fd1','#2a8f5a'][i]); });
}
function drawAim(){
  if(!(st==='ready'||st==='hold'||st==='swing')) return;
  const ax=sx(aim.x), ay=sy(aim.y), bx=sx(ball.x), by=sy(ball.y), d=Math.hypot(aim.x-ball.x,aim.y-ball.y);
  ctx.save(); ctx.setLineDash([6,6]); ctx.strokeStyle='rgba(42,42,42,.55)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(bx,by); ctx.quadraticCurveTo((ax+bx)/2,(ay+by)/2-(isPutt()?0:d*sc()*.22),ax,ay); ctx.stroke(); ctx.restore();
  const R=isPutt()?{rin:.4,rout:.9}:ringsFor(d,ball.lie,power);
  ctx.save(); ctx.setLineDash([5,4]); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(ax,ay,R.rout*sc(),0,6.3); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle='rgba(255,194,51,.55)'; ctx.strokeStyle='#2a2a2a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(ax,ay,R.rin*sc(),0,6.3); ctx.fill(); ctx.stroke(); ctx.restore();
}
function addP(n,x,y,col,spd,life,g){ for(let i=0;i<n;i++){ const a=Math.random()*6.283, s=spd*(.3+Math.random()); particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-spd*.6,l:life,m:life,c:col,g:g===undefined?600:g}); } }
function ballScreen(now){ // returns {x,y,sh,r} for the ball currently in flight
  const r=fl.res, t=now-fl.t0; if(t<0) return {x:sx(r.from.x),y:sy(r.from.y),h:0};
  if(r.putt){ const dur=350+r.carry*350, u=Math.min(1,t/dur); return {x:sx(r.from.x+(r.final.x-r.from.x)*u),y:sy(r.from.y+(r.final.y-r.from.y)*u),h:0,done:u>=1,sink:r.holed&&u>.9}; }
  const dur1=650+r.carry*3.2, dur2=r.penalty?0:500;
  if(t<dur1){ const u=t/dur1; return {x:sx(r.from.x+(r.land.x-r.from.x)*u),y:sy(r.from.y+(r.land.y-r.from.y)*u),h:Math.sin(u*Math.PI)*r.carry*sc()*.2,land:false}; }
  if(!fl.landed){ fl.landed=true; onLand(); }
  const u2=dur2?Math.min(1,(t-dur1)/dur2):1;
  if(r.penalty){ return {x:sx(r.land.x),y:sy(r.land.y),h:0,hide:true,done:t>dur1+900}; }
  return {x:sx(r.land.x+(r.final.x-r.land.x)*u2),y:sy(r.land.y+(r.final.y-r.land.y)*u2),h:Math.abs(Math.sin(u2*9))*(1-u2)*7,done:u2>=1&&t>dur1+dur2+150};
}
function onLand(){ const r=fl.res, x=sx(r.land.x), y=sy(r.land.y), ev=r.events;
  if(ev.includes('water')) addP(26,x,y,'#8fd0ee',230,.8); else if(ev.includes('sand')) addP(22,x,y,'#e6cf86',150,.7); else if(ev.includes('tree')){ addP(18,x,y,'#4f9a45',200,.9); shake=9; } else addP(8,x,y,'#6fae4a',90,.5);
  if(ev.includes('kacper')){ shake=7; addP(14,sx(hole.kacper.x),sy(hole.kacper.y),'#ffc233',200,.8); } }
function draw(now){
  ctx.save(); if(shake>.3){ ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake); shake*=.9; } else shake=0;
  drawCourse(hole); drawAim();
  let b={x:sx(bp.x),y:sy(bp.y),h:0}, hideBall=false;
  if(st==='flight'&&fl){ const fb=ballScreen(now); if(fl.res.holed&&fb.sink) hideBall=true; b=fb; if(fb.hide) hideBall=true; if(fb.done&&!fl.fin){ fl.fin=true; if(fl.res.holed) addP(30,sx(hole.pin.x),sy(hole.pin.y),'#ffc233',260,1.1); afterShot(); } }
  // golfer + club (bar, club and ball share one clock)
  let a=1.2, p=0; const gx0=sx(ball.x), gy0=sy(ball.y);
  if(st==='hold'&&swing){ p=E(clamp((now-swing.tHold)/300,0,1)); a=1.2+(-2.4-1.2)*p; }
  else if(st==='swing'){ a=-2.4+(1.3+2.4)*clubP(now-swing.t0); }
  else if(st==='flight'&&swing){ const q=clamp((now-swing.clickAt)/70,0,1), pp=swing.pClick+(1-swing.pClick)*q, f=clamp((now-swing.clickAt-70)/350,0,1); a=f>0?1.3+(-.7-1.3)*f:-2.4+(1.3+2.4)*pp; }
  guy(gx0-26,gy0+4,44,a,'#ffc233');
  if(!hideBall){ const bx=b.x, by=b.y-b.h; ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(b.x,b.y+2,5,2.5,0,0,6.3); ctx.fill(); ctx.beginPath(); ctx.arc(bx,by,5,0,6.3); fillStroke('#fff',2); }
  for(let i=particles.length-1;i>=0;i--){ const q=particles[i]; q.l-=1/60; if(q.l<=0){particles.splice(i,1);continue;} q.vy+=q.g/60; q.x+=q.vx/60; q.y+=q.vy/60; ctx.globalAlpha=q.l/q.m; ctx.fillStyle=q.c; ctx.fillRect(q.x,q.y,4,4); } ctx.globalAlpha=1;
  ctx.restore();
}
function update(now){
  const t=camTarget(); for(const k in t) cam[k]+= (t[k]-cam[k])*.14;
  if(st==='swing'){ const el=now-swing.t0; $('mark').style.left=(E(el/SWING_MS)*100)+'%'; if(el>=SWING_MS) hit(250); }
  else if(st==='ready'||st==='hold') $('mark').style.left='0%';
  if(st==='ready'||st==='hold') panels();
}
function frame(now){ if(hole){ update(now); draw(now); } requestAnimationFrame(frame); }

/* ---------- intro, end screen, share ---------- */
function showIntro(){ st='intro'; const sv=load().days[ymd]; const box=$('introBox');
  box.innerHTML='<h1>Golf meets Guy</h1><p class="loud">'+pick(V.intro)+'</p><p>Same hole for everybody today (No. '+dayNo+'). Pick your pain:</p><div class="seg" role="group" aria-label="Difficulty">'+LEVELS.map((n,i)=>'<button data-l="'+i+'" class="'+(i===level?'on':'')+'">'+n+'</button>').join('')+'</div>'+(sv?'<p>Today so far: '+sv.emoji+' '+sv.points+' pts. You can play it again for fun.</p>':'')+'<button class="btn" id="goBtn" style="width:100%">Tee it up</button>';
  $('intro').hidden=false;
  box.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{ level=+b.dataset.l; setDiff(level); box.querySelectorAll('.seg button').forEach(x=>x.classList.toggle('on',x===b)); });
  $('goBtn').onclick=e=>{ e.currentTarget.blur(); try{ const s=load(); s.level=level; localStorage.setItem(KEY,JSON.stringify(s)); }catch(_){} $('intro').hidden=true; startHole(); }; }
function showEnd(){ st='end'; const sc_=lastRes||scoreOf(hole,ball), strokes=ball.holed?ball.strokes:hole.par+3;
  if(!practice) try{ const s=load(); s.days[ymd]={emoji:sc_.emoji,points:sc_.points,strokes,level}; localStorage.setItem(KEY,JSON.stringify(s)); }catch(_){}
  const txt='Golf meets Guy No. '+dayNo+' ['+LEVELS[level]+']\n'+sc_.emoji+'\n'+sc_.points+' pts · '+strokes+' strokes on a par '+hole.par+'\nHole 1 of 5 (the rest are on the way)';
  const box=$('introBox'); box.innerHTML='<h1>'+sc_.name.toUpperCase()+' '+sc_.emoji+'</h1><p class="loud">'+pick(V.score[sc_.name]||V.score.par)+'</p><p>'+strokes+' strokes on a par '+hole.par+' · <b>'+sc_.points+' points</b>. Tier so far: <b>'+tierOf(sc_.points)+'</b>.</p><textarea class="share" id="shareTxt" rows="5" readonly></textarea><div class="actions"><button class="btn" id="copyBtn">Copy share card</button><button class="btn alt" id="againBtn">Play again</button></div><p id="copyMsg" class="meta"></p>';
  $('shareTxt').value=txt; $('intro').hidden=false;
  $('copyBtn').onclick=e=>{ e.currentTarget.blur(); const m=$('copyMsg'); try{ navigator.clipboard.writeText(txt).then(()=>m.textContent='Copied. Go forth and brag.',()=>{ $('shareTxt').select(); m.textContent='Select and copy the box above.'; }); }catch(_){ $('shareTxt').select(); m.textContent='Select and copy the box above.'; } };
  $('againBtn').onclick=e=>{ e.currentTarget.blur(); practice=true; $('intro').hidden=true; startHole(); }; }
$('helpBtn').onclick=e=>{ e.currentTarget.blur(); if(st==='intro'||st==='end') return; const prev=st; st='intro'; $('introBox').innerHTML='<h1>How to play</h1><p>'+$('mainBtn').closest('.card').querySelector('.keys').innerHTML+'</p><p>Hole ends at par + 3 strokes. Points: ace 6, eagle 5, birdie 3, par 2, bogey 1, worse 0.</p><button class="btn" id="okBtn" style="width:100%">Back to the grass</button>'; $('intro').hidden=false; $('okBtn').onclick=ev=>{ ev.currentTarget.blur(); $('intro').hidden=true; st=prev; }; };
window.__golf={get st(){return st;},get ball(){return ball;},get hole(){return hole;},hit,space,release,showEnd};
hole=D.holes[0]; ball=newBall(hole); bp={x:0,y:0}; defaultAim(); Object.assign(cam,camTarget()); panels(); showIntro(); requestAnimationFrame(frame);
