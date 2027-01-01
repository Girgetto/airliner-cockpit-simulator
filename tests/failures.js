const {PAGE,FILE,check,noErrors}=require('./setup');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:860}});const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto(PAGE);
const ev=q=>p.evaluate(q),run=async(n,setup,cond)=>{await p.selectOption('#phase','6');await p.click('#act');await p.click('#act');await ev(setup);const r=await ev(`(()=>{let i=0;while(!a.crash&&!(${cond})&&i++<20000)tick(.02);draw();return[i,a.crash,msg,Math.round(alt()),Math.round(a.v),a.score]})()`);console.log(n,JSON.stringify(r));return{crash:r[1],msg:r[2],alt:r[3],v:r[4],score:r[5],pts:+(/Score (\d+)/.exec(r[5])||[])[1]}};let r;
r=await run('autoland','0','a.landed');check('autoland scores 90 or more',!r.crash&&r.pts>=90,r);
r=await run('gear up','a.gear=false;a.gp=0','a.landed');check('landing with the gear up is a crash',r.crash&&/gear/.test(r.msg),r);
r=await run('no flare','a.ap=false','a.landed');check('landing without a flare is survivable but scores under 80',!r.crash&&r.pts<80,r);
r=await run('go-around','for(let i=0;i<2500;i++)tick(.02);setLev(1)','alt()>2800');check('go-around climbs away',!r.crash&&/^Go-around/.test(r.msg)&&r.alt>2700,r);
r=await run('ga pitch','for(let i=0;i<2500;i++)tick(.02);setLev(1);a.pitch=14','alt()>2500');check('go-around from a high nose climbs away',!r.crash&&/^Go-around/.test(r.msg)&&r.alt>2400,r);
r=await run('rollout no reverse','0','a.landed&&a.v<5');check('stops on the runway without reverse',!r.crash&&r.v<=5,r);
r=await run('no brakes late R6','s.ab=0;s.arm=false','a.landed&&a.v<29');
{const q=await ev('[Math.round(-ils().al),(draw(),cur().id),LN]');check('without brakes it slows down before the end of the runway',!r.crash&&r.v<=29&&q[0]<q[2],[r,q])}
for(const [k,x] of [['0',/Batteries 1 and 2/],['3',/takeoff clearance/],['4.5',/weather at Barcelona/],['5',/approach controller/]]){await p.selectOption('#phase',k);await p.waitForTimeout(300);const q=await p.textContent('#next');check('phase '+k+' starts at its first step',x.test(q),q)}
await p.selectOption('#phase','6');await p.waitForTimeout(3500);await p.screenshot({path:'z.png',clip:{x:0,y:90,width:960,height:200}});
{const m=await ev('STEPS.filter(x=>x.radio).flatMap(x=>x.radio.slice(2)).concat(CO.map(q=>q[1])).filter(q=>q&&!REC[q])');check('every radio line and callout is recorded',!m.length,m)}noErrors(e);await b.close()})()
