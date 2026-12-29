@echo off
setlocal EnableDelayedExpansion
cd /d "%~dp0"

echo Checking Docker...
docker info >nul 2>&1
if errorlevel 1 (
  echo.
  echo Docker is not available or is not running.
  echo Start Docker Desktop, wait until it is ready, then run start-local.bat again.
  echo.
  pause
  exit /b 1
)

if not exist ".env" (
  if not exist ".env.example" (
    echo.
    echo .env.example is missing, so .env cannot be created automatically.
    echo.
    pause
    exit /b 1
  )
  copy /Y ".env.example" ".env" >nul
  if errorlevel 1 (
    echo.
    echo Failed to copy .env.example to .env.
    echo.
    pause
    exit /b 1
  )
  echo Created .env from .env.example. Adjust values if needed.
)

set "MISSING="
call :require_key POSTGRES_USER
call :require_key POSTGRES_PASSWORD
call :require_key POSTGRES_DB
call :require_key DATABASE_URL
call :require_key AUTH_SECRET
call :require_key PLATFORM_ADMIN_USERNAME
call :require_key PLATFORM_ADMIN_PASSWORD
if defined MISSING (
  echo.
  echo Your .env is missing required values. Add these lines, then run start-local.bat again:
  echo !MISSING!
  echo See .env.example for local placeholders. Do not commit real secrets.
  echo.
  pause
  exit /b 1
)

echo Building and starting the local stack with hot reload...
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build -d --wait --remove-orphans
if errorlevel 1 (
  echo.
  echo Failed to start the Docker Compose stack.
  echo Check Docker Desktop and the messages above, then try again.
  echo.
  pause
  exit /b 1
)

echo.
echo Company dashboard is ready at http://localhost:2000
echo Admin dashboard is ready at http://localhost:2000/admin/login
echo Code changes reload automatically. Rebuild only after package.json or Dockerfile changes.
echo.
start "" http://localhost:2000
start "" http://localhost:2000/admin/login
pause
exit /b 0

:require_key
findstr /B /C:"%~1=" ".env" >nul
if errorlevel 1 (
  set "LINE="
  for /f "usebackq delims=" %%L in (`findstr /B /C:"%~1=" ".env.example"`) do set "LINE=%%L"
  if not defined LINE set "LINE=%~1="
  set "MISSING=!MISSING!  !LINE!"
)
exit /b 0
