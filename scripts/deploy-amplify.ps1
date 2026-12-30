# Construye y despliega la PWA estática en AWS Amplify Gen 3 (Fase 6).
# La URL de producción es https://<app>.amplify.app (rehabmanti.amplify.app).
# Uso: powershell -ExecutionPolicy Bypass -File scripts\deploy-amplify.ps1 `
#          [-ApiBase https://desktop-lmacuop.tail5d62b5.ts.net] `
#          [-Profile manti] [-Env production] [-App rehabmanti]
param(
    [string]$ApiBase = "https://desktop-lmacuop.tail5d62b5.ts.net",
    [string]$Profile = "manti",
    [string]$Env = "production",
    [string]$App = "rehabmanti"
)
$ErrorActionPreference = "Stop"
$aws = (Get-Command aws -ErrorAction SilentlyContinue)
if (-not $aws) { $aws = "C:\Users\Jorge\AppData\Local\Programs\Amazon\AWSCLIV2\aws.exe" } else { $aws = $aws.Source }
if (-not (Test-Path $aws)) { throw "No encuentro el AWS CLI (aws.exe)" }
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo

& (Join-Path $PSScriptRoot "build-amplify.ps1") -ApiBase $ApiBase
if ($LASTEXITCODE -ne 0) { throw "build-amplify.ps1 falló" }
if (-not (Test-Path "amplify.jsonc")) { throw "Falta amplify.jsonc (config de Amplify Gen 3)" }

# --prebuilt sube site/dist-amplify tal cual, sin build en la nube.
& $aws amplifygen3 deploy -e $Env --profile $Profile --prebuilt site/dist-amplify --app $App
if ($LASTEXITCODE -ne 0) { throw "aws amplifygen3 deploy falló" }

Write-Host ""
Write-Host "Deploy Gen 3 OK: https://$App.amplify.app/"
Write-Host "El servidor debe tener CORS para ese origen (persistido en settings):"
Write-Host "  .\rehab\target\rehab-server.exe --port 8090 --cors-origin https://$App.amplify.app"
Write-Host "En Chrome, si sale 'Failed to fetch'/'Sin conexión', permite el acceso a la red local para el sitio y recarga."
