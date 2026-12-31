# Envoltorio PowerShell para scripts/backup_db.py (backup / verify / restore).
# Ejemplos:
#   powershell -ExecutionPolicy Bypass -File scripts\backup-db.ps1 backup
#   powershell -ExecutionPolicy Bypass -File scripts\backup-db.ps1 verify -File data\backups\rehab-AAAAMMDD-HHMMSS.db
#   powershell -ExecutionPolicy Bypass -File scripts\backup-db.ps1 restore -File BACKUP -Force
param(
    [Parameter(Position = 0)]
    [ValidateSet("backup", "verify", "restore")]
    [string]$Action = "backup",
    [string]$Source = "",
    [string]$DestDir = "",
    [string]$File = "",
    [string]$Target = "",
    [switch]$Force
)
$ErrorActionPreference = "Stop"
$py = Get-Command python -ErrorAction SilentlyContinue
if (-not $py) { throw "No encuentro python en PATH." }
$script = Join-Path $PSScriptRoot "backup_db.py"
$pyArgs = @($script, $Action)
if ($Action -eq "backup") {
    if ($Source) { $pyArgs += @("--source", $Source) }
    if ($DestDir) { $pyArgs += @("--dest-dir", $DestDir) }
} elseif ($Action -eq "verify") {
    if (-not $File) { throw "verify requiere -File RUTA" }
    $pyArgs += @("--file", $File)
} elseif ($Action -eq "restore") {
    if (-not $File) { throw "restore requiere -File RUTA" }
    $pyArgs += @("--file", $File)
    if ($Target) { $pyArgs += @("--target", $Target) }
    if ($Force) { $pyArgs += "--force" }
}
& $py.Source @pyArgs
exit $LASTEXITCODE
