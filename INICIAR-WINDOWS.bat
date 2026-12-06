@echo off
REM Arranca Mindway Capital en Windows con doble clic.
REM Necesita Node.js 20 y Docker Desktop abierto.
cd /d "%~dp0"

echo.
echo === Mindway Capital ===
echo.
echo 1/4 Iniciando base de datos...
set DB_PASSWORD=password
docker compose up -d postgres redis
if errorlevel 1 (
  echo.
  echo No se pudo iniciar la base de datos.
  echo Abre Docker Desktop, espera a que diga "Running" y vuelve a dar doble clic.
  pause
  exit /b 1
)
timeout /t 8 /nobreak >nul

echo 2/4 Preparando configuracion...
if not exist backend\.env copy backend\.env.example backend\.env >nul

echo 3/4 Abriendo backend y frontend (tardan unos minutos la primera vez)...
start "Mindway - Backend" cmd /k "cd backend && npm install && (npm run seed || echo Usuarios de ejemplo ya creados) && npm run dev"
start "Mindway - Frontend" cmd /k "cd frontend && npm install && npm run dev"

echo 4/4 Abriendo el navegador en 60 segundos...
timeout /t 60 /nobreak >nul
start http://localhost:3000

echo.
echo Listo. Entra con:  demo@mindway.com  /  demo123
echo Para apagar: cierra las dos ventanas negras.
echo.
pause
