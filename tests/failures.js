const {PAGE,FILE}=require('./setup');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:860}});const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto(PAGE);
const ev=q=>p.evaluate(q),run=async(n,setup,cond)=>{await p.selectOption('#phase','6');await p.click('#act');await p.click('#act');await ev(setup);const r=await ev(`(()=>{let i=0;while(!a.crash&&!(${cond})&&i++<20000)tick(.02);draw();return[i,a.crash,msg,Math.round(alt()),Math.round(a.v),a.score]})()`);console.log(n,JSON.stringify(r))};
await run('autoland','0','a.landed');
await run('gear up','a.gear=false;a.gp=0','a.landed');
await run('no flare','a.ap=false','a.landed');
await run('go-around','for(let i=0;i<2500;i++)tick(.02);setLev(1)','alt()>2800');
await run('ga pitch','for(let i=0;i<2500;i++)tick(.02);setLev(1);a.pitch=14','alt()>2500');
await run('rollout no reverse','0','a.landed&&a.v<5');
await run('no brakes late R6','s.ab=0;s.arm=false','a.landed&&a.v<29');
console.log(await ev('[Math.round(-ils().al),(draw(),cur().id)]'));
for(const k of ['0','3','4.5','5']){await p.selectOption('#phase',k);await p.waitForTimeout(300);console.log(k,await p.textContent('#next'))}
await p.selectOption('#phase','6');await p.waitForTimeout(3500);await p.screenshot({path:'z.png',clip:{x:0,y:90,width:960,height:200}});
console.log('audio missing',await ev('STEPS.filter(x=>x.radio).flatMap(x=>x.radio.slice(2)).concat(CO.map(q=>q[1])).filter(q=>q&&!REC[q])'),e);await b.close()})()
