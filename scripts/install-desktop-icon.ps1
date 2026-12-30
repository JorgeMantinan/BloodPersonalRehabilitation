# Crea (o actualiza) el acceso directo "Rehab" en el escritorio del usuario:
# doble clic = activar (arranca el servidor en segundo plano) / desactivar.
$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
$desktop = [Environment]::GetFolderPath("Desktop")
$lnk = Join-Path $desktop "Rehab.lnk"
$vbs = Join-Path $repo "scripts\rehab-toggle.vbs"
$ico = Join-Path $repo "site\public\icons\rehab.ico"

$ws = New-Object -ComObject WScript.Shell
$sc = $ws.CreateShortcut($lnk)
$sc.TargetPath = "$env:SystemRoot\System32\wscript.exe"
$sc.Arguments = "`"$vbs`""
$sc.WorkingDirectory = $repo
if (Test-Path $ico) { $sc.IconLocation = "$ico,0" }
$sc.Description = "Rehab: activar o desactivar el servidor (doble clic)"
$sc.WindowStyle = 7
$sc.Save()
Write-Host "Acceso directo creado: $lnk"
