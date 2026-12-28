@echo off
setlocal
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

echo Building and starting the local stack...
docker compose up --build -d --wait
if errorlevel 1 (
  echo.
  echo Failed to start the Docker Compose stack.
  echo Check Docker Desktop and the messages above, then try again.
  echo.
  pause
  exit /b 1
)

echo Seeding the starter menu...
docker compose exec -T api npm run seed
if errorlevel 1 (
  echo.
  echo Failed to seed the starter menu.
  echo The stack is running. Fix the error above, then run start-local.bat again.
  echo.
  pause
  exit /b 1
)

echo.
echo App is ready at http://localhost:2000
echo.
start "" http://localhost:2000
pause
