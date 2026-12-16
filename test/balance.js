// Bot plays many days at each level. Usage: node test/balance.js [timingSdMs]
const S=require('../src/sim.js'); const sd=+process.argv[2]||60;
function g(){ return (Math.random()+Math.random()+Math.random()-1.5)*2; }
for(const [lv,name] of [[0,'Easy'],[1,'Normal'],[2,'Hard']]){
  S.setDiff(lv); let holes=0,par=0,pts=0,sum=0,pick=0,water=0; const hist={};
  for(let day=0;day<400;day++){ const D=S.makeDay(S.strHash('golf'+day));
    for(const h of D.holes){ const b=S.newBall(h); let n=0;
      while(!b.done&&n++<12){ let ax=h.pin.x, ay=h.pin.y, ci=null;
        if(b.lie!=='green'){ const d=Math.hypot(ax-b.x,ay-b.y); ci=S.suggestClub(d,b.lie,false); const cap=S.clubCap(ci,b.lie,false); if(d>cap){ ax=b.x+(ax-b.x)*cap/d; ay=b.y+(ay-b.y)*cap/d; } }
        const r=S.playShot(h,b,{x:ax,y:ay},false,g()*sd,ci); if(r.penalty) water++; }
      const sc=S.scoreOf(h,b); holes++; pts+=sc.points; sum+=b.holed?b.strokes-h.par:3; if(b.holed&&b.strokes<=h.par) par++; hist[sc.name]=(hist[sc.name]||0)+1; } }
  console.log(name.padEnd(7),'par-or-better '+(100*par/holes).toFixed(0)+'%','avg pts '+(pts/holes).toFixed(2),'avg vs par '+(sum/holes).toFixed(2),'water/hole '+(water/holes).toFixed(2),JSON.stringify(hist));
}
