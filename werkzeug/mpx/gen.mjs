import{pos}from'./pos.mjs';import fs from'fs';
// Ordner | Modell | weitere | Version (v) | Anzeigename | Datei | Bildseiten | Namensseiten | Hinweis
export const C=`shark|Multiplex Shark|||Shark|sv/13_
pilatus|Multiplex Pilatus PC-6|||Pilatus PC-6|sv/14_
stuntmaster|Multiplex Stuntmaster|||StuntMaster|sv/16_
funcub-xl|Multiplex FunCub XL|||FunCub XL|sv/17_
easyglider-4|Multiplex EasyGlider||4|EasyGlider 4|sv/18_
easystar-2|Multiplex EasyStar||II|EasyStar II|sv/46_
panda|Multiplex Panda|||Panda|sv/23_
easyglider-pro|Multiplex EasyGlider||PRO|EasyGlider PRO|sv/34_
funcopter-v2|Multiplex Funcopter V2|||FunCopter V2|sv/55_|1|1,2|liste
twinstar-2|Multiplex TwinStar 2|||TwinStar II|sv/32_
cularis|Multiplex Cularis|||Cularis|sv/33_
acromaster|Multiplex AcroMaster|||AcroMaster|sv/35_
parkmaster|Multiplex Parkmaster 3D|||ParkMaster 3D|sv/36_
blizzard|Multiplex BlizzaRD|||Blizzard|sv/37_
mentor|Multiplex Mentor|||Mentor|sv/38_
xeno|Multiplex XENO|||Xeno|sv/39_
funray|Multiplex FunRay|||FunRay|sv/4013_|3|3|liste
lentus|Multiplex Lentus|||Lentus|sv/4016_|1|1|liste
funcub-ng|Multiplex FunCub NG|||FunCub NG|sv/4081_
funcub|Multiplex FunCub|||FunCub|sv/40_
merlin|Multiplex Merlin|||Merlin|sv/41_
funjet-ultra|Multiplex FunJet Ultra|||FunJet Ultra|sv/42_
dogfighter|Multiplex Dogfighter|||DogFighter|sv/43_
solius|Multiplex Solius|||Solius|sv/44_
panda-sport|Multiplex Panda Sport|||Panda Sport|sv/45_
extra-330sc|Multiplex Extra 330SC|||Extra 330 SC|sv/47_
heron|Multiplex Heron|||Heron|sv/48_
rockstar|Multiplex Rockstar|||RockStar|sv/49_
pm-pro|Multiplex Parkmaster Pro|||ParkMaster PRO|sv/50_
twinstar-bl|Multiplex TwinStar BL|||TwinStar BL|sv/51_
tucan|Multiplex Tucan|||Tucan|sv/52_
funglider|Multiplex FunGlider|||FunGlider|sv/75_
razzor|Multiplex Razzor|||Razzor|sv/80_
extra-300s|Multiplex Extra 300S|||Extra 300 S|sv/83_
funracer|Multiplex FunRacer|||FunRacer|an/1-00519|17|16
alpina|Multiplex Alpina|||Alpina Carbotec|an/1-00672|9|9
antaris|Multiplex Antaris|||Antaris Carbotec|an/1-00674|9|9
acromaster-pro|Multiplex AcroMaster Pro|||AcroMaster Pro|an/1-00846|19|18
twinstar-nd|Multiplex TwinStar ND|||TwinStar ND|an/1-00912|51|50
funjet-2|Multiplex FunJet 2|||FunJet 2 und FunJet 2 Ultra|an/1-00981|31|30
racewulf|Multiplex RaceWulf|||RaceWulf|an/1-01771|17|16
funwing|Multiplex FunWing|||FunWing|an/1-01828|34|34
extra-330lx|Multiplex Extra 330LX|||Extra 330 LX|an/1-02114|17,20|17,20
funcub-xl-nd|Multiplex FunCub XL|||FunCub XL ND|an/1-02052|70,71|70,71
funman|Multiplex Funman|||FunMan|an/13266|29|29
minimag|Multiplex MiniMag|||MiniMag|an/bedienungsanleitung-minimag|30|30
gemini|Multiplex Gemini|||Gemini|an/bedienungsanleitung-gemini|39|39
twister|Multiplex Twister|||Twister|an/bedienungsanleitung-twister|30|30
easycub|Multiplex EasyCub|||EasyCub|an/bedienungsanleitung-easycub|42,43|42,43`.split('\n').map(l=>{const[d,model,models,v,n,f,bild,namen,art]=l.split('|');const[o,k]=f.split('/');return{art,d,model,v,n,f:o+'/'+fs.readdirSync(o).find(x=>x.endsWith('.pdf')&&(x.replace(/^\d{4}_/,'').startsWith(k)||x.startsWith(k))),bild:bild?.split(',').map(Number),namen:namen?.split(',').map(Number)}});
export const LAB=/^\(?\s*(?:FunJet(?: Ultra)? ?2?:?\s*|FunJet ULTRA 2:\s*)?#?\s*(1-0\d{4}|\d{1,2} ?\d{4})\)?(?:\s*\(?(?:x?\d+x?)?\)?\s*(?:St\.?|x\d+|\(x\d+\)|Stk\.?)?.*)?$/i;
const nrOf=t=>{const m=LAB.exec(t.trim());if(!m)return null;if(!/#|^\(?1-0/.test(t)&&!/^\d{2} \d{4}$|^\d{6}$/.test(t.trim()))return null;return m[1].replace(/ /g,'')};
export function drehen(p){const z=p.items.filter(i=>i.rot===-90).length;if(z<p.items.length*.6)return p;return{...p,b:p.h,h:p.b,dreh:1,items:p.items.filter(i=>i.rot===-90).map(i=>({...i,x:p.h-(i.y+i.h),y:i.x-i.h,rot:0}))}}
const kurz=t=>t.replace(/\s+/g,' ').split(/\s*\/\s+(?=[A-ZÄÖÜa-z])/)[0].split(' • ')[0].replace(/\s*[\/+]\s*$/,'').trim();
export async function lies(c){const P=(await pos(c.f)).map(drehen),L=new Map;for(const p of P)L.set(p,p.items.map(i=>({...i,nr:nrOf(i.t)})).filter(i=>i.nr));
 const tab=(p,i)=>p.items.filter(j=>j!==i&&j.x>i.x+i.w-2&&j.x-i.x-i.w<130&&Math.abs(j.y+j.h-i.y-i.h)<2.5&&!nrOf(j.t)&&/[A-Za-zäöü]{3}/.test(j.t)).sort((a,b)=>a.x-b.x)[0];
 const unt=(p,i)=>p.items.filter(j=>j.y>i.y+1&&j.y-i.y<Math.max(i.h,7)*2.3&&Math.abs(j.x-i.x)<26&&!nrOf(j.t)&&/[A-Za-zäöü]{3}/.test(j.t)).sort((a,b)=>a.y-b.y||a.x-b.x)[0];
 let B=c.bild?P.filter(p=>c.bild.includes(p.s)):null;if(!B){const g=P.filter(p=>new Set(L.get(p).map(i=>i.nr)).size>=4);B=g.length?[g[g.length-1]]:[]}
 const N=c.namen?P.filter(p=>c.namen.includes(p.s)):P.filter(p=>!B.includes(p)),names={},add=(nr,t)=>{t=t&&kurz(t);if(t&&t.length>2&&!names[nr])names[nr]=t};
 for(const p of N)if(!B.includes(p)||c.namen)for(const i of L.get(p)){const t=tab(p,i);if(t)add(i.nr,t.t)}
 const sheets=B.map(p=>{const spots=[];for(const i of L.get(p)){const u=unt(p,i),t=tab(p,i);if(u)add(i.nr,u.t);else if(t)add(i.nr,t.t);const e=u&&!/^x?\d/.test(u.t)?u:i;spots.push({nr:i.nr,a:Math.min(i.x,e.x)-2,b:i.y-1,c:Math.max(i.x+i.w,u?Math.min(u.x+u.w,i.x+Math.max(i.w*2.2,90)):0)+2,d:Math.max(i.y+i.h,e.y+e.h)+2.5})}return{p,spots}});
 return{names,sheets}}
