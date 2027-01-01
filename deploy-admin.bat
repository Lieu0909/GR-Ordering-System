@echo off
setlocal EnableDelayedExpansion
cd /d "%~dp0"

echo Deploying the admin dashboard Worker (gr-admin-dashboard)...
echo Deploy the API Worker first. The admin Worker calls it through a private service binding.
echo.

call :require_ready
if errorlevel 1 goto :fail

cd /d "%~dp0apps\dashboards\admin-dashboard"
call npm run cf:deploy
if errorlevel 1 (
  echo.
  echo Admin dashboard deploy failed. Check the messages above, then try again.
  goto :fail
)

echo.
echo Admin dashboard deploy finished. gr-admin-dashboard has no public URL.
echo Open it later through https://pos.gdigitalpos.workers.dev/admin/login after the company Worker is deployed.
goto :done

:require_ready
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 22.19 or newer, then run this script again.
  exit /b 1
)
where npm >nul 2>&1
if errorlevel 1 (
  echo npm was not found. Install Node.js 22.19 or newer, then run this script again.
  exit /b 1
)

set "NODE_VERSION="
for /f "delims=" %%V in ('node -v') do set "NODE_VERSION=%%V"
set "NODE_VERSION=!NODE_VERSION:v=!"
set "NODE_MAJOR="
set "NODE_MINOR="
for /f "tokens=1,2 delims=." %%A in ("!NODE_VERSION!") do (
  set "NODE_MAJOR=%%A"
  set "NODE_MINOR=%%B"
)
if not defined NODE_MAJOR (
  echo Could not read the Node.js version. Install Node.js 22.19 or newer, then run this script again.
  exit /b 1
)
if !NODE_MAJOR! LSS 22 goto :bad_node
if !NODE_MAJOR! EQU 22 if !NODE_MINOR! LSS 19 goto :bad_node

if not exist "%~dp0node_modules\wrangler\package.json" (
  echo Wrangler is not installed. From the repository root, run npm install, then run this script again.
  exit /b 1
)

echo Checking Cloudflare login...
set "WHOAMI_LOG=%TEMP%\gr-ordering-wrangler-whoami.txt"
call npx wrangler whoami > "%WHOAMI_LOG%" 2>&1
set "WHOAMI_CODE=!ERRORLEVEL!"
type "%WHOAMI_LOG%"
if not "!WHOAMI_CODE!"=="0" goto :login_fail
findstr /I /C:"not authenticated" "%WHOAMI_LOG%" >nul
if not errorlevel 1 goto :login_fail
findstr /I /C:"logged in" "%WHOAMI_LOG%" >nul
if errorlevel 1 goto :login_fail
exit /b 0

:login_fail
echo.
echo Wrangler is not logged in.
echo From the repository root, run: npx wrangler login
echo Then run this script again.
exit /b 1

:bad_node
echo Node.js !NODE_VERSION! is too old. Wrangler needs Node.js 22.19 or newer.
exit /b 1

:fail
if /I not "%~1"=="nopause" pause
exit /b 1

:done
if /I not "%~1"=="nopause" pause
exit /b 0
