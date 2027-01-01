param([int]$teil,[string]$filter='^(blade|sab|omp)-')
Set-Location (Split-Path $MyInvocation.MyCommand.Path);Add-Type -AssemblyName System.Drawing
$L=@();foreach($d in (Get-ChildItem ..\..\data -Directory|?{$_.Name -match $filter -and (Get-Content "$($_.FullName)\plan.json" -Raw) -match '"id":"(30[6-9]|31)'})){$p=[IO.File]::ReadAllText("$($d.FullName)\plan.json")|ConvertFrom-Json;foreach($s in $p.sheets){$L+=,@($d.Name,$s,"$($d.FullName)\$($s.id).png")}}
$je=18;$L=@($L|Select-Object -Skip ($teil*$je) -First $je);if(!$L.Count){exit}
$bm=New-Object Drawing.Bitmap 2400,1980;$g=[Drawing.Graphics]::FromImage($bm);$g.Clear('White');$g.InterpolationMode='HighQualityBilinear';$ft=New-Object Drawing.Font 'Arial',14;$pn=New-Object Drawing.Pen ([Drawing.Color]::Red),2
for($q=0;$q -lt $L.Count;$q++){$im=[Drawing.Image]::FromFile($L[$q][2]);$z=[Math]::Min(394/$im.Width,630/$im.Height);$x=($q%6)*400;$y=[Math]::Floor($q/6)*658;$w=$im.Width*$z;$h=$im.Height*$z;$g.DrawImage($im,[single]$x,[single]($y+24),[single]$w,[single]$h);$im.Dispose();foreach($s in $L[$q][1].spots){$g.DrawRectangle($pn,[single]($x+$s.x*$w),[single]($y+24+$s.y*$h),[single]($s.w*$w),[single]($s.h*$h))};$g.DrawString("$($L[$q][0]) $($L[$q][1].id)",$ft,[Drawing.Brushes]::Blue,$x,$y)}
$bm.Save("$PWD\blick$teil.png");$g.Dispose();$bm.Dispose()
