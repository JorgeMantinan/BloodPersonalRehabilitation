# Backup automático de data/rehab.db para el Programador de tareas de Windows.
# - Para rehab-server si estaba en marcha (la BD queda bloqueada mientras corre),
#   crea la copia verificada, rota las antiguas y vuelve a arrancarlo.
# - Opcionalmente copia el último backup a -MirrorDir (p. ej. una unidad USB).
# - Registro en data/backups/backup.log.
param(
    [int]$Keep = 30,
    [string]$MirrorDir = ""
)
$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
$dataDir = Join-Path $repo "data"
$backupsDir = Join-Path $dataDir "backups"
$logPath = Join-Path $backupsDir "backup.log"
New-Item -ItemType Directory -Force $backupsDir | Out-Null

function Write-BackupLog([string]$message) {
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Add-Content -Path $logPath -Value "$ts $message" -Encoding UTF8
}

$running = @(Get-Process -Name "rehab-server" -ErrorAction SilentlyContinue)
$wasRunning = $running.Count -gt 0
try {
    if ($wasRunning) {
        Write-BackupLog "Parando rehab-server (PID $($running.Id -join ',')) para backup consistente"
        $running | Stop-Process -Force
        Start-Sleep -Milliseconds 900
    }
    $py = Get-Command python -ErrorAction SilentlyContinue
    if (-not $py) {
        throw "No se encuentra python en PATH"
    }
    $pyScript = Join-Path $PSScriptRoot "backup_db.py"
    $out = & $py.Source $pyScript backup --source (Join-Path $dataDir "rehab.db") --dest-dir $backupsDir 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) {
        throw "backup_db.py fallo: $($out.Trim())"
    }
    Write-BackupLog ($out.Trim() -replace "`r?`n", " | ")

    $files = @(Get-ChildItem -Path $backupsDir -Filter "rehab-*.db" | Sort-Object LastWriteTime -Descending)
    if ($Keep -lt 1) {
        throw "Keep debe ser >= 1"
    }
    if ($files.Count -gt $Keep) {
        $old = $files | Select-Object -Skip $Keep
        foreach ($f in $old) {
            Remove-Item -Path $f.FullName -Force -ErrorAction SilentlyContinue
            Write-BackupLog "Rotado backup antiguo: $($f.Name)"
        }
    }
    if ($MirrorDir -and $files.Count -gt 0) {
        New-Item -ItemType Directory -Force -Path $MirrorDir | Out-Null
        $latest = $files | Select-Object -First 1
        Copy-Item -Path $latest.FullName -Destination (Join-Path $MirrorDir $latest.Name) -Force
        Write-BackupLog "Copia espejo: $(Join-Path $MirrorDir $latest.Name)"
    }
    Write-BackupLog "Backup automatico OK"
}
catch {
    Write-BackupLog "ERROR: $($_.Exception.Message)"
    throw
}
finally {
    if ($wasRunning) {
        $exe = Join-Path $repo "rehab\target\rehab-server.exe"
        if (Test-Path $exe) {
            Write-BackupLog "Rearrancando rehab-server"
            Start-Process -FilePath $exe -ArgumentList "--port", "8090" -WorkingDirectory $repo -WindowStyle Hidden -RedirectStandardOutput (Join-Path $dataDir "rehab-server.log") -RedirectStandardError (Join-Path $dataDir "rehab-server.log.err") | Out-Null
        }
        else {
            Write-BackupLog "ERROR: no existe $exe; no se pudo rearrancar rehab-server"
        }
    }
}
