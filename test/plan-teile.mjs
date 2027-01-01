// Regeln ohne Netz: node test/plan-teile.mjs
import {place,key,german} from '../plan.mjs';let bad=0;const eq=(n,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b)){bad++;console.log('FEHLER',n,JSON.stringify(a),'soll',JSON.stringify(b))}};
eq('key',['ARA-1505','AR330656','ARA330656','ARAC9711','TRA-5525','6845x','LOS-1805'].map(key),['AR1505','AR330656','AR330656','ARC9711','5525','6845X','LOS1805']);
const K=new Map([['5525',''],['1747R',''],['AR330656',''],['9037-GRAY','']]),nr=(t,all=new Map())=>place('1000 1000 0\n'+t,K,all).spots.map(x=>x.nr);
eq('treffer',nr('10 10 40 10 5525\n10 30 40 10 3x12\n10 50 60 10 ARA330656'),['5525','AR330656']);eq('verlesen',nr('10 10 40 10 552S'),['5525']);eq('geteilt',nr('10 10 40 10 ARA3\n52 10 40 10 30656'),['AR330656']);eq('fremd',nr('10 10 40 10 5526'),[]);eq('sonder',nr('10 10 40 10 5526',new Map([['5526','']])),['5526']);
const p=place('1000 1000 1\n100 100 0 0 5525',K,new Map()).spots[0];eq('gedreht',[Math.round(p.x*1000),Math.round(p.y*1000)],[107,93]);eq('deutsch',german('heavy duty front suspension arms 2pcs'),'Verstärkt Querlenker vorne (2 Stück)');
console.log(bad?bad+' Fehler':'Zeichnung ok');process.exit(bad?1:0);
