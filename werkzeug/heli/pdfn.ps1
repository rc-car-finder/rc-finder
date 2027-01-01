param([string]$f,[string]$o,[int]$w=3600,[int]$nur=0)
$ErrorActionPreference='Stop';Add-Type -AssemblyName System.Runtime.WindowsRuntime
$M=[System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1}
$as=($M|?{$_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0];$aa=($M|?{$_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'})[0]
function Wait-Op($x,$t){$k=$as.MakeGenericMethod($t).Invoke($null,@($x));$k.Wait();$k.Result}
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime];$null=[Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime];$null=[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
$d=Wait-Op ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync((Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f)) ([Windows.Storage.StorageFile])))) ([Windows.Data.Pdf.PdfDocument])
for($i=0;$i -lt $d.PageCount;$i++){if($nur -and $nur -ne ($i+1)){continue};$p=$d.GetPage($i);$s=New-Object Windows.Storage.Streams.InMemoryRandomAccessStream;$q=New-Object Windows.Data.Pdf.PdfPageRenderOptions;$q.DestinationWidth=$w;$aa.Invoke($null,@($p.RenderToStreamAsync($s,$q))).Wait()
$n=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($s.GetInputStreamAt(0));$h=[IO.File]::Create("$o\blatt-$($i+1).png");$n.CopyTo($h);$h.Close();"$($i+1) $($p.Size.Width)x$($p.Size.Height)"}
