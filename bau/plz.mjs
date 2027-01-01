// Postleitzahlen mit Koordinaten und Bundesland aus GeoNames (CC BY 4.0, download.geonames.org/export/zip/DE.zip): node bau/plz.mjs DE.txt
import fs from 'fs';const S={};
for(const l of fs.readFileSync(process.argv[2],'utf8').split('\n')){const f=l.split('\t');if(!/^\d{5}$/.test(f[1])||!f[9])continue;const a=S[f[1]]??=[0,0,0,{}];a[0]+=+f[9];a[1]+=+f[10];a[2]++;if(f[4])a[3][f[4]]=(a[3][f[4]]||0)+1}
const o={};for(const k in S){const[a,b,n,l]=S[k];o[k]=[+(a/n).toFixed(3),+(b/n).toFixed(3),Object.entries(l).sort((x,y)=>y[1]-x[1])[0]?.[0]||'']}
fs.writeFileSync(new URL('../data/plz.json',import.meta.url),JSON.stringify(o));console.log(Object.keys(o).length,o['30159'],o['28195']);
