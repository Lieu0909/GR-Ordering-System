@echo off
setlocal
cd /d "%~dp0"

echo Deploying Cloudflare Workers in this order:
echo   1. API          deploy-services.bat
echo   2. Admin        deploy-admin.bat
echo   3. Company      deploy-company.bat
echo The script stops at the first failure.
echo.

call "%~dp0deploy-services.bat" nopause
if errorlevel 1 (
  echo.
  echo Stopped because the API deploy failed. Admin and company were not deployed.
  pause
  exit /b 1
)

call "%~dp0deploy-admin.bat" nopause
if errorlevel 1 (
  echo.
  echo Stopped because the admin deploy failed. The company Worker was not deployed.
  pause
  exit /b 1
)

call "%~dp0deploy-company.bat" nopause
if errorlevel 1 (
  echo.
  echo Stopped because the company deploy failed.
  pause
  exit /b 1
)

echo.
echo All three Workers deployed.
echo Public site: https://pos.gdigitalpos.workers.dev
echo Shop login:  https://pos.gdigitalpos.workers.dev/login
echo Admin login: https://pos.gdigitalpos.workers.dev/admin/login
echo.
pause
exit /b 0
