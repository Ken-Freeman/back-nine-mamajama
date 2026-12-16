'use strict';
/* ---------- seeded randomness (same as the baseball game) ---------- */
let SEED = 1;
function rr(...k){ let h=2166136261^SEED; for(const x of k){ h=Math.imul(h^(x|0),16777619); h^=h>>>13; }
  h=Math.imul(h^(h>>>15),2246822507); h=Math.imul(h^(h>>>13),3266489909); h^=h>>>16; return (h>>>0)/4294967296; }
const gauss=(...k)=>(rr(...k,101)+rr(...k,102)+rr(...k,103)-1.5)*2;
function strHash(s){ let h=5381; for(const c of s) h=Math.imul(h,33)^c.charCodeAt(0); return h|0; }
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);

/* ---------- difficulty: circle size, timing error, wind ---------- */
let RS=1,TS=1,WS=.3,GIMME=1;
function setDiff(l){ [RS,TS,WS]=[[1,1,.3],[.75,1.4,.5],[.55,2,.8]][l]; GIMME=[1,.5,0][l]; }
const WINDOW_MS=()=>110/TS;          // green window half-width in ms
const SWING_MS=1300, IDEAL=.85;      // one clock: bar, club and ball all use E(t)
const E=t=>Math.pow(clamp(t,0,1),1.8);

/* ---------- clubs ---------- */
const CLUBS=[['Sand Wedge',50],['Wedge',90],['9 Iron',125],['7 Iron',155],['5 Iron',185],['3 Wood',215],['Driver',240]];
const pickClub=d=>{ for(const c of CLUBS) if(d<=c[1]) return c[0]; return 'Driver'; };

/* ---------- holes ---------- */
function makeHole(i,opt){
  const mid=opt&&opt.midnight, r=(...k)=>rr(300+i,...k);
  const par=mid?3:[3,4,4,5,3,4,5][Math.floor(r(1)*7)];
  const L=Math.round(mid?175:par===3?125+r(2)*65:par===4?310+r(2)*90:460+r(2)*85);
  const gx=(r(3)-.5)*30, A=(r(4)-.5)*36, fw=par===3?15:17-2*(mid?1:0);
  const fx=y=>A*Math.sin(Math.PI*y/L)+gx*y/L;
  const gr=mid?9:12, pin={x:gx+(r(5)-.5)*8,y:L+(r(6)-.5)*8,cup:3};
  const haz=[]; const add=(t,x,y,rad)=>haz.push({t,x,y,r:rad});
  if(mid){ add('water',gx,L,38); }
  else {
    const nw=par===3?1:Math.round(r(7)*2);
    for(let k=0;k<nw;k++){ const y=L*(.5+.35*r(10,k)), side=r(11,k)<.5?-1:1; add('water',fx(y)+side*(fw+14+r(12,k)*14),y,9+r(13,k)*6); }
    if(par===3&&r(8)<.5) add('water',gx,L-gr-6-r(9)*4,7); // pond guarding the front
    const nb=2+Math.round(r(14)*2);
    for(let k=0;k<nb;k++){ const a=r(15,k)*6.283; add('sand',gx+Math.cos(a)*(gr+3),L+Math.sin(a)*(gr+3),5+r(16,k)*2.5); }
    if(par>3) for(let k=0;k<2;k++){ const y=L*(.55+.25*r(17,k)); add('sand',fx(y)+(r(18,k)<.5?-1:1)*(fw+3+r(19,k)*5),y,5+r(20,k)*2); }
    for(let k=0;k<7;k++){ const y=25+(L-45)*r(21,k); add('tree',fx(y)+(r(22,k)<.5?-1:1)*(fw+9+r(23,k)*20),y,3.5+r(24,k)*2); }
  }
  const ky=mid?0:L*(.3+.3*r(30)), k={x:fx(ky)+(r(31)<.5?-1:1)*(fw+5+r(32)*7),y:ky};
  const wspd=Math.round((mid?10:0)+r(40)*(mid?10:12)), wa=r(41)*6.283;
  return {i,par,L,fx,fw,gx,gr,pin,haz,kacper:mid?null:k,wind:{spd:wspd,ang:wa,x:Math.sin(wa)*wspd,y:Math.cos(wa)*wspd},mid:!!mid};
}
function makeDay(seed,opt){ SEED=seed; const holes=[]; for(let i=0;i<5;i++) holes.push(makeHole(i,opt&&opt.midnight?{midnight:1}:null)); return {holes}; }

function surfaceAt(h,x,y){
  for(const z of h.haz) if(z.t==='water'&&dist(x,y,z.x,z.y)<=z.r) return 'water';
  if(dist(x,y,h.gx,h.L)<=h.gr) return 'green';
  for(const z of h.haz) if(z.t==='sand'&&dist(x,y,z.x,z.y)<=z.r) return 'sand';
  for(const z of h.haz) if(z.t==='tree'&&dist(x,y,z.x,z.y)<=z.r) return 'tree';
  if(y>=-2&&y<=h.L+h.gr&&Math.abs(x-h.fx(y))<=h.fw) return 'fairway';
  return 'rough';
}

/* ---------- shot math ---------- */
const newBall=h=>({x:0,y:0,lie:'tee',strokes:0,done:false,holed:false,pickup:false});
const capFor=(lie,power)=>(lie==='rough'?.85:lie==='sand'?.7:1)*(power?1.15:1);
function ringsFor(d,lie,power){
  let rin=(3.6+d*.05)/RS; if(lie==='sand') rin*=1.6; else if(lie==='rough') rin*=1.25; if(power) rin*=1.3;
  return {rin,rout:rin*2.4};
}
function dispR(R,tN){ const a=Math.abs(tN); return a<.3?R.rin:a<=1?R.rin+(R.rout-R.rin)*(a-.3)/.7:R.rout*(1+(a-1)*.7); }
const timingLabel=ms=>Math.abs(ms)<=22?'PURE':(ms<0?'EARLY ':'LATE ')+(ms>0?'+':'')+Math.round(ms)+' ms';

/* ball: {x,y,lie,strokes}; aim: {x,y}; tErrMs: click time minus ideal (ms) */
function playShot(h,ball,aim,power,tErrMs){
  const k=(n)=>rr(500+h.i,ball.strokes,n), ev=[];
  const tN=clamp(tErrMs/WINDOW_MS(),-3,3), label=timingLabel(tErrMs);
  ball.strokes++; const out={label,tN,events:ev,from:{x:ball.x,y:ball.y},putt:ball.lie==='green'};
  if(ball.lie==='green'){
    const d=Math.max(.3,dist(ball.x,ball.y,aim.x,aim.y)), ang=Math.atan2(aim.x-ball.x,aim.y-ball.y);
    const lineErr=gauss(1)*0.9*TS*Math.PI/180+tN*.02, pace=1+tN*.12*Math.min(1,TS)+gauss(2)*.07*TS;
    const dd=d*pace, fx=ball.x+Math.sin(ang+lineErr)*dd, fy=ball.y+Math.cos(ang+lineErr)*dd;
    const miss=dist(fx,fy,h.pin.x,h.pin.y), holeR=.4*RS;
    out.land=out.final={x:fx,y:fy}; out.carry=dd; out.surf='green';
    if(miss<=holeR){ out.holed=true; out.final={x:h.pin.x,y:h.pin.y}; ev.push('holed'); ball.holed=ball.done=true; ball.x=h.pin.x; ball.y=h.pin.y; }
    else { ball.x=fx; ball.y=fy; ball.lie=surfaceAt(h,fx,fy); out.surf=ball.lie; ev.push(miss<2?'lip':'miss');
      if(ball.lie==='green'&&miss<=GIMME&&ball.strokes<h.par+3){ ev.push('gimme'); ball.strokes++; ball.holed=ball.done=true; ball.x=h.pin.x; ball.y=h.pin.y; } }
  } else {
    let dx=aim.x-ball.x, dy=aim.y-ball.y, d=Math.hypot(dx,dy)||1;
    const club=pickClub(d/(power?1.15:1)), cap=Math.min(CLUBS[CLUBS.length-1][1]*capFor(ball.lie,power),1e9);
    if(d>cap){ dx*=cap/d; dy*=cap/d; d=cap; }
    out.club=club; out.aimDist=d;
    const ang=Math.atan2(dx,dy)+tN*5*Math.PI/180, carry=d*(1-.12*Math.max(0,Math.abs(tN)-1));
    const R=ringsFor(d,ball.lie,power); out.rings=R;
    let px=ball.x+Math.sin(ang)*carry+h.wind.x*WS*.012*carry, py=ball.y+Math.cos(ang)*carry+h.wind.y*WS*.012*carry;
    const rad=dispR(R,tN)*Math.sqrt(k(1)), th=k(2)*6.283; px+=Math.cos(th)*rad; py+=Math.sin(th)*rad;
    px=clamp(px,-70,70); py=clamp(py,-5,h.L+h.gr+20);
    out.carry=carry; out.land={x:px,y:py}; let s=surfaceAt(h,px,py);
    if(s==='tree'){ ev.push('tree'); px+=(k(3)-.5)*14; py+=(k(4)-.5)*14; px=clamp(px,-70,70); py=clamp(py,-5,h.L+h.gr+20); s=surfaceAt(h,px,py); if(s==='tree'||s==='water') {px=out.land.x;py=out.land.y-4;s='rough';} out.land={x:px,y:py}; }
    if(h.kacper&&s!=='water'&&dist(px,py,h.kacper.x,h.kacper.y)<16&&k(5)<.95){ // Kacper: 95% ridiculous lucky bounce toward the pin
      const nx=px+(h.pin.x-px)*.4, ny=py+(h.pin.y-py)*.4;
      if(surfaceAt(h,nx,ny)!=='water'){ ev.push('kacper'); px=nx; py=ny; s=surfaceAt(h,px,py); out.land={x:px,y:py}; } }
    out.surf=s;
    if(s==='water'){ ev.push('water'); ball.strokes++; out.final={x:ball.x,y:ball.y}; out.penalty=true; }
    else {
      const roll=carry*(s==='fairway'?.07:s==='green'?.05:s==='rough'?.015:0), ux=Math.sin(ang), uy=Math.cos(ang);
      let fx=px+ux*roll, fy=py+uy*roll; const fs=surfaceAt(h,fx,fy);
      if(fs==='water'||fs==='sand'||fs==='tree'){ fx=px; fy=py; }
      out.final={x:fx,y:fy}; ball.x=fx; ball.y=fy; ball.lie=surfaceAt(h,fx,fy); out.surf=ball.lie;
      if(s==='sand') ev.push('sand'); else if(s==='rough') ev.push('rough'); else if(s==='green') ev.push('green'); else ev.push('fairway');
      if(Math.abs(tN)<=.3) ev.push('pure');
      if(ball.lie==='green'&&dist(fx,fy,h.pin.x,h.pin.y)<=h.pin.cup) ev.push('close');
    }
  }
  if(!ball.done&&ball.strokes>=h.par+3){ ball.done=true; ball.pickup=true; ev.push('pickup'); }
  out.ball={x:ball.x,y:ball.y,lie:ball.lie,strokes:ball.strokes};
  return out;
}

/* ---------- scoring: Stableford ---------- */
function scoreOf(h,ball){
  const s=ball.holed?ball.strokes:h.par+3, d=s-h.par;
  if(ball.holed&&s===1) return {name:'ace',emoji:'💥',points:6};
  if(d<=-2) return {name:'eagle',emoji:'🦅',points:5};
  if(d===-1) return {name:'birdie',emoji:'🐦',points:3};
  if(d===0) return {name:'par',emoji:'🟩',points:2};
  if(d===1) return {name:'bogey',emoji:'🟨',points:1};
  return {name:ball.holed?'double':'pickup',emoji:'🟥',points:0};
}
const TIERS=[[-99,'Lost in the Woods, Emotionally'],[1,'Gloriously Mediocre'],[4,'Respectable Menace'],[7,'Certified Fairway Warlock'],[10,'Bad Mamajama'],[14,'Ascended Beyond the Clubhouse']];
const tierOf=s=>{let t=TIERS[0][1]; for(const [m,n] of TIERS) if(s>=m) t=n; return t;};
if(typeof module!=='undefined') module.exports={setDiff,makeDay,makeHole,newBall,playShot,scoreOf,surfaceAt,CLUBS,pickClub,capFor,ringsFor,setSeed:s=>{SEED=s},strHash,rr,WINDOW_MS,gauss};
