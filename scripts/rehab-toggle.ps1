# Activa o desactiva el servidor de Rehab con un doble clic en el icono "Rehab"
# del escritorio. Si está parado lo arranca en segundo plano (y abre el navegador);
# si está corriendo lo para. Uso: rehab-toggle.ps1 [-Quiet]
param([switch]$Quiet)
$ErrorActionPreference = "SilentlyContinue"
$repo = Split-Path -Parent $PSScriptRoot
$exe = Join-Path $repo "rehab\target\rehab-server.exe"
$dataDir = Join-Path $repo "data"
$log = Join-Path $dataDir "rehab-server.log"
$urlPc = "http://localhost:8090/"
$urlMovil = "https://desktop-lmacuop.tail5d62b5.ts.net/"

function Show-Msg([string]$text, [string]$title, [string]$icon) {
    if ($Quiet) { Write-Host "[$title] $text"; return }
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show($text, $title, "OK", $icon) | Out-Null
}

$running = @(Get-Process -Name "rehab-server" -ErrorAction SilentlyContinue)
if ($running.Count -gt 0) {
    $running | Stop-Process -Force
    Start-Sleep -Milliseconds 600
    Show-Msg "Rehab desactivado.`n`nPulsa otra vez el icono para volver a activarlo." "Rehab" "Information"
    exit 0
}

if (-not (Test-Path $exe)) {
    Show-Msg "No encuentro rehab-server.exe.`nEjecuta antes: powershell -ExecutionPolicy Bypass -File scripts\build-web.ps1" "Rehab" "Warning"
    exit 1
}
New-Item -ItemType Directory -Force $dataDir | Out-Null
$proc = Start-Process -FilePath $exe -ArgumentList "--port", "8090" -WorkingDirectory $repo -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError ($log + ".err") -PassThru

$ok = $false
for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 250
    try {
        $r = Invoke-RestMethod "http://127.0.0.1:8090/api/health" -TimeoutSec 1
        if ($r.ok) { $ok = $true; break }
    } catch {}
    if ($proc.HasExited) { break }
}

if ($ok) {
    if (-not $Quiet) { Start-Process $urlPc }
    Show-Msg "Rehab ACTIVADO.`n`nEn este PC:  $urlPc`nEn el movil (Tailscale):  $urlMovil`n`nPulsa otra vez el icono para desactivarlo." "Rehab" "Information"
} else {
    Show-Msg "Rehab no arranco. Revisa data\rehab-server.log y data\rehab-server.log.err" "Rehab" "Warning"
    exit 1
}
