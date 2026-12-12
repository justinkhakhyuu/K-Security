$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add('http://+:8080/')
$l.Start()
Write-Host "Serving $root at http://localhost:8080/ and http://192.168.20.42:8080/"
$mime = @{'.html'='text/html';'.css'='text/css';'.js'='application/javascript';'.png'='image/png';'.jpg'='image/jpeg';'.svg'='image/svg+xml';'.mp3'='audio/mpeg'}
while ($l.IsListening) {
  $c = $l.GetContext()
  $p = $c.Request.Url.LocalPath.TrimStart('/')
  if ([string]::IsNullOrEmpty($p)) { $p = 'index.html' }
  $f = Join-Path $root $p
  if (Test-Path $f -PathType Leaf) {
    $b = [IO.File]::ReadAllBytes($f)
    $ext = [IO.Path]::GetExtension($f)
    if ($mime.ContainsKey($ext)) { $c.Response.ContentType = $mime[$ext] }
    $c.Response.OutputStream.Write($b, 0, $b.Length)
  } else {
    $c.Response.StatusCode = 404
  }
  $c.Response.Close()
}
