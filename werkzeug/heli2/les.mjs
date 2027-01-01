// liest Blaetter mit Nummernkreisen + Teileliste (Blade, SAB) und Kachelseiten (SAB, OMP)
import{pos}from'../mpx/pos.mjs';
const NR=/^(?:(\d{1,3}|[A-Z])\s+)?((?:BLH|EFL[A-Z]?|SPM[A-Z]*|OSHM|HC?|HA)-?\d{2,}[A-Z0-9-]*|SPM[A-Z]{2,}-?)$/;
const ord=L=>L.sort((a,b)=>Math.abs(a.y-b.y)>3?a.y-b.y:a.x-b.x);
const text=L=>{let s='',y=null;for(const i of ord(L)){const nl=y!==null&&Math.abs(i.y-y)>3;s+=(s&&!(nl&&/[a-zäöüß]-$/.test(s)&&/^[a-z]/.test(i.t))&&!/^[-‐]$/.test(i.t)&&!/[a-zäöü]-$/.test(s)?' ':'')+i.t;if(nl&&/[a-zäöüß]-[a-zäöü]/.test(s))s=s.replace(/([a-zäöüß])-([a-zäöü][^-]*)$/,'$1$2');y=i.y}return s.replace(/\s+/g,' ').trim()};
const modus=(L,a,b)=>{const c={};for(const i of L)if(i.x>a&&i.x<=b)c[Math.round(i.x)]=(c[Math.round(i.x)]||0)+1;const e=Object.entries(c).sort((x,y)=>y[1]-x[1])[0];return e?+e[0]:null};
export function liste(p){ // -> [{pos,nr,n,de}] + Tabellenbereich
 const I=p.items.slice(),r=[];const kopf=I.filter(i=>/^(Part #|Teil #|Teile-Nr\.|COD|Code|Part)$/i.test(i.t.trim())).map(k=>({x:k.x,y:k.y}));if(!kopf.length)return{rows:[],box:null};
 // manche Zeilen: "10 BLH4108" ; "BLH5201-" "XX"
 const nrs=[];for(const i of I){const m=i.t.trim().match(NR);if(!m)continue;let nr=m[2],pos=m[1];if(/^SPM[A-Z]+-?$/.test(nr)||/-$/.test(nr)){const q=I.find(j=>j!==i&&(Math.abs(j.y-i.y)<3&&j.x>i.x&&j.x-i.x<75||j.y-i.y>5&&j.y-i.y<13&&Math.abs(j.x-i.x)<3)&&/^-?[A-Z0-9]{3,}$/.test(j.t)&&/\d/.test(j.t));const bi=I.find(j=>j!==i&&/^[-‐]$/.test(j.t)&&Math.abs(j.y-i.y)<3&&j.x>i.x&&j.x-i.x<45);if(!q)continue;nr=nr.replace(/-$/,'')+(bi||/-$/.test(m[2])?'-':'')+q.t.replace(/^-/,'');q.weg=1;if(bi)bi.weg=1}
  nrs.push({i,nr,pos,x:i.x,y:i.y})}
 const en=I.find(i=>i.t==='English'),de=I.find(i=>i.t==='Deutsch'),fr=I.find(i=>/^Fran.ais$/.test(i.t));
 const ds=de&&modus(I,en.x,de.x),fs=fr&&modus(I,de.x,fr.x);
 const xs=[...new Set(nrs.map(n=>Math.round(n.x)))];
 for(const n of nrs){if(!n.pos){const q=I.filter(j=>/^(\d{1,3}|[A-Z])$/.test(j.t.trim())&&j.x<n.x&&n.x-j.x<32&&Math.abs(j.y-n.y)<7).sort((a,b)=>b.x-a.x)[0];if(q){n.pos=q.t.trim();n.px=q.x;q.weg=1}}else n.px=n.x}
 for(const n of nrs)if(n.pos&&n.px!==undefined&&!n.i.t.includes(' ')){const d=nrs.filter(m=>m.px!==undefined&&Math.abs(m.x-n.x)<28).map(m=>m.x-m.px).sort((a,b)=>a-b),md=d[d.length>>1];if(d.length>4&&Math.abs(n.x-n.px-md)>9||nrs.filter(m=>Math.abs(m.x-n.x)<28).length>5&&d.length<3){n.pos=undefined;n.px=undefined}}
 for(const n of nrs){const sp=nrs.filter(m=>Math.abs(m.x-n.x)<28).sort((a,b)=>a.y-b.y),k=sp.indexOf(n),o=sp[k-1],u=sp[k+1],y0=o?(o.y+n.y)/2:n.y-14,y1=u?Math.min((u.y+n.y)/2,n.y+20):n.y+16;
  const rechts=Math.min(...nrs.filter(m=>m.x>n.x+90).map(m=>(m.px??m.x)-3),...kopf.filter(m=>m.x>n.x+90).map(m=>m.x-20),1e9);
  const Z=I.filter(j=>j!==n.i&&!j.weg&&j.x>n.x+15&&j.x<rechts&&j.y>=y0-1&&j.y<y1-1);
  const E=ds?Z.filter(j=>j.x<ds-3):Z,D=ds?Z.filter(j=>j.x>=ds-3&&(!fs||j.x<fs-3)):[];
  r.push({pos:n.pos,nr:n.nr,n:text(E),de:text(D),y:n.y,x:n.px??n.x})}
 return{rows:r,box:{x:Math.min(...r.map(q=>q.x),...kopf.map(k=>k.x))-4,y:Math.min(...kopf.map(k=>k.y))-3,k:kopf}}}
export function kreise(p,map,box){const r=[];for(const i of p.items){const t=i.t.trim();if(!map.has(t))continue;if(box&&(box.eng?box.k.some(h=>i.y>=h.y-3&&i.x>=h.x-22&&i.x<h.x+190)||i.x<20:i.y>=box.y&&i.x>=box.x))continue;if(i.y>p.h-60&&(Math.abs(i.x+i.w/2-p.b/2)<14))continue;
 const g=Math.max(15*p.b/420*.8,i.w+7,12);r.push({nr:map.get(t),x:(i.x+i.w/2-g/2)/p.b,y:(i.y+i.h*.55-g/2)/p.h,w:g/p.b,h:g/p.h})}return r}
export{pos,text,ord};
// Kachelseiten: jede Kachel hat eine Teilenummer links oben -> Feld und Name
export function kacheln(p,re,art){const T=[];for(const i of p.items){const m=i.t.match(re);if(!m)continue;const x=i.x+(m.index/i.t.length)*i.w;if(T.some(t=>t.nr===m[1]&&Math.abs(t.y-i.y)<14&&Math.abs(t.x-x)<70))continue;T.push({nr:m[1],x,y:i.y,i})}
 for(const t of T){const re2=T.filter(q=>q!==t&&Math.abs(q.y-t.y)<12&&q.x>t.x+25).sort((a,b)=>a.x-b.x)[0];t.r=re2?re2.x:null}
 return T}
