$ErrorActionPreference = 'Stop'
$gameRoot = $PSScriptRoot
$port = 8768
try { $test = Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$port/index.html" -TimeoutSec 2; $ready = $test.Content.Contains('title-logo-wrap') } catch { $ready = $false }
if (-not $ready) {
 $python = (Get-Command python -ErrorAction Stop).Source
 Start-Process -FilePath $python -ArgumentList @('-m', 'http.server', "$port", '--bind', '127.0.0.1') -WorkingDirectory $gameRoot -WindowStyle Hidden
 Start-Sleep -Milliseconds 800
}
Start-Process "http://127.0.0.1:$port/"
