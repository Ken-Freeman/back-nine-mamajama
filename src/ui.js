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
const $=id=>document.getElementById(id);
const cv=$('cv'), ctx=cv.getContext('2d'), W=cv.width, H=cv.height, FPX=330, CY=H*.4;
const today=new Date(), ymd=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');
const dayNo=Math.floor((Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())-Date.UTC(2026,11,16))/864e5)+1;
const LEVELS=['Easy','Normal','Hard'], COARSE=window.matchMedia&&window.matchMedia('(pointer:coarse)').matches;
const KEY='golf:v1';
function load(){ try{return JSON.parse(localStorage.getItem(KEY))||{days:{}};}catch(e){return {days:{}};} }
let level=+(load().level)||0; setDiff(level);
let D=makeDay(strHash('golf'+ymd)), hole, ball, st='intro', power=false, ci=6, pct=1, aimAng=0, baseH=0, latched=false, holdByPtr=false;
const trail=[]; let swing=null, fl=null, particles=[], shake=0, banTimer=null, practice=false, lastRes=null, hAt=0, rotDrag=null;
const view={v:0,tv:0,yaw:0,zoom:1};              // camera stays behind the golfer; it only chases the ball in flight
const cam={px:0,py:-5,pz:3,h:0,p:.05};
$('meta').textContent=today.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})+' · No. '+dayNo;

/* ---------- aim, clubs, power ---------- */
const dirv=a=>({x:Math.sin(a),y:Math.cos(a)});
const isPutt=()=>ball.lie==='green';
const capNow=()=>isPutt()?PUTT_MAX:clubCap(ci,ball.lie,power);
const aimDist=()=>pct*capNow();
function aimPoint(){ const d=aimDist(), a=dirv(aimAng); return {x:ball.x+a.x*d,y:ball.y+a.y*d}; }
function setAimTo(x,y){ const dx=x-ball.x, dy=y-ball.y, d=Math.hypot(dx,dy)||.1; aimAng=Math.atan2(dx,dy); pct=clamp(d/capNow(),.15,1); }
const toPin=()=>dist(ball.x,ball.y,hole.pin.x,hole.pin.y);
function reaim(keepAng){ const dp=toPin(), c=capNow();
  if(!keepAng){ if(dp<=c) aimAng=Math.atan2(hole.pin.x-ball.x,hole.pin.y-ball.y); else { const yT=Math.min(ball.y+c*.92,hole.L); aimAng=Math.atan2(hole.fx(yT)-ball.x,yT-ball.y); } }
  pct=dp<=c?clamp(dp/c,.15,1):.92; }
function newShotAim(){ if(!isPutt()) ci=suggestClub(toPin(),ball.lie,false); power=false; reaim(false); baseH=aimAng; view.yaw=0; syncUI(); }
function setClub(i){ if(isPutt()||st==='swing'||st==='flight') return; ci=clamp(i,0,CLUBS.length-1); reaim(true); syncUI(); }
function setPower(p){ if(isPutt()) p=false; const d=aimDist(); power=p; pct=clamp(d/capNow(),.15,1); syncUI(); if(p) say(null,pick(V.power),'',1400); }
function nudge(dp){ pct=clamp(pct+dp,.15,1); }

/* ---------- camera: one perspective camera, from behind the golfer to bird's eye ---------- */
function proj(x,y,z){ const rx=x-cam.px, ry=y-cam.py, rz=z-cam.pz, hx=Math.sin(cam.h), hy=Math.cos(cam.h), cp=Math.cos(cam.p), sp=Math.sin(cam.p);
  const d=rx*hx*cp+ry*hy*cp-rz*sp; if(d<.5) return null;
  return {x:W/2+FPX*(rx*hy-ry*hx)/d, y:CY-FPX*(rx*hx*sp+ry*hy*sp+rz*cp)/d, d}; }
function unprojGround(px,py){ const hx=Math.sin(cam.h), hy=Math.cos(cam.h), cp=Math.cos(cam.p), sp=Math.sin(cam.p), dx=(px-W/2)/FPX, dy=(CY-py)/FPX;
  const vx=hx*cp+dx*hy+dy*hx*sp, vy=hy*cp-dx*hx+dy*hy*sp, vz=-sp+dy*cp; if(vz>=-1e-3) return null; const t=-cam.pz/vz; return {x:cam.px+vx*t,y:cam.py+vy*t}; }
const lerp=(a,b,t)=>a+(b-a)*t, angD=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function goalCam(now){
  const putt=isPutt(), h=baseH+view.yaw, Dv=dirv(h), dA=Math.max(aimDist(),putt?6:30), z=Math.sqrt(view.zoom);
  const bw=(st==='flight'&&fl)?flightState(now):null, hd=bw?fl.hd:h, Dh=dirv(hd);
  let A;
  if(bw){ const back=putt?3.5:20, pz=(putt?1.4:5)+bw.z*.8; A={x:bw.x-Dh.x*back,y:bw.y-Dh.y*back,z:pz,p:Math.atan2(pz-bw.z,back)}; }
  else { const back=(putt?3.6:8.5)*z, hz=(putt?1.7:4.2)*z; A={x:ball.x-Dv.x*back,y:ball.y-Dv.y*back,z:hz,p:Math.atan2(hz,back+(putt?dA:Math.min(dA,170)*.7))}; }
  const fx=bw?(bw.x+fl.res.land.x)/2:ball.x+Dv.x*dA*.5, fy=bw?(bw.y+fl.res.land.y)/2:ball.y+Dv.y*dA*.5;
  const Hb=clamp(.9*Math.max(dA,35)+35,55,260)*view.zoom, bk=Hb*.3;
  const B={x:fx-Dh.x*bk,y:fy-Dh.y*bk,z:Hb,p:Math.atan2(Hb,bk)}, v=view.v;
  return {px:lerp(A.x,B.x,v),py:lerp(A.y,B.y,v),pz:lerp(A.z,B.z,v),p:lerp(A.p,B.p,v),h:hd};
}
function updateCam(now,snap){ view.v+=(view.tv-view.v)*.12; const g=goalCam(now), k=snap?1:(st==='flight'?.24:.12);
  cam.px+=(g.px-cam.px)*k; cam.py+=(g.py-cam.py)*k; cam.pz+=(g.pz-cam.pz)*k; cam.p+=(g.p-cam.p)*k; cam.h+=angD(cam.h,g.h)*k; }
function setView(tv){ view.tv=clamp(tv,0,1); }

/* ---------- panels ---------- */
function say(big,sub,tone,ms){ clearTimeout(banTimer); const b=$('banner'); $('bigTxt').textContent=big||''; $('bigTxt').style.display=big?'':'none'; $('subTxt').textContent=sub||''; $('subTxt').style.display=sub?'':'none';
  b.className=''; void b.offsetWidth; b.className='on '+(tone||''); if(ms) banTimer=setTimeout(()=>{b.className='';},ms); }
function buildClubs(){ $('clubs').innerHTML=''; for(let i=CLUBS.length-1;i>=0;i--){ const b=document.createElement('button'); b.dataset.i=i; b.textContent=CLUBS[i].n.replace('Sand Wedge','SW').replace('Wedge','PW').replace(' Wood','W').replace(' Iron','i'); b.title=CLUBS[i].n+' · '+CLUBS[i].max+' yd'; b.addEventListener('pointerdown',e=>{ e.preventDefault(); setClub(i); }); $('clubs').appendChild(b); } }
function syncUI(){ if(!hole) return; const putt=isPutt(), sug=putt?-1:suggestClub(toPin(),ball.lie,power);
  [...$('clubs').children].forEach(b=>{ const i=+b.dataset.i; b.classList.toggle('on',!putt&&i===ci); b.classList.toggle('sug',i===sug); b.disabled=putt||st==='swing'||st==='flight'; });
  $('mS').classList.toggle('on',!power); $('mR').classList.toggle('on',power); $('pTxt').textContent=Math.round(pct*100)+'%'; }
function panels(){
  const putt=isPutt(), C=putt?null:CLUBS[ci], rel=hole.wind.ang-(baseH+view.yaw);
  $('chipHole').textContent='Hole '+(hole.i+1)+' of 5 · Par '+hole.par+' · '+hole.L+' yd';
  $('chipShot').textContent='Stroke '+(ball.strokes+1)+' · '+ball.lie+' · '+Math.round(toPin())+' yd to pin';
  $('chipWind').textContent='Wind '+hole.wind.spd+' mph '+ARROWS[((Math.round(rel/(Math.PI/4))%8)+8)%8];
  $('chipAim').textContent=putt?'Putter · '+Math.round(aimDist()*3)+' ft':C.n+' · '+Math.round(aimDist())+' yd · apex '+Math.round(C.apex*aimDist()*3)+' ft';
  $('total').textContent=lastRes?lastRes.points:0;
  const mb=$('mainBtn'); mb.textContent=st==='swing'?(COARSE?'SWING NOW!':'SWING NOW! (Space or click)'):st==='hold'?((latched||COARSE)?'Tap to swing down':'Let go to swing down'):(COARSE?'Tap to wind up':'Hold to wind up (Space)');
  mb.disabled=!(st==='ready'||st==='hold'||st==='swing');
  const W_=WINDOW_MS(), a=E(IDEAL-W_/SWING_MS), b=E(IDEAL+W_/SWING_MS); $('win').style.left=(a*100)+'%'; $('win').style.width=((b-a)*100)+'%'; syncUI();
}
$('mS').onclick=()=>setPower(false); $('mR').onclick=()=>setPower(true);
for(const [id,f] of [['pM',()=>nudge(-.05)],['pP',()=>nudge(.05)]])
  $(id).addEventListener('pointerdown',e=>{ e.preventDefault(); f(); syncUI(); });

/* ---------- state machine: ready, hold (frozen), swing, flight, result ---------- */
function startHole(){ hole=D.holes[hAt]; ball=newBall(hole); lastRes=null; view.tv=view.v=0; view.zoom=1; nextShot(true); updateCam(0,true); }
function nextShot(first){ st='ready'; fl=null; swing=null; newShotAim(); panels();
  if(first) say('Hole '+(hole.i+1)+' · Par '+hole.par,pick(V.hole).replace(/\{par\}/g,hole.par).replace('{yds}',hole.L).replace('{n}',hole.i+1),'',3600); }
function holdStart(){ if(st!=='ready') return; st='hold'; swing={tHold:performance.now()}; panels(); }
function swingStart(){ if(st!=='hold') return; st='swing'; swing.t0=performance.now(); panels(); }
function hit(forced){
  if(st!=='swing') return; const now=performance.now(), el=now-swing.t0;
  const tErr=forced!==undefined?forced:el-IDEAL*SWING_MS; latched=false; st='flight';
  swing.clickAt=now; swing.pClick=clubP(el);
  const res=playShot(hole,ball,aimPoint(),power,tErr,ci); res.tErr=tErr; lastRes=lastRes||{points:0};
  fl={res,t0:now+70,hd:Math.atan2(res.land.x-res.from.x,res.land.y-res.from.y)}; panels();
}
function space(){ if(st==='ready') holdStart(); else if(st==='swing') hit(); }
function release(){ if(st==='hold') swingStart(); }
const clubP=el=>clamp(E(el/SWING_MS)/E(IDEAL+70/SWING_MS),0,1);
function afterShot(){
  const r=fl.res, ev=r.events; let big,tone='',line;
  if(ev.includes('holed')||ev.includes('gimme')){ big=ev.includes('gimme')?'AUTO-PUTT':'IN THE CUP'; line=pick(V[ev.includes('gimme')?'gimme':'holed']); tone='good'; lastRes=scoreOf(hole,ball); }
  else if(ev.includes('pickup')){ big='PICK IT UP'; line=pick(V.pickup); tone='bad'; lastRes=scoreOf(hole,ball); }
  else if(ev.includes('water')){ big='SPLASH! +1'; line=pick(V.water); tone='bad'; }
  else if(ev.includes('kacper')){ big='KACPER!'; line=pick(V.kacper); tone='good'; }
  else if(ev.includes('tree')){ big='TREE BONK'; line=pick(V.tree); tone='bad'; }
  else if(r.putt){ big=ev.includes('lip')?'LIPPED OUT':'MISSED'; line=pick(ev.includes('lip')?V.puttLip:V.puttMiss); tone='bad'; }
  else if(ev.includes('pure')){ big='PURE STRIKE'; line=pick(V.pure); tone='good'; }
  else { const m={fairway:'FAIRWAY',rough:'ROUGH',sand:'BUNKER',green:'ON THE GREEN'}; const k=ev.find(e=>m[e])||'fairway'; big=m[k]; line=Math.abs(r.tN)>.5&&k!=='sand'?pick(r.tN<0?V.early:V.late):pick(V[k]); tone=k==='sand'||k==='rough'?'bad':'good'; }
  say(big,r.club+' · '+r.label+' — '+line,tone,ball.done?0:2000);
  panels(); st='result';
  if(ball.done) setTimeout(showEnd,2600); else setTimeout(()=>{ if(st==='result') nextShot(false); },2300);
}

/* ---------- input: Space only on document, ignore repeats, buttons never keep focus ---------- */
document.addEventListener('keydown',e=>{ if(st==='intro'||st==='end') return; const k=e.key, ready=st==='ready'||st==='hold';
  if(k===' '){ e.preventDefault(); if(!e.repeat) space(); }
  else if((k==='r'||k==='R')&&!e.repeat&&ready) setPower(!power);
  else if(k==='q'||k==='Q') setClub(ci-1); else if(k==='e'||k==='E') setClub(ci+1);
  else if(k.startsWith('Arrow')&&ready){ e.preventDefault(); const t=e.shiftKey?.07:.017; if(k==='ArrowLeft')aimAng-=t; if(k==='ArrowRight')aimAng+=t; if(k==='ArrowUp')nudge(.03); if(k==='ArrowDown')nudge(-.03); } });
document.addEventListener('keyup',e=>{ if(e.key===' '){ e.preventDefault(); release(); } });
const cvXY=e=>{ const r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}; };
function aimFromPointer(e){ if(!(st==='ready'||st==='hold')) return; const p=cvXY(e);
  aimAng=cam.h+Math.atan((p.x-W/2)/(FPX*Math.cos(cam.p))); }
cv.addEventListener('pointermove',e=>aimFromPointer(e));
cv.addEventListener('pointerdown',e=>{ e.preventDefault(); if(st==='ready'||st==='hold') aimFromPointer(e); else if(st==='swing') hit(); });
$('mainBtn').addEventListener('pointerdown',e=>{ e.preventDefault();
  if(e.pointerType==='touch'||e.pointerType==='pen'){ if(st==='ready'){ latched=true; holdStart(); } else if(st==='hold'&&latched){ latched=false; swingStart(); } else if(st==='swing') hit(); }
  else { if(st==='ready'){ holdByPtr=true; holdStart(); } else if(st==='swing') hit(); } });
document.addEventListener('pointerup',()=>{ if(holdByPtr){ holdByPtr=false; release(); } });

/* ---------- drawing helpers ---------- */
const nz=(i,k)=>(Math.sin(i*127.1+k*311.7)*43758.5453)%1, INK='#2a2a2a';
function poly(pts,fill,lw){ if(pts.some(p=>!p)) return false; ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)); ctx.closePath(); ctx.fillStyle=fill; ctx.fill(); if(lw){ ctx.lineWidth=lw; ctx.strokeStyle=INK; ctx.lineJoin='round'; ctx.stroke(); } return true; }
const circ=(cx,cy,r,n,sd,wob)=>{ const a=[]; for(let i=0;i<n;i++){ const t=i/n*6.2832, rr_=r*(1+(wob||0)*nz(sd,i)); a.push(proj(cx+Math.cos(t)*rr_,cy+Math.sin(t)*rr_,0)); } return a; };
function sprite(x,y){ const P=proj(x,y,0); if(!P) return null; const P1=proj(x,y,1), s=FPX/P.d, ux=P1?P1.x-P.x:0, uy=P1?P1.y-P.y:-s;
  return {P,s,d:P.d,L:(lx,ly)=>({x:P.x+lx*s+ly*ux,y:P.y+ly*uy})}; }
function thick(a,b,w,col){ ctx.lineCap='round'; ctx.strokeStyle=INK; ctx.lineWidth=w+3; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); ctx.strokeStyle=col; ctx.lineWidth=w; ctx.stroke(); }
function dot(p,r,col,lw){ ctx.beginPath(); ctx.arc(p.x,p.y,Math.max(r,1),0,6.3); ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=lw||2; ctx.strokeStyle=INK; ctx.stroke(); }
function person(S,shirt,cheer,t){ const {L,s}=S, sw=cheer?Math.sin(t/180+S.P.x)*.25:0;
  thick(L(-.12,1),L(-.16,0),s*.16,'#3b4a6b'); thick(L(.12,1),L(.16,0),s*.16,'#3b4a6b');
  thick(L(0,1.0),L(0,1.5),s*.42,shirt);
  thick(L(-.22,1.45),L(-.3,cheer?2.0+sw:1.0),s*.11,shirt); thick(L(.22,1.45),L(.3,cheer?2.0-sw:1.0),s*.11,shirt);
  dot(L(0,1.75),s*.17,'#fbe3c4'); }
function drawDecor(d,now){ const S=sprite(d.x,d.y); if(!S||S.d>420) return; const {L,s}=S; ctx.save(); ctx.lineJoin='round';
  if(d.t==='bush'){ for(let i=0;i<3;i++) dot(L((i-1)*1.4,.9+(i%2)*.3),s*(1.3+d.v*.5),i%2?'#5fae4f':'#4f9a45'); }
  else if(d.t==='flower'){ for(let i=0;i<5;i++){ const lx=Math.cos(i*2.1+d.v*9)*1.6, ly=Math.sin(i*2.1+d.v*9)*1.2; ctx.strokeStyle='#3a7a30'; ctx.lineWidth=2; ctx.beginPath(); const a=L(lx,ly),b=L(lx,ly+.7); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); dot(b,s*.35,['#ff7aa8','#ffd23f','#fff','#b58cff'][i%4],1.5); } }
  else if(d.t==='rock'){ dot(L(0,.6),s*1.2,'#b9b6a8'); dot(L(1,.3),s*.7,'#a8a597'); }
  else if(d.t==='sheep'){ for(let i=0;i<3;i++) dot(L((i-1)*.7,.8),s*.75,'#fff'); dot(L(1.5,.9),s*.5,INK); thick(L(-.6,.4),L(-.6,0),s*.12,INK); thick(L(.5,.4),L(.5,0),s*.12,INK); }
  else if(d.t==='tent'){ const a=L(-2.4,0),b=L(2.4,0),c=L(0,3.6); poly([a,b,c],d.v<.5?'#e5484d':'#3a8fd9',2); thick(c,L(0,5),2,INK); poly([L(0,5),L(1.8,4.5),L(0,4)],'#ffc233',1.5); }
  else if(d.t==='windmill'){ poly([L(-1.6,0),L(1.6,0),L(1,7),L(-1,7)],'#f3e9d0',2); const a=now/900; for(let i=0;i<4;i++){ const q=L(Math.cos(a+i*1.571)*5,7+Math.sin(a+i*1.571)*5); thick(L(0,7),q,s*.3,'#8a5a2b'); } }
  else if(d.t==='cart'){ poly([L(-2.6,.4),L(2.6,.4),L(2.6,2),L(-2.6,2)],'#fff',2); thick(L(-2.6,2.8),L(2.6,2.8),s*.2,INK); dot(L(-1.8,.4),s*.55,INK); dot(L(1.8,.4),s*.55,INK); }
  ctx.restore(); }
function drawTree(z){ const S=sprite(z.x,z.y); if(!S) return; const {L,s}=S, top=L(0,5+z.r*1.4), r=s*z.r*1.35;
  thick(S.P,L(0,5),s*.7,'#8a5a2b'); ctx.beginPath(); for(let i=0;i<=14;i++){ const a=i/14*6.2832, rr_=r*(1+.1*nz(z.x+z.y,i%14)); const x=top.x+Math.cos(a)*rr_, y=top.y+Math.sin(a)*rr_; i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.closePath(); ctx.fillStyle='#4f9a45'; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle=INK; ctx.stroke();
  ctx.strokeStyle='#2f6a2a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(top.x-r*.1,top.y-r*.1,r*.5,.5,5.2); ctx.stroke(); }
function drawFlag(){ const S=sprite(hole.pin.x,hole.pin.y); if(!S) return; const {L,s}=S; dot(S.P,s*.35,INK,1); thick(S.P,L(0,6),Math.max(2,s*.08),'#eee'); poly([L(0,6),L(2.6,5.4),L(0,4.7)],'#e5484d',2); }
function drawKacper(now){ const k=hole.kacper; if(!k) return; const S=sprite(k.x,k.y+Math.sin(now/500)*.4); if(!S) return; const {L,s}=S;
  poly([L(1,.4),L(4.2,.4),L(4.2,1.6),L(1,1.6)],'#e8b923',2); dot(L(1.6,.3),s*.5,INK); dot(L(3.6,.3),s*.5,INK); person(S,'#3a8fd9',false,now);
  ctx.fillStyle=INK; ctx.font='700 '+Math.max(11,Math.min(18,s*1.1))+'px "Comic Sans MS",cursive'; ctx.textAlign='center'; const t=L(0,2.7); ctx.fillText('Kacper',t.x,t.y); }
/* golfer, seen from behind. Poses blend address > top > impact > finish, driven by the same clock as the timing bar */
const POSE={ad:{tx:0,hx:.05,hy:.95,a:.45},top:{tx:.16,hx:.6,hy:1.95,a:2.85},im:{tx:-.05,hx:.0,hy:.95,a:.45},fin:{tx:-.2,hx:-.6,hy:1.9,a:-2.6}};
const mix=(p,q,t)=>({tx:lerp(p.tx,q.tx,t),hx:lerp(p.hx,q.hx,t),hy:lerp(p.hy,q.hy,t),a:lerp(p.a,q.a,t)});
function poseNow(now){ let p=POSE.ad,w=1;
  if(st==='hold'&&swing){ const u=E(clamp((now-swing.tHold)/300,0,1)); p=mix(POSE.ad,POSE.top,u); w=1-u; }
  else if(st==='swing'){ const c=clubP(now-swing.t0); p=mix(POSE.top,POSE.im,c); p.hx+=Math.sin(c*Math.PI)*.35; w=clamp((c-.75)/.25,0,1); }
  else if(st==='flight'&&swing){ const q=clamp((now-swing.clickAt-70)/450,0,1), c=clamp((now-swing.clickAt)/70,0,1)*(1-swing.pClick)+swing.pClick; p=q>0?mix(POSE.im,POSE.fin,E(q)):mix(POSE.top,POSE.im,c); w=1-clamp(q*4,0,1); if(q>0) p.hx+=Math.sin(q*Math.PI)*.2; }
  else if(st==='result'||st==='end') { p=POSE.fin; w=0; }
  return {p,w}; }
function drawGolfer(now){ const h=cam.h, Dv=dirv(h), gx=ball.x-Dv.x*1.5-Math.cos(h)*.6, gy=ball.y-Dv.y*1.5+Math.sin(h)*.6, S=sprite(gx,gy); if(!S) return; const {L,s}=S, {p,w}=poseNow(now), bs=proj(ball.x,ball.y,.1);
  const tx=p.tx, hands=L(p.hx,p.hy), shL=L(tx-.28,1.52), shR=L(tx+.28,1.52);
  thick(L(-.17,1.0),L(-.27,.05),s*.2,'#3b4a6b'); thick(L(.17,1.0),L(.27,.05),s*.2,'#3b4a6b'); ctx.fillStyle='#fff'; for(const sgn of[-1,1]){ const f=L(sgn*.28,.04); ctx.beginPath(); ctx.ellipse(f.x,f.y,s*.15,s*.08,0,0,6.3); ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); }
  thick(L(tx*.4,1.02),L(tx,1.5),s*.52,'#ffc233');
  const sh=Math.sin(p.a)*1.15, ch=-Math.cos(p.a)*1.15, head=L(p.hx+sh,p.hy+ch), hd=bs&&w>0?{x:lerp(head.x,bs.x,w),y:lerp(head.y,bs.y,w)}:head;
  thick(shL,hands,s*.13,'#ffc233'); thick(shR,hands,s*.13,'#ffc233');
  thick(hands,hd,Math.max(2,s*.045),'#8d8d86'); dot(hd,Math.max(3,s*.14),'#333',1.5); dot(hands,s*.1,'#fff',1.5);
  dot(L(tx*.7,1.8),s*.17,'#fbe3c4'); ctx.beginPath(); const c=L(tx*.7,1.8); ctx.arc(c.x,c.y,s*.19,3.4,6.0); ctx.lineWidth=s*.12; ctx.strokeStyle='#e5484d'; ctx.stroke(); ctx.lineWidth=2; }
function drawAim(now){ if(!(st==='ready'||st==='hold'||st==='swing')) return; const a=aimPoint(), d=aimDist(), C=isPutt()?null:CLUBS[ci];
  const R=isPutt()?{rin:.6,rout:1.4}:ringsFor(d,ball.lie,power); if(C){ R.rin*=C.disp; R.rout*=C.disp; }
  poly(circ(a.x,a.y,R.rout,28,0,0),'rgba(255,255,255,.28)',0); ctx.save(); ctx.setLineDash([6,5]); const hp=circ(a.x,a.y,R.rout,28,0,0); if(hp.every(Boolean)){ ctx.beginPath(); hp.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)); ctx.closePath(); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke(); } ctx.restore();
  poly(circ(a.x,a.y,R.rin,24,0,0),'rgba(255,194,51,.7)',2);
  const A0=proj(a.x,a.y,0), A1=proj(a.x,a.y,9); if(A0&&A1){ thick(A0,A1,3,'#ffc233'); poly([A1,{x:A1.x+16,y:A1.y+5},{x:A1.x,y:A1.y+10}],'#ffc233',2); }
  const pts=[]; const apex=C?C.apex*d:0; for(let i=0;i<=24;i++){ const u=i/24; pts.push(proj(ball.x+(a.x-ball.x)*u,ball.y+(a.y-ball.y)*u,apex*4*u*(1-u)+.1)); }
  ctx.save(); ctx.setLineDash([7,6]); ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=3; ctx.beginPath(); let f=true; for(const p of pts){ if(!p) continue; f?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y); f=false; } ctx.stroke(); ctx.restore(); }
function ballPos(now){ // pure: where is the ball in the world right now
  if(st==='flight'&&fl){ const s=flightState(now); return s; } return {x:ball.x,y:ball.y,z:.1}; }
/* flight clock: pure function of time, so the camera and the drawing agree */
function flightState(now){ const r=fl.res, t=now-fl.t0, F=r.from;
  if(t<0) return {x:F.x,y:F.y,z:.1,phase:0};
  if(r.putt){ const dur=350+r.carry*350, u=Math.min(1,t/dur); return {x:lerp(F.x,r.final.x,u),y:lerp(F.y,r.final.y,u),z:.1,phase:u>=1?3:1,done:u>=1,sink:r.holed&&u>.9}; }
  const P=r.path, ue=P.uEnd, dur1=(650+r.carry*3.2)*Math.sqrt(ue);
  if(t<dur1){ const u=t/dur1*ue; return {x:lerp(P.x0,P.x1,u),y:lerp(P.y0,P.y1,u),z:P.apex*4*u*(1-u)+.1,phase:1}; }
  const ze=P.apex*4*ue*(1-ue)+.1, t2=t-dur1;
  if(ue<1){ const u2=Math.min(1,t2/350); return {x:lerp(P.x0,P.x1,ue),y:lerp(P.y0,P.y1,ue),z:ze*(1-u2*u2),phase:u2>=1?3:2,done:t2>600}; }
  if(r.penalty) return {x:r.land.x,y:r.land.y,z:.1,phase:2,hide:true,done:t2>900};
  const u2=Math.min(1,t2/500); return {x:lerp(r.land.x,r.final.x,u2),y:lerp(r.land.y,r.final.y,u2),z:.1+Math.abs(Math.sin(u2*9))*(1-u2)*.8,phase:u2>=1?3:2,done:u2>=1&&t2>650}; }
function addP(n,x,y,col,spd,life,g){ for(let i=0;i<n;i++){ const a=Math.random()*6.283, s=spd*(.3+Math.random()); particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-spd*.6,l:life,m:life,c:col,g:g===undefined?600:g}); } }
function onLand(){ const r=fl.res, P=proj(r.land.x,r.land.y,.2); if(!P) return; const ev=r.events;
  if(ev.includes('water')) addP(26,P.x,P.y,'#8fd0ee',230,.8); else if(ev.includes('sand')) addP(22,P.x,P.y,'#e6cf86',150,.7); else if(ev.includes('tree')){ addP(18,P.x,P.y-30,'#4f9a45',200,.9); shake=9; } else addP(8,P.x,P.y,'#6fae4a',90,.5);
  if(ev.includes('kacper')){ shake=7; const K=proj(hole.kacper.x,hole.kacper.y,1); if(K) addP(14,K.x,K.y,'#ffc233',200,.8); } }

function drawWorld(now){
  const h=hole, yh=CY-FPX*Math.tan(cam.p);
  // sky, distant hills, clouds
  const g=ctx.createLinearGradient(0,0,0,Math.max(yh,1)); g.addColorStop(0,'#9fd8ff'); g.addColorStop(1,'#f4f1d4'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  if(yh>-40){ ctx.fillStyle='#8dbf7a'; ctx.beginPath(); ctx.moveTo(0,yh); for(let x=0;x<=W;x+=24){ const o=x-cam.h*FPX; ctx.lineTo(x,yh-14-12*Math.sin(o*.011)-8*Math.sin(o*.031)); } ctx.lineTo(W,yh+2); ctx.lineTo(0,yh+2); ctx.closePath(); ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.9)'; for(let i=0;i<4;i++){ const cx=((i*170+now*.008-cam.h*FPX*.4)%(W+160)+W+160)%(W+160)-80, cy=yh*.35+i*9; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.arc(cx+k*18-18,cy+(k%2)*4,13+k%2*5,0,6.3); ctx.fill(); } } }
  ctx.fillStyle='#a7d07e'; ctx.fillRect(0,Math.max(yh,0),W,H);
  // grass tufts anchored to the world so camera motion reads as 3D
  const cx0=Math.round((cam.px+Math.sin(cam.h)*Math.max(20,cam.pz*3))/10), cy0=Math.round((cam.py+Math.cos(cam.h)*Math.max(20,cam.pz*3))/10);
  ctx.strokeStyle='#7fae55'; ctx.lineWidth=1.5; ctx.beginPath();
  for(let i=-14;i<=14;i++) for(let j=-14;j<=14;j++){ const gx=(cx0+i)*10+nz(cx0+i,cy0+j)*9, gy=(cy0+j)*10+nz(cx0+i+7,cy0+j+3)*9; if(nz(i+cx0,j+cy0+5)<-.35) continue; const p=proj(gx,gy,0); if(!p||p.y<yh) continue; const q=FPX/p.d*.5; ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-q*.4,p.y-q*1.4); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x+q*.4,p.y-q*1.2); }
  ctx.stroke();
  // first cut, fairway (mowing stripes), tee box
  const y0=Math.min(-4,ball.y-8), y1=h.L+h.gr+6, quads=[];
  for(let y=y0;y<y1;y+=5){ const ya=y, yb=Math.min(y+5,y1);
    for(const [w,col,lw] of [[h.fw+5,'#b9dc8c',0],[h.fw*(1+.04*nz(y,1)),Math.floor(y/10)%2?'#cfe8a0':'#c4e197',0]]){
      const q=[proj(h.fx(ya)-w,ya,0),proj(h.fx(ya)+w,ya,0),proj(h.fx(yb)+w,yb,0),proj(h.fx(yb)-w,yb,0)]; if(q.every(Boolean)) quads.push({q,col,d:(q[0].d+q[2].d)/2,order:lw}); } }
  quads.sort((a,b)=>b.d-a.d||0); for(const a of quads) poly(a.q,a.col,0);
  for(const sgn of[-1,1]){ ctx.beginPath(); let f=true; for(let y=Math.max(y0,-2);y<=h.L+h.gr;y+=5){ const p=proj(h.fx(y)+sgn*h.fw,y,0); if(!p){continue;} f?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y); f=false; } ctx.lineWidth=2.5; ctx.strokeStyle=INK; ctx.stroke(); }
  poly([proj(-9,-2,0),proj(9,-2,0),proj(9,8,0),proj(-9,8,0)],'#bfe08c',2);
  poly(circ(h.gx,h.L,h.gr+2.2,30,h.L,.05),'#a8dc84',0); poly(circ(h.gx,h.L,h.gr,30,h.L,.05),'#8fd16f',3);
  for(const z of h.haz) if(z.t==='sand'){ poly(circ(z.x,z.y,z.r,22,z.x*3+z.y,.08),'#f3e1a0',2.5); }
  for(const z of h.haz) if(z.t==='water'){ poly(circ(z.x,z.y,z.r,26,z.x*7+z.y,.06),'#8fd0ee',3); poly(circ(z.x,z.y,z.r*.6,20,3,.05),'rgba(255,255,255,.35)',0); }
  drawAim(now);
  // upright things, far to near
  const objs=[]; const add=(x,y,f)=>{ const P=proj(x,y,0); if(P) objs.push({d:P.d,f}); };
  for(const z of h.haz) if(z.t==='tree') add(z.x,z.y,()=>drawTree(z));
  for(const d of h.decor) add(d.x,d.y,()=>drawDecor(d,now));
  [[-1,.6],[1,.8],[-1.2,-.2],[1.1,1.05],[0,1.5]].forEach((f,i)=>{ const x=h.gx+f[0]*(h.gr+14), y=h.L+f[1]*(h.gr+4); add(x,y,()=>{ const S=sprite(x,y); if(S) person(S,['#e5484d','#3a8fd9','#e8b923','#7a4fd1','#2a8f5a'][i],true,now); }); });
  add(h.pin.x,h.pin.y,drawFlag); if(h.kacper) add(h.kacper.x,h.kacper.y,()=>drawKacper(now));
  objs.sort((a,b)=>b.d-a.d); for(const o of objs) o.f();
}
function draw(now){
  ctx.save(); if(shake>.3){ ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake); shake*=.9; } else shake=0;
  drawWorld(now);
  let bw={x:ball.x,y:ball.y,z:.1}, hide=false;
  if(st==='flight'&&fl){ const fs=flightState(now); bw=fs; if(fs.sink||fs.hide) hide=true; if(fs.phase>=2&&!fl.landed){ fl.landed=true; onLand(); } if(fs.done&&!fl.fin){ fl.fin=true; if(fl.res.holed){ const P=proj(hole.pin.x,hole.pin.y,.5); if(P) addP(30,P.x,P.y,'#ffc233',260,1.1); } afterShot(); } }
  if(!hide){ const B=proj(bw.x,bw.y,bw.z), Sg=proj(bw.x,bw.y,0); if(B&&Sg){ const r=Math.max(4.5,FPX/B.d*.16); ctx.fillStyle='rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(Sg.x,Sg.y,r*1.2,r*.6,0,0,6.3); ctx.fill(); dot(B,r,'#fff',2); } }
  if(st==='flight'&&fl&&!fl.res.putt){ trail.push(proj(bw.x,bw.y,bw.z)); if(trail.length>40) trail.shift(); ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=3; ctx.beginPath(); trail.forEach((p,i)=>{ if(!p) return; i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y); }); ctx.stroke(); } else trail.length=0;
  drawGolfer(now);
  for(let i=particles.length-1;i>=0;i--){ const q=particles[i]; q.l-=1/60; if(q.l<=0){particles.splice(i,1);continue;} q.vy+=q.g/60; q.x+=q.vx/60; q.y+=q.vy/60; ctx.globalAlpha=q.l/q.m; ctx.fillStyle=q.c; ctx.fillRect(q.x,q.y,4,4); } ctx.globalAlpha=1;
  ctx.restore();
}
function update(now){
  updateCam(now,false);
  if(st==='swing'){ const el=now-swing.t0; $('mark').style.left=(E(el/SWING_MS)*100)+'%'; if(el>=SWING_MS) hit(250); }
  else if(st==='ready'||st==='hold'){ $('mark').style.left='0%'; panels(); }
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
$('helpBtn').onclick=e=>{ e.currentTarget.blur(); if(st==='intro'||st==='end') return; const prev=st; st='intro'; $('introBox').innerHTML='<h1>How to play</h1><p>'+$('mainBtn').closest('.card').querySelector('.keys').innerHTML+'</p><p>A hole ends at par + 3 strokes. Points: ace 6, eagle 5, birdie 3, par 2, bogey 1, worse 0.</p><button class="btn" id="okBtn" style="width:100%">Back to the grass</button>'; $('intro').hidden=false; $('okBtn').onclick=ev=>{ ev.currentTarget.blur(); $('intro').hidden=true; st=prev; }; };
window.__golf={get st(){return st;},get ball(){return ball;},get hole(){return hole;},view,cam,hit,space,release,showEnd,setClub,setView};
buildClubs(); hole=D.holes[0]; ball=newBall(hole); newShotAim(); updateCam(0,true); panels(); showIntro(); requestAnimationFrame(frame);
