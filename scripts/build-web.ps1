# Compila todo BloodPersonalRehabilitation (Fase 2): comprueba, testea y construye
# la isla WASM, el sitio estático + PWA y el servidor nativo. PowerShell 5.1+.
$ErrorActionPreference = "Stop"
if (-not (Get-Command blood -ErrorAction SilentlyContinue)) {
    $env:Path = "$env:LOCALAPPDATA\Programs\Blood\bin;$env:Path"
}
Set-Location (Split-Path -Parent $PSScriptRoot)
New-Item -ItemType Directory -Force webapp\target, site\target, rehab\target | Out-Null

# En Windows el .exe en marcha no se puede sobrescribir: paramos el servidor si estaba corriendo.
$running = Get-Process -Name "rehab-server" -ErrorAction SilentlyContinue
if ($running) {
    Write-Host "Parando rehab-server en marcha (PID $($running.Id -join ', ')) para poder reconstruirlo..."
    $running | Stop-Process -Force
    Start-Sleep -Milliseconds 800
}

blood check
if ($LASTEXITCODE -ne 0) { throw "blood check falló" }
blood lint
if ($LASTEXITCODE -ne 0) { throw "blood lint falló" }
blood test
if ($LASTEXITCODE -ne 0) { throw "blood test falló" }

blood build rehab_ui.root -o webapp\target\app.wasm --emit cdylib --target wasm32-unknown-unknown --opt z
if ($LASTEXITCODE -ne 0) { throw "build de la isla WASM falló" }

blood build rehab_site.main -o site\target\rehab-site
if ($LASTEXITCODE -ne 0) { throw "build del sitio falló" }
.\site\target\rehab-site.exe site\dist
if ($LASTEXITCODE -ne 0) { throw "generación de site/dist falló" }

blood build rehab.main -o rehab\target\rehab-server
if ($LASTEXITCODE -ne 0) { throw "build del servidor falló" }

Write-Host ""
Write-Host "Listo. Arranca el servidor desde la raíz del repo:"
Write-Host "  .\rehab\target\rehab-server.exe --port 8090"
