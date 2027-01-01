import fs from'fs';import path from'path';import{pos,liste,kreise,text}from'./les.mjs';import{posOcr}from'./oc.mjs';import{de}from'./wort.mjs';import{C}from'./conf.mjs';
const ZIEL='../../data/',nur=process.argv.slice(2),jobs=[];const r4=x=>Math.round(x*1e4)/1e4;
const KAP=[[/frame/i,'Rahmen'],[/transmission|drive/i,'Antrieb'],[/head/i,'Rotorkopf'],[/tail/i,'Heck'],[/engine|motor/i,'Motor'],[/boom/i,'Heckrohr']];
let nr=3060;for(const c of C){const id=String(c.id||nr);nr++;if(nur.length&&!nur.includes(c.d))continue;
 const D=c.zeich||[],L=c.liste||[],K=c.kachel||[],P=c.ocr?posOcr(c.ocr,K,c.bh[0],c.bh[1]):c.art==='txt'?[]:await pos(c.f,i=>D.includes(i)||L.includes(i)||K.includes(i)),B=s=>P.find(p=>p.s===s),names={},sheets=[],alle=new Set();
 // Kacheln
 const kach=[];for(const s of K){const p=B(s),T=[];const re=c.art==='sab'?/^\s*[\[(](H[A-Z]?\d{3,4}[A-Z0-9-]*?)[\])]/:/(OSHM\w{4,7})/;
  for(const i of p.items){const m=i.t.match(re);if(!m)continue;const x=i.x+(m.index/i.t.length)*i.w;if(T.some(t=>Math.abs(t.y-i.y)<14&&Math.abs(t.x-x)<60))continue;T.push({nr:m[1],x,y:i.y})}
  if(!T.length){console.log('leer',c.d,s);continue}
  const mo=p.items.filter(i=>/^Model:?/.test(i.t));for(const t of T){const m=mo.filter(i=>Math.abs(i.y-t.y)<9&&i.x<=t.x+2&&t.x-i.x<40).sort((a,b)=>b.x-a.x)[0];t.l=c.art==='sab'?t.x-3:c.kl||c.nl?t.x-(c.kl||c.nl):(m?m.x-3:t.x-25);t.o=c.art==='sab'?t.y-(/^H[CA]/.test(t.nr)?5:14):c.kl?t.y-6:t.y-9}
  const breit=[];for(const t of T){const re2=T.filter(q=>q!==t&&Math.abs(q.y-t.y)<14&&q.l>t.l+25).sort((a,b)=>a.l-b.l)[0];if(re2){t.r=re2.l;breit.push(t.r-t.l)}}const mb=breit.sort((a,b)=>a-b)[breit.length>>1]||p.b/4;
  const ys=[...new Set(T.map(t=>Math.round(t.o)))].sort((a,b)=>a-b),hs=[];for(const t of T){const w=t.r||t.l+mb,u=T.filter(q=>q.o>t.o+25&&q.l<w-5&&(q.r||q.l+mb)>t.l+5).sort((a,b)=>a.o-b.o)[0];if(u){t.u=u.o;hs.push(t.u-t.o)}}const mh=hs.sort((a,b)=>a-b)[hs.length>>1]||p.h/5;
  const maxr=p.b-Math.min(...T.map(t=>t.l));for(const t of T){t.r??=(c.art==='sab'?maxr:Math.min(t.l+mb,p.b));t.u??=Math.min(t.o+mh,p.h*.965);
   const I=p.items.filter(i=>i.x>=t.l-1&&i.x<t.r-3&&i.y>=t.o-3&&i.y<t.u-(c.kl?-2:3));let n='';
   if(c.art==='sab'){const o=I.filter(i=>i.y<t.y-3&&i.y>t.y-15);n=/^H[CA]/.test(t.nr)?'':text(o.filter(i=>!/^- ?\d/.test(i.t)));if(!/[A-Za-z]{3}/.test(n)){const z=I.filter(i=>i.y>t.y+3).sort((a,b)=>a.y-b.y||a.x-b.x),e=z.findIndex(i=>/^- ?\d+ ?x/i.test(i.t));if(e>=0){const f=z[e],nx=z.find(i=>i.y>f.y+4&&/^- ?\d+ ?x/i.test(i.t));n=text(z.filter(i=>i.y>=f.y-3&&i.y<Math.min(nx?nx.y-3:1e9,f.y+22))).replace(/^- ?(\d+) ?x ?(.*?)\.?$/i,'$2 ($1)')}}}
   else if(c.nm)n=text(I.filter(i=>i.y>t.y+5&&i.y<t.y+17&&/[A-Za-z]{2}/.test(i.t)&&!/^OSHM|Number/.test(i.t))).replace(/^P\w+ ?name: ?/i,'');else if(c.kl){n=text(I.filter(i=>i.y>t.y+5&&/[A-Za-z]{3}/.test(i.t)&&!/OSHM|Numb|Page/.test(i.t)).sort((a,b)=>Math.round((a.x-b.x)/60)||a.y-b.y).slice(0,1)).replace(/\s*\([×xX]? ?\d.*$/,'').replace(/\s*\(\d+-\w+\).*/,'')}
   else{const q=I.find(i=>/Product name/i.test(i.t));if(q)n=text(I.filter(i=>Math.abs(i.y-q.y)<3.2&&i.x>=q.x-1&&!/[\u3000-\u9fff]{2}/.test(i.t))).replace(/.*Product name ?: ?/i,'')}
   if(n&&(!names[t.nr]||names[t.nr].length<3))names[t.nr]=n;t.n=n}
  kach.push({s,p,T})}
 const verk=new Set(Object.keys(names));
 // Zeichnung + Liste
 const box={},rows=[];for(const s of L){const l=liste(B(s));if(c.b==='blade')l.rows=l.rows.filter(q=>!/^H/.test(q.nr));box[s]=l.box;if(c.eng&&l.box)l.box.eng=1;l.rows.forEach(q=>rows.push({...q,s}))}
 const echt=n=>{if(c.art!=='sab')return n;if(verk.has(n+'-S'))return n+'-S';return n};
 for(const q of rows){q.nr=echt(q.nr);if(!q.pos&&/\b(RTF|BNF|ARF|Basic)\b\W*$/.test(q.n)){q.weg=1;continue}let n=q.de?q.de.replace(/^(?:BLADE?|Blade) (?:[\d\/xSCFX ]+: ?)?/i,'').replace(/^[\w\/ ]*(?:CFX|CP X|S\d?): /,'').replace(/\s*[:.]\s*[^:.]*(?:CFX|B4[05]0|B500|330|360|300|700|Fusion|InFusion|Nano|mCP|120).*$/,'').replace(/ (?:B450|B400|330X|330S|360 ?CFX)\b.*$/,''):c.deutsch?q.n:de(c.art==='sab'?q.n.replace(/ \d+( Page.*)?$/,''):q.n);n=n.replace(/^Beschreibung /,'').replace(/\s*[®™]/g,'').trim();if(n&&!(q.nr in names&&c.art==='sab'))names[q.nr]=n;q.name=1}
 const gl=rows.filter(q=>!q.weg),jeS=c.art==='sab';const gem=new Map();if(!jeS)for(const q of gl)if(q.pos&&!gem.has(q.pos))gem.set(q.pos,q.nr);
 const Z=[];for(const s of D){const p=B(s),map=jeS?new Map(gl.filter(q=>q.s===s&&q.pos).map(q=>[q.pos,q.nr])):gem;let sp=kreise(p,map,box[s]);if(c.ab)sp=sp.filter(k=>k.y>=c.ab);if(!sp.length){console.log('ohne Kreise',c.d,s);continue}
  const ti=p.items.map(i=>i.t).join(' ').match(/Exploded view,? *([A-Za-z ]+)/i),kap=jeS&&KAP.find(k=>ti&&k[0].test(ti[1]))||jeS&&KAP.find(k=>k[0].test((p.items.map(i=>i.t).join(' ').match(/([A-Z]{4,} (?:SYSTEM|ASSEMBLY|FRAME))/)||[])[1]||''));Z.push({s,p,sp,n:kap&&kap[1],teile:jeS?gl.filter(q=>q.s===s).map(q=>q.nr):sp.map(q=>q.nr)})}
 if(!jeS&&Z.length){const da=new Set(Z.flatMap(z=>z.teile));Z[Z.length-1].teile.push(...gl.map(q=>q.nr).filter(n=>!da.has(n)))}
 const ord=(a,b)=>a.localeCompare(b,'de',{numeric:true});
 Z.forEach((z,i)=>{const y0=c.ab||0,h=1-y0;sheets.push({id:String(z.s),n:(z.n||(Z.length>1?`Zeichnung ${i+1} von ${Z.length}`:'Ganzer Hubschrauber')),ratio:r4(z.p.b/(z.p.h*h)),spots:z.sp.map(q=>({nr:q.nr,x:r4(q.x),y:r4((q.y-y0)/h),w:r4(q.w),h:r4(q.h/h)})),parts:[...new Set(z.teile)].sort(ord)})});
 kach.forEach((k,i)=>sheets.push({id:String(k.s),n:`${Z.length?'Ersatzteile zum Kaufen':'Ersatzteile'} ${i+1}`,ratio:r4(k.p.b/k.p.h),spots:k.T.map(t=>({nr:t.nr,x:r4(Math.max(0,t.l/k.p.b)),y:r4(t.o/k.p.h),w:r4((Math.min(t.r,k.p.b)-Math.max(0,t.l))/k.p.b),h:r4((t.u-t.o)/k.p.h)})),parts:[...new Set(k.T.map(t=>t.nr))].sort(ord)}));
for(const n in c.fest||{})names[n]=c.fest[n];if(c.art==='txt'){const p0=await pos(c.f);for(const p of p0){const T=[],I=p.items;for(const i of I){const m=i.t.trim().match(/^(TR\d{2,3}-?\d{2,4}[A-Z]{0,2}\d?)\b[\s:.-]*(.*)$/);if(!m)continue;const w=[i];let e=i;for(let k=0;k<2;k++){const q=I.find(j=>!w.includes(j)&&Math.abs(j.x-i.x)<4&&j.y-e.y>4&&j.y-e.y<14&&!/^TR\d/.test(j.t.trim())&&!/^\d ?[*x]/.test(j.t));if(!q)break;w.push(q);e=q}
   const x=Math.max(0,i.x-3),y=i.y-3;T.push({nr:m[1],x,y,w:Math.max(...w.map(q=>q.w))+6,h:e.y+e.h-i.y+6});const n=(m[2]+' '+w.slice(1).map(q=>q.t).join(' ')).trim();if(n&&!names[m[1]])names[m[1]]=n.replace(/\s*[(,.;].*$/,'')}
  if(new Set(T.map(t=>t.nr)).size>=2)sheets.push({id:String(p.s),n:'Seite '+p.s,ratio:r4(p.b/p.h),spots:T.map(t=>({nr:t.nr,x:r4(t.x/p.b),y:r4(t.y/p.h),w:r4(t.w/p.b),h:r4(t.h/p.h)})),parts:[...new Set(T.map(t=>t.nr))].sort(ord)})}}
const uebers=c.art==="txt"?Object.keys(names):c.art?[...verk]:[];for(const n of uebers)names[n]=de(names[n]);for(const s of sheets)for(const n of s.parts){alle.add(n);if(!names[n])names[n]=''}for(const n in names)if(!alle.has(n))delete names[n];
 const dir=ZIEL+c.d;fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/plan.json',JSON.stringify({brand:c.b,id,model:c.m,models:c.ms||[],n:c.n,...(c.v?{v:c.v}:{}),src:c.src,url:c.url,note:c.note||'',names,alt:{},kin:[],shop:{},sheets}));for(const s of sheets)jobs.push([path.resolve(c.f),`${dir}/${s.id}.png`,+s.id,0,c.ab||0]);
 console.log(c.d,id,'Blätter',sheets.length,'Teile',alle.size,'Felder',sheets.map(s=>s.spots.length).join('+'),'ohne Name',[...alle].filter(n=>!names[n]).slice(0,8).join(' ')||'-')}
const alt=nur.length&&fs.existsSync('jobs.json')?JSON.parse(fs.readFileSync('jobs.json')).filter(j=>!jobs.some(k=>k[1]===j[1])):[];fs.writeFileSync('jobs.json',JSON.stringify(nur.length?jobs:jobs));
