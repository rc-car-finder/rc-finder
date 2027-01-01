n=$1; p=$2; mkdir -p oc/$n-$p; D=$(cygpath -w "$PWD")
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ../heli/pdfn.ps1 "$D\\oh\\$n.pdf" "$D\\oc\\$n-$p" 3400 $p > /dev/null 2>&1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File '..\..\ocr.ps1' "$D\\oc\\$n-$p\\blatt-$p.png" 1 > oc/$n-$p.txt 2>/dev/null; echo "$n $p $(wc -l < oc/$n-$p.txt) $(grep -ciE '[O0][S5]H' oc/$n-$p.txt)"
