// Suchfeld in den Treffern und seitenweises Aufklappen der Gruppen
import {spawn} from 'child_process';import fs from 'fs';import os from 'os';import path from 'path';
const sl=ms=>new Promise(r=>setTimeout(r,ms)),prof=fs.mkdtempSync(path.join(os.tmpdir(),'rcui-')),D=path.dirname(process.argv[1]);
const c=spawn((process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'C:/Program Files/Google/Chrome/Application/chrome.exe'),['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','--window-size=1280,900','about:blank'],{stdio:'ignore'});let T;
for(let i=0;i<40&&!T;i++){await sl(300);try{const p=fs.readFileSync(prof+'/DevToolsActivePort','utf8').split('\n')[0];T=(await(await fetch('http://127.0.0.1:'+p+'/json')).json()).find(x=>x.type=='page')}catch{}}
const ws=new WebSocket(T.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let n=0;const P={},log=[];ws.onmessage=e=>{const m=JSON.parse(e.data);P[m.id]?.(m.result||m);if(m.method=='Runtime.exceptionThrown')log.push(m.params.exceptionDetails.exception?.description);if(m.method=='Log.entryAdded'&&m.params.entry.level=='error'&&!/ERR_|Failed to load/.test(m.params.entry.text))log.push(m.params.entry.text)};
const S=(method,params={})=>new Promise(r=>{P[++n]=r;ws.send(JSON.stringify({id:n,method,params}))}),da=async()=>{for(let i=0;i<60;i++){const r=await S('Runtime.evaluate',{expression:"location.protocol==='about:'||document.readyState==='complete'&&typeof WACHT!=='undefined'&&typeof LISTE!=='undefined'",returnByValue:true});if(r.result?.value)return;await new Promise(r=>setTimeout(r,250))}log.push('Seite nicht geladen')},ev=async x=>{await da();const r=await S('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)log.push('ev '+r.exceptionDetails.exception?.description);return r.result?.value};
const shot=async f=>{const p=await S('Page.captureScreenshot',{format:'jpeg',quality:70});fs.writeFileSync(D+'/'+f+'.jpg',Buffer.from(p.data,'base64'))};
const size=(w,h)=>S('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<600});
const done=async()=>{for(let i=0;i<75&&await ev('cur.run');i++)await sl(700)};
await S('Runtime.enable');await S('Log.enable');await S('Page.enable');await size(1280,900);
await S('Page.navigate',{url:'http://localhost:8711/'});for(let i=0;i<80&&!(await ev("document.readyState==='complete'&&location.protocol==='http:'&&typeof $==='function'"));i++)await sl(250);await sl(1000);
const [Q,NR,F]=process.argv.slice(2);let t=Date.now();const until=async(x,s=45)=>{for(let i=0;i<s*4&&!await ev(x);i++)await sl(250);return Math.round((Date.now()-t)/100)/10+'s'};
let bad=0;const pr=(n,x)=>{if(!x){bad++;console.log('!!',n)}};
await ev("$('q').value='traxxas slash';document.querySelector('.go').click()");await until("!cur.run",50);await sl(600);
const G="[...document.querySelectorAll('.grp')].find(g=>/^Chassis/.test(g.innerText))",N="+"+G+".querySelector('h3 small').textContent.match(/\\d+/)[0]",K=G+".querySelectorAll('.card').length",B=t=>"[..."+G+".querySelectorAll('button')].find(b=>/"+t+"/.test(b.textContent))?.click()";
const gz=await ev(N);pr('zuerst 4',await ev(K)===4);await ev(B('zeigen'));await sl(300);pr('dann 64',await ev(K)===64);let r=0;while(await ev(K)<gz&&r++<40){await ev(B('Weitere|letzten'));await sl(150)}console.log('Gruppe',gz,'gezeigt',await ev(K));pr('alle erreichbar',await ev(K)===gz);await ev(B('Weniger'));await sl(300);pr('wieder 4',await ev(K)===4);
const F2=async w=>{await ev("$('fil').value="+JSON.stringify(w)+";$('fil').oninput()");await sl(500);return ev("$('sum').textContent")};
console.log(await F2('querlenker'));pr('nur Querlenker',await ev("[...document.querySelectorAll('.grp .card')].length>0&&[...document.querySelectorAll('.grp .card')].every(c=>/querlenker|\\barms?\\b|schwing/i.test(c.innerText))"));await shot('ui4');
console.log(await F2('Dämpfer vorne'));pr('zwei Woerter',await ev("document.querySelectorAll('.grp .card').length>0"));console.log(await F2('xyzgibtsnicht'));pr('Hinweis',await ev("/Kein Treffer/.test($('sum').textContent)&&!$('filz').hidden"));
await F2('');await ev("$('fil').scrollIntoView({block:'center'})");await sl(300);await shot('ui5');await size(390,844);await sl(300);pr('Breite',await ev('document.documentElement.scrollWidth')===390);
console.log(bad?bad+' Fehler':'Filter ok');
console.log('Fehler:',log.length?log:'keine');await S('Browser.close');await sl(600);try{fs.rmSync(prof,{recursive:true,force:true})}catch{}process.exit(bad||log.length?1:0);
