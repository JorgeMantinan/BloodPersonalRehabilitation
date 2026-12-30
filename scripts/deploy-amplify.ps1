# Construye y despliega la PWA estática en AWS Amplify Hosting (Fase 6).
# Uso: powershell -ExecutionPolicy Bypass -File scripts\deploy-amplify.ps1 `
#          [-ApiBase https://desktop-lmacuop.tail5d62b5.ts.net] `
#          [-Profile manti] [-Region eu-north-1] [-AppId dj2e5rcwr79py] [-Branch rehabmanti]
param(
    [string]$ApiBase = "https://desktop-lmacuop.tail5d62b5.ts.net",
    [string]$Profile = "manti",
    [string]$Region = "eu-north-1",
    [string]$AppId = "dj2e5rcwr79py",
    [string]$Branch = "rehabmanti"
)
$ErrorActionPreference = "Stop"
$aws = (Get-Command aws -ErrorAction SilentlyContinue)
if (-not $aws) { $aws = "C:\Users\Jorge\AppData\Local\Programs\Amazon\AWSCLIV2\aws.exe" } else { $aws = $aws.Source }
if (-not (Test-Path $aws)) { throw "No encuentro el AWS CLI (aws.exe)" }
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo

& (Join-Path $PSScriptRoot "build-amplify.ps1") -ApiBase $ApiBase
if ($LASTEXITCODE -ne 0) { throw "build-amplify.ps1 falló" }
$zip = Join-Path $repo "site\dist-amplify.zip"
if (-not (Test-Path $zip)) { throw "No existe $zip" }

$depJson = & $aws amplify create-deployment --app-id $AppId --branch-name $Branch --profile $Profile --region $Region 2>&1 | Out-String
if ($LASTEXITCODE -ne 0) { throw "create-deployment falló: $depJson" }
$dep = $depJson | ConvertFrom-Json
$jobId = $dep.jobId
$uploadUrl = $dep.zipUploadUrl
Write-Host "Subiendo zip (job $jobId)..."
$respFile = Join-Path $env:TEMP "amplify-upload-resp.txt"
$http = & curl.exe -sS -m 180 -X PUT --upload-file $zip $uploadUrl -o $respFile -w "%{http_code}"
if ($LASTEXITCODE -ne 0 -or "$http".Trim() -ne "200") {
    throw "Subida del zip falló (http=$http curl=$LASTEXITCODE)"
}
$startJson = & $aws amplify start-deployment --app-id $AppId --branch-name $Branch --job-id $jobId --profile $Profile --region $Region 2>&1 | Out-String
if ($LASTEXITCODE -ne 0) { throw "start-deployment falló: $startJson" }

for ($i = 0; $i -lt 60; $i++) {
    $jobJson = & $aws amplify get-job --app-id $AppId --branch-name $Branch --job-id $jobId --profile $Profile --region $Region 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) { throw "get-job falló: $jobJson" }
    $status = ($jobJson | ConvertFrom-Json).job.summary.status
    Write-Host "  job ${jobId}: $status"
    if ($status -eq "SUCCEED") { break }
    if ($status -eq "FAILED" -or $status -eq "CANCELLED") { throw "Deploy de Amplify falló: $status" }
    Start-Sleep -Seconds 5
}
if ($status -ne "SUCCEED") { throw "Timeout esperando el deploy de Amplify" }

$url = "https://$Branch.$AppId.amplifyapp.com/"
$origin = $url.TrimEnd('/')
Write-Host ""
Write-Host "Deploy OK: $url"
Write-Host "Asegúrate de que el servidor tiene CORS para ese origen (se persiste en settings):"
Write-Host "  .\rehab\target\rehab-server.exe --port 8090 --cors-origin $origin"
Write-Host "En el navegador, si aparece 'Failed to fetch'/'Sin conexión', permite el acceso a la red local para el sitio (Chrome) y recarga."
