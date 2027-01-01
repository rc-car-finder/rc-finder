# Liest Text samt Position aus einem Bild (Texterkennung von Windows). Aufruf: ocr.ps1 Bild Vergroesserung
param([string]$f, [double]$z = 1)
$ErrorActionPreference = 'Stop'; Add-Type -AssemblyName System.Runtime.WindowsRuntime
$as = ([System.WindowsRuntimeSystemExtensions].GetMethods() | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Wait-Op($o, $t) { $k = $as.MakeGenericMethod($t).Invoke($null, @($o)); $k.Wait(); $k.Result }
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]; $null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]; $null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]
$e = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
$s = Wait-Op ((Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f)) ([Windows.Storage.StorageFile])).OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
$d = Wait-Op ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder])
$z = [Math]::Min($z, 9900 / [Math]::Max($d.PixelWidth, $d.PixelHeight)); $t = New-Object Windows.Graphics.Imaging.BitmapTransform
$t.ScaledWidth = [uint32]($d.PixelWidth * $z); $t.ScaledHeight = [uint32]($d.PixelHeight * $z); $t.InterpolationMode = 'Cubic'
$b = Wait-Op ($d.GetSoftwareBitmapAsync('Bgra8', 'Premultiplied', $t, 'IgnoreExifOrientation', 'DoNotColorManage')) ([Windows.Graphics.Imaging.SoftwareBitmap])
$r = Wait-Op ($e.RecognizeAsync($b)) ([Windows.Media.Ocr.OcrResult])
[Console]::OutputEncoding = [Text.Encoding]::UTF8; "$($b.PixelWidth) $($b.PixelHeight) $(([double]$r.TextAngle).ToString([Globalization.CultureInfo]::InvariantCulture))"
foreach ($l in $r.Lines) { foreach ($w in $l.Words) { $q = $w.BoundingRect; "$([int]$q.X) $([int]$q.Y) $([int]$q.Width) $([int]$q.Height) $($w.Text)" } }
