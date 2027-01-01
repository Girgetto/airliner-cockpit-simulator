const {PAGE,FILE}=require('./setup');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();for(const [w,h] of [[960,860],[390,800]]){const p=await b.newPage({viewport:{width:w,height:h}});const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto(PAGE);await p.selectOption('#phase','2');await p.click('#act');await p.waitForTimeout(400);
await p.keyboard.press('p');await p.evaluate('setLev(.25)');await p.keyboard.press('c');await p.waitForTimeout(2500);console.log(w,await p.evaluate('[docId,sub[docId],tabPause,a.v.toFixed(1),$("doc").scrollWidth<=$("doc").clientWidth]'));await p.screenshot({path:`tb${w}.png`});
if(w===960){await p.click('#tpause');const v=await p.evaluate('a.z');await p.waitForTimeout(600);console.log('paused',v===await p.evaluate('a.z'));await p.click('#tpause')}
await p.click('#tx');await p.waitForTimeout(600);console.log('closed, moving',await p.evaluate('a.v>0'),e);await p.close()}await b.close()})()
