$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root "backend"
$client = Join-Path $root "clientt"

Start-Process powershell -ArgumentList @(
  "-NoExit",
  "-Command",
  "Set-Location '$backend'; npm run dev"
)

Start-Process powershell -ArgumentList @(
  "-NoExit",
  "-Command",
  "Set-Location '$client'; npm run dev"
)

Write-Host "Backend starting with npm run dev at http://localhost:5000"
Write-Host "Frontend starting with npm run dev at http://localhost:5173"
