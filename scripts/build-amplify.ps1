# Build estático para AWS Amplify Hosting (Fase 6).
# Compila la isla WASM con API_BASE apuntando al backend (Tailscale HTTPS) y
# genera site\dist-amplify (+ zip listo para subir). No despliega nada.
# Uso: powershell -ExecutionPolicy Bypass -File scripts\build-amplify.ps1 `
#          -ApiBase https://desktop-lmacuop.tail5d62b5.ts.net
param(
    [string]$ApiBase = "https://desktop-lmacuop.tail5d62b5.ts.net",
    [string]$OutDir = "site\dist-amplify"
)
$ErrorActionPreference = "Stop"
if (-not (Get-Command blood -ErrorAction SilentlyContinue)) {
    $env:Path = "$env:LOCALAPPDATA\Programs\Blood\bin;$env:Path"
}
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo
$cfg = Join-Path $repo "webapp\config.blood"
$wasm = Join-Path $repo "webapp\target\app.wasm"
$api = $ApiBase.Trim().TrimEnd('/')
if ($api -notmatch '^https?://[^\s"]+$') {
    throw "ApiBase inválida: usa una URL http(s):// sin comillas ni espacios (p. ej. https://desktop-lmacuop.tail5d62b5.ts.net)"
}
$origCfg = [IO.File]::ReadAllBytes($cfg)
$origWasm = if (Test-Path $wasm) { [IO.File]::ReadAllBytes($wasm) } else { $null }
$outPath = Join-Path $repo $OutDir
$zipPath = (Join-Path $repo $OutDir) + ".zip"
try {
    New-Item -ItemType Directory -Force webapp\target, site\target | Out-Null
    $cfgText = "namespace rehab_ui`n`n/// Base de la API (generada por scripts/build-amplify.ps1 para Amplify).`npub const API_BASE: str = `"$api`"`n"
    [IO.File]::WriteAllText($cfg, $cfgText, (New-Object Text.UTF8Encoding($false)))

    & blood build rehab_ui.root -o webapp\target\app.wasm --emit cdylib --target wasm32-unknown-unknown --opt z
    if ($LASTEXITCODE -ne 0) { throw "build de la isla WASM para Amplify falló" }
    & blood build rehab_site.main -o site\target\rehab-site
    if ($LASTEXITCODE -ne 0) { throw "build del generador del sitio falló" }

    if (Test-Path $outPath) { Remove-Item -Recurse -Force $outPath }
    & .\site\target\rehab-site.exe $OutDir
    if ($LASTEXITCODE -ne 0) { throw "generación de $OutDir falló" }

    if (Test-Path $zipPath) { Remove-Item -Force $zipPath }
    # Zip con separadores '/' (Compress-Archive en Windows escribe '\' y Amplify
    # entonces no encuentra /assets/* ni /icons/*).
    Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
    $fullOut = (Resolve-Path $outPath).Path.TrimEnd('\')
    $zip = [IO.Compression.ZipFile]::Open($zipPath, [IO.Compression.ZipArchiveMode]::Create)
    try {
        Get-ChildItem -Path $fullOut -Recurse -File | ForEach-Object {
            $rel = $_.FullName.Substring($fullOut.Length + 1).Replace('\', '/')
            [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel, [IO.Compression.CompressionLevel]::Optimal) | Out-Null
        }
    }
    finally {
        $zip.Dispose()
    }
}
finally {
    [IO.File]::WriteAllBytes($cfg, $origCfg)
    if ($null -ne $origWasm) { [IO.File]::WriteAllBytes($wasm, $origWasm) }
}
Write-Host ""
Write-Host "Build Amplify Gen 3 listo (API_BASE=$api):"
Write-Host "  carpeta: $outPath"
Write-Host "  zip opcional: $zipPath"
Write-Host ""
Write-Host "Despliega con:"
Write-Host "  powershell -ExecutionPolicy Bypass -File scripts\deploy-amplify.ps1"
Write-Host "  (o: aws amplifygen3 deploy -e production --profile manti --prebuilt site/dist-amplify --app rehabmanti)"
Write-Host "El servidor debe tener CORS para https://rehabmanti.amplify.app (ya guardado en settings)."
Write-Host "El móvil necesitará Tailscale activo para llegar a la API (el estático sí es público)."
