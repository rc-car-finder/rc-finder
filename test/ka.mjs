import * as ka from '../ka.mjs';let bad=0;const no=(...a)=>{bad++;console.log('!!',...a)};
if(Math.abs(ka.km('30159','20095')-132)>3)no('km');if(ka.km('30159','00000')!==null)no('unbekannte PLZ');if(ka.lands('30159',100)[0]!=='NI')no('Land');if(ka.lands('80331',30).join()!=='BY')no('Bayern');
const P={plz:'30159',km:'100',ship:1},I=()=>[{plz:'30159'},{plz:'80331'},{plz:'80331',canShip:true},{plz:'31134',canShip:true},{}];
if(ka.pick(I(),P,true).length!==3)no('Umkreis mit Versand');if(ka.pick(I(),{...P,ship:0},true).length!==2)no('nur Umkreis');if(ka.pick(I(),{ship:1},false).length!==2)no('nur Versand');if(ka.pick(I(),{ship:0},false).length!==5)no('alles');
for(const j of [...ka.jobs('a-b',P,true),...ka.jobs('a-b',{ship:1},false)])if(/versand_s|preis:|suchanfrage|r\d+$/.test(j.url)||j.more>5)no(j.url);if(ka.jobs('',P,true).length)no('leer');
console.log(bad?bad+' Fehler':'Kleinanzeigen ok');process.exit(bad?1:0);
