param([int]$teil,[int]$von)
$ErrorActionPreference='Stop';Set-Location (Split-Path $MyInvocation.MyCommand.Path);Add-Type -AssemblyName System.Runtime.WindowsRuntime,System.Drawing
$M=[System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1}
$as=($M|?{$_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0];$aa=($M|?{$_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'})[0]
function Wait-Op($x,$t){$k=$as.MakeGenericMethod($t).Invoke($null,@($x));$k.Wait();$k.Result}
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime];$null=[Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime];$null=[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
$Liste=Get-Content jobs.json -Raw|ConvertFrom-Json
for($i=$teil;$i -lt $Liste.Count;$i+=$von){$j=$Liste[$i];$f=(Resolve-Path $j[0]).Path
$d=Wait-Op ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync((Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f)) ([Windows.Storage.StorageFile])))) ([Windows.Data.Pdf.PdfDocument])
$p=$d.GetPage([int]$j[2]-1);$s=New-Object Windows.Storage.Streams.InMemoryRandomAccessStream;$q=New-Object Windows.Data.Pdf.PdfPageRenderOptions;$q.DestinationWidth=[int]$(if($p.Size.Width -gt $p.Size.Height){2200}else{1700});$aa.Invoke($null,@($p.RenderToStreamAsync($s,$q))).Wait()
$n=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($s.GetInputStreamAt(0));if($j[4]){$b=New-Object Drawing.Bitmap $n;$y=[int]($b.Height*[double]$j[4]);$z=$b.Clone((New-Object Drawing.Rectangle 0,$y,$b.Width,($b.Height-$y)),$b.PixelFormat);$z.Save($j[1]);$z.Dispose();$b.Dispose()}elseif($j[3]){$b=New-Object Drawing.Bitmap $n;$b.RotateFlip('Rotate90FlipNone');$b.Save($j[1]);$b.Dispose()}else{$h=[IO.File]::Create($j[1]);$n.CopyTo($h);$h.Close()}}

