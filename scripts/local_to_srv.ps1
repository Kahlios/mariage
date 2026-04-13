param(
  [string]$PgBin = "C:\Program Files\PostgreSQL\18\bin",
  [string]$LocalHost = "localhost",
  [int]$LocalPort = 5432,
  [string]$LocalDb = "mariage",
  [string]$LocalUser = "postgres",
  [string]$LocalPassword = "",
  [string]$RemoteHost = "localhost",
  [int]$RemotePort = 5433,
  [string]$RemoteDb = "mdqx3336_r-v-mariage.digibuddy.fr",
  [string]$RemoteUser = "mdqx3336_r-v-mariage",
  [string]$RemotePassword = "",
  [string]$DumpPath = ".\mariage-local.dump",
  [string]$RemoteBackupPath = ".\remote-backup-before-import.dump",
  [switch]$SkipRemoteBackup
)

$ErrorActionPreference = "Stop"

function Require-File([string]$Path) {
  if (-not (Test-Path -LiteralPath $Path)) {
    throw "Fichier introuvable: $Path"
  }
}

function Run-Step([string]$Label, [scriptblock]$Action) {
  Write-Host ""
  Write-Host "==> $Label" -ForegroundColor Cyan
  & $Action
}

$pgDump = Join-Path $PgBin "pg_dump.exe"
$pgRestore = Join-Path $PgBin "pg_restore.exe"

Require-File $pgDump
Require-File $pgRestore

if ([string]::IsNullOrWhiteSpace($LocalPassword)) {
  $secure = Read-Host "Mot de passe PostgreSQL local ($LocalUser)" -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try {
    $LocalPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  } finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  }
}

if ([string]::IsNullOrWhiteSpace($RemotePassword)) {
  $secure = Read-Host "Mot de passe PostgreSQL distant ($RemoteUser)" -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try {
    $RemotePassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  } finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  }
}

Run-Step "Test de presence du tunnel distant sur $RemoteHost`:$RemotePort" {
  $ok = Test-NetConnection -ComputerName $RemoteHost -Port $RemotePort -WarningAction SilentlyContinue
  if (-not $ok.TcpTestSucceeded) {
    throw "Impossible de joindre $RemoteHost`:$RemotePort. Ouvre d'abord le tunnel SSH: ssh -L 5433:127.0.0.1:5432 mdqx3336@wagon.o2switch.net"
  }
}

if (-not $SkipRemoteBackup) {
  Run-Step "Backup de la base distante vers $RemoteBackupPath" {
    $env:PGPASSWORD = $RemotePassword
    & $pgDump -h $RemoteHost -p $RemotePort -U $RemoteUser -d $RemoteDb -Fc -f $RemoteBackupPath
    if ($LASTEXITCODE -ne 0) { throw "Echec backup distant" }
  }
}

Run-Step "Dump de la base locale vers $DumpPath" {
  $env:PGPASSWORD = $LocalPassword
  & $pgDump -h $LocalHost -p $LocalPort -U $LocalUser -d $LocalDb -Fc -f $DumpPath
  if ($LASTEXITCODE -ne 0) { throw "Echec dump local" }
}

Run-Step "Restauration locale -> distante" {
  $env:PGPASSWORD = $RemotePassword
  & $pgRestore --clean --if-exists --no-owner --no-privileges -h $RemoteHost -p $RemotePort -U $RemoteUser -d $RemoteDb $DumpPath
  if ($LASTEXITCODE -ne 0) { throw "Echec restore distant" }
}

$env:PGPASSWORD = $null

Write-Host ""
Write-Host "Transfert termine avec succes." -ForegroundColor Green
Write-Host "- Dump local: $DumpPath"
if (-not $SkipRemoteBackup) {
  Write-Host "- Backup distant: $RemoteBackupPath"
}
