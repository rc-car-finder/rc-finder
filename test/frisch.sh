# Testserver auf 8711 neu starten (nur den eigenen)
powershell.exe -NoProfile -Command '$c=Get-NetTCPConnection -LocalPort 8711 -State Listen -ErrorAction SilentlyContinue; if($c){$x=Get-Process -Id $c.OwningProcess; if($x.Path -like "*\RcFinder\node.exe"){Stop-Process -Id $x.Id}}'
(RC_QUIET=1 RC_PORT=8711 ./node.exe server.mjs > /tmp/rc.log 2>&1 &); sleep 1.5
