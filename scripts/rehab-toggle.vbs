' Lanza rehab-toggle.ps1 sin mostrar ventana de consola (lo usa el acceso directo del escritorio).
Set fso = CreateObject("Scripting.FileSystemObject")
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
cmd = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & scriptDir & "\rehab-toggle.ps1"""
CreateObject("WScript.Shell").Run cmd, 0, False
