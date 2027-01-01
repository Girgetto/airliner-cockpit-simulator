const {PAGE,FILE}=require('./setup');
const {chromium}=require('playwright');const [w,h,tag]=[+process.argv[2],+process.argv[3],process.argv[4]];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:w,height:h}});const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(9000);await p.goto(PAGE);
const ev=s=>p.evaluate(s),W=m=>p.waitForTimeout(m),until=(q,t=120000)=>p.waitForFunction(q,null,{timeout:t,polling:20}),K=k=>p.keyboard.press(k);
const info=async n=>{console.log(tag,n,await p.textContent('#next'),JSON.stringify(await ev('[Math.round(a.x),Math.round(a.z),Math.round(a.h),Math.round(a.v),a.crash]')));await p.screenshot({path:`${tag}_${n}.png`})};
// keyboard-only bot: real key presses, pure pursuit on the yellow line
const drive=async(line,stop,lim=240)=>{const held=new Set(),set=async(k,on)=>{if(on&&!held.has(k)){held.add(k);await p.keyboard.down(k)}else if(!on&&held.has(k)){held.delete(k);await p.keyboard.up(k)}};
 const t0=Date.now();for(;;){const r=await ev(`(()=>{const L=${line},near=(x,z)=>{let b=[1e9,0,0];for(let i=0;i<L.length-1;i++){const p=L[i],q=L[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),f=clamp(((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/(l*l),0,1),D=Math.hypot(x-p[0]-f*(q[0]-p[0]),z-p[1]-f*(q[1]-p[1]));if(D<b[0])b=[D,i,f*l]}return b},n=near(a.x,a.z);let i=n[1],r=n[2]+28;for(;i<L.length-2;i++){const l=Math.hypot(L[i+1][0]-L[i][0],L[i+1][1]-L[i][1]);if(r<=l)break;r-=l}const l=Math.hypot(L[i+1][0]-L[i][0],L[i+1][1]-L[i][1]),f=Math.min(1,r/l),tx=L[i][0]+f*(L[i+1][0]-L[i][0]),tz=L[i][1]+f*(L[i+1][1]-L[i][1]);return{e:dif(Math.atan2(tx-a.x,tz-a.z)/rad,a.h),v:a.v,stop:!!(${stop}),c:a.crash}})()`);
  await set('ArrowLeft',r.e<-5);await set('ArrowRight',r.e>5);const want=r.stop?0:Math.abs(r.e)>12?8:18;await set(' ',r.v>want+2||r.stop);await ev(`a.lev=${r.v<want?.2:0}`);if(r.c||r.stop&&r.v<.5||Date.now()-t0>lim*1e3)break;await W(40)}
 await W(300);for(const k of[...held])await set(k,false)};
try{if(process.argv[5]==='1'){await p.selectOption('#phase','2');await K('Enter');await W(300);await K('p');await ev('window.T=TAXI');await W(200);
setTimeout(()=>info('turn').catch(()=>{}),15000);
await drive('T','a.x<-386');await W(400);await info('hold');await K('Enter');await drive('T','a.z>375&&step>=ix.line');await W(400);await info('line');
await K('Enter');await W(300);await K('Enter');for(let i=0;i<8;i++)await K('PageUp');await until('a.v>141');await p.keyboard.down('ArrowDown');await until('a.pitch>12');await p.keyboard.up('ArrowDown');await until('a.y>70');await K('g');await K('a');await K('r');await K('y');await K('w');console.log(await ev('[thr(),a.gear,a.ap,a.sHdg,a.sAlt,a.sSpd]'));
}else{await p.selectOption('#phase','6');await K('Enter');await K('Enter');await until('a.landed',200000);await K('x');console.log('rev',await ev('thr()'));await until('a.v<29');await K('0');await until('cur().id==="vacreq"');await K('Enter');
await ev('window.DRV=[L32(-ils().al,0),...[[1663,0],[1703,0],[1753,-9],[1813,-42],[1953,-147]].map(q=>L32(...q))]');await drive('DRV','ils().c<-95');await W(300);await info('exit');await K('p');await W(300);for(let i=0;i<4;i++)await K('Shift+F');await W(300);await info('end');
await K('o');console.log('view',await ev('view'));
// careless driving
await p.selectOption('#phase','2');await K('Enter');await K('p');await ev('a.lev=.3');await until('a.crash',60000);await info('crash')}}catch(e){console.log('FAIL',e.message.slice(0,300));await info('fail')}
console.log(tag,err);await b.close()})()
