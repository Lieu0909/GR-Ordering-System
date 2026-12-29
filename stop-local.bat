@echo off
setlocal
cd /d "%~dp0"

echo Stopping the local GR Ordering System stack...
docker compose -f docker-compose.yml -f docker-compose.dev.yml down --remove-orphans
if errorlevel 1 (
  echo.
  echo Failed to stop the Docker Compose stack.
  echo Check Docker Desktop and the messages above, then try again.
  echo.
  pause
  exit /b 1
)

echo.
echo Local stack stopped. Containers are down and the database volume was kept.
echo.
pause
