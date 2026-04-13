@echo off
setlocal

set "ROOT_DIR=%~dp0.."
set "PS_SCRIPT=%ROOT_DIR%\scripts\local_to_srv.ps1"

powershell -NoProfile -ExecutionPolicy Bypass -File "%PS_SCRIPT%" ^
  -PgBin "C:\Program Files\PostgreSQL\18\bin" ^
  -LocalHost "localhost" ^
  -LocalPort 5432 ^
  -LocalDb "mariage" ^
  -LocalUser "postgres" ^
  -LocalPassword "admin" ^
  -RemoteHost "localhost" ^
  -RemotePort 5433 ^
  -RemoteDb "mdqx3336_r-v-mariage.digibuddy.fr" ^
  -RemoteUser "mdqx3336_r-v-mariage" ^
  -RemotePassword "Stenella31!"

if errorlevel 1 (
  echo.
  echo Echec du transfert.
  exit /b 1
)

echo.
echo Transfert termine.
exit /b 0
