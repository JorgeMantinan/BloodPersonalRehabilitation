# Instala/desinstala la tarea diaria de backup de Rehab en el Programador de tareas.
# Uso:
#   powershell -ExecutionPolicy Bypass -File scripts\install-backup-task.ps1
#   powershell -ExecutionPolicy Bypass -File scripts\install-backup-task.ps1 -Time 03:30 -Keep 30 -MirrorDir E:\RehabBackups
#   powershell -ExecutionPolicy Bypass -File scripts\install-backup-task.ps1 -Uninstall
param(
    [string]$Time = "03:00",
    [int]$Keep = 30,
    [string]$MirrorDir = "",
    [string]$TaskName = "Rehab Backup",
    [switch]$Uninstall
)
$ErrorActionPreference = "Stop"
if ($Uninstall) {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
    Write-Host "Tarea '$TaskName' eliminada."
    exit 0
}
$auto = Join-Path $PSScriptRoot "backup-auto.ps1"
$argList = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$auto`" -Keep $Keep"
if ($MirrorDir) {
    $argList += " -MirrorDir `"$MirrorDir`""
}
$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $argList
$trigger = New-ScheduledTaskTrigger -Daily -At $Time
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 15)
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Description "Backup diario de data/rehab.db (para Rehab, copia, verifica y lo rearranca)." -Force | Out-Null
Write-Host "Tarea '$TaskName' programada a las $Time (Keep=$Keep) usando $auto"
Get-ScheduledTask -TaskName $TaskName | Get-ScheduledTaskInfo | Format-List TaskName, NextRunTime, LastRunTime, LastTaskResult
