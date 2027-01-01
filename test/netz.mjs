// Verbindungsabbruch: genau ein zweiter Versuch; HTTP-Fehler und Zeitueberschreitung: keiner
import http from 'http';import { hol } from '../netz.mjs';let n=0,bad=0;const pr=(t,x)=>{if(!x){bad++;console.log('!!',t)}};
const s=http.createServer((q,r)=>{n++;if(q.url==='/ab1'&&n===1||q.url==='/ab')return q.socket.destroy();if(q.url==='/403'){r.statusCode=403;return r.end()}if(q.url==='/lahm')return;r.end('ok')});await new Promise(r=>s.listen(0,'127.0.0.1',r));const U='http://127.0.0.1:'+s.address().port;
pr('zweiter Versuch',await(await hol(U+'/ab1',2000,20)).text()==='ok'&&n===2);n=0;pr('dann Fehler',await hol(U+'/ab',2000,20).then(()=>0,()=>1)&&n===2);n=0;pr('403 nur einmal',(await hol(U+'/403',2000,20)).status===403&&n===1);n=0;pr('Zeit nur einmal',await hol(U+'/lahm',300,20).then(()=>0,()=>1)&&n===1);
s.closeAllConnections();s.close();console.log(bad?bad+' Fehler':'Netz ok');process.exitCode=bad?1:0;
