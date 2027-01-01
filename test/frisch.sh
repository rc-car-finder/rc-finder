# Testserver auf 8711 neu starten (nur den eigenen)
if [ "$(uname)" = Darwin ]; then N=node; for p in $(lsof -ti tcp:8711 -s tcp:listen); do ps -o command= -p "$p" | grep -q "server.mjs" && kill "$p"; done
else N=./node.exe; [ -f $N ] || N=node
powershell.exe -NoProfile -Command '$c=Get-NetTCPConnection -LocalPort 8711 -State Listen -ErrorAction SilentlyContinue; if($c){$x=Get-Process -Id $c.OwningProcess; if($x.Path -like "*\RcFinder\node.exe"){Stop-Process -Id $x.Id}}'; fi
(RC_QUIET=1 RC_PORT=8711 $N server.mjs > /tmp/rc.log 2>&1 &); sleep 1.5
