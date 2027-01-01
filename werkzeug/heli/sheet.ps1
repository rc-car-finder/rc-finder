param($d,$o)
Add-Type -AssemblyName System.Drawing;$b=New-Object Drawing.Bitmap 2400,1800;$g=[Drawing.Graphics]::FromImage($b);$i=0
foreach($k in 1..40){$f=Join-Path $d "blatt-$k.png";if(Test-Path $f){$m=[Drawing.Image]::FromFile($f);$g.DrawImage($m,300*($i%8),430*[math]::Floor($i/8),300,[int](300*$m.Height/$m.Width));$i++;$m.Dispose()}}
$b.Save($o,[Drawing.Imaging.ImageFormat]::Jpeg)
