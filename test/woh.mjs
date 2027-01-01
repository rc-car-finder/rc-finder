import * as w from '../woh.mjs';let bad=0;const no=(...a)=>{bad++;console.log('!!',...a)},T=q=>w.local(q);const n=Object.keys(w.load()?.items||{}).length;if(n<4000)no('Verzeichnis',n);
for(const[q,m]of[['align t-rex 700',60],['sab goblin 380',60],['sab raw 420',70],['mikado logo 600',80],['blade 180 cfx',5]])if(T(q).length<m)no(q,T(q).length);if(T('traxxas slash').length)no('Slash');
const k=T('H70121');if(k.length!==1||!/T-Rex 700/.test(k[0].desc)||T('align t-rex 700').find(i=>i.id==='H70121')?.rub!=='Align T-Rex 700'||!(k[0].price>0))no('H70121',k);
if(T('align t-rex 700').some(i=>i.rub&&!/700/.test(i.rub)))no('Rubrik');if(w.modell('heli-ersatzteile/ersatzteile-align/t-rex-700/')!=='Align T-Rex 700'||w.modell('heli-ersatzteile/hirobo/0412/')!=='Hirobo')no('modell');
const V=Object.values(w.load().items);if(V.filter(i=>i.l==='nicht mehr lieferbar'&&i.s).length)no('Bestand');if(V.filter(i=>i.p==null).length>n/20)no('ohne Preis',V.filter(i=>i.p==null).length);
await w.fresh('align t-rex 700',()=>no('zu frueh neu geladen'));console.log(bad?bad+' Fehler':'World of Heli ok '+n+', lieferbar '+V.filter(i=>i.s===1).length);process.exit(bad?1:0);
