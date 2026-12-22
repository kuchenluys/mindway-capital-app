@echo off
REM Instala en Windows las herramientas de IA para Claude Code (doble clic).
REM Ponytail no esta aqui: ya viene en el proyecto (.claude\skills\ponytail).
REM Versiones fijas a proposito: son las que se revisaron.
setlocal
cd /d "%~dp0"
set "PATH=%USERPROFILE%\.local\bin;%PATH%"
set "R1=FALLO"
set "R2=FALLO"
set "R3=FALLO"
set "R4=FALLO"

echo.
echo === Herramientas de IA para Claude Code ===
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Falta Node.js. Instalalo desde https://nodejs.org y vuelve a dar doble clic.
  pause
  exit /b 1
)

where uv >nul 2>nul
if errorlevel 1 (
  echo Instalando uv, un instalador de programas...
  powershell -NoProfile -ExecutionPolicy ByPass -Command "irm https://astral.sh/uv/install.ps1 | iex"
)

echo.
echo 1/4 SkillSpector: revisa skills antes de instalarlas...
call uv tool install --python 3.13 skillspector==2.14.0
if not errorlevel 1 set "R1=OK"

echo.
echo 2/4 Agent Reach: solo sitios publicos, sin iniciar sesion...
call uv tool install --python 3.13 https://github.com/Panniantong/Agent-Reach/archive/aa2aaa64a20200087d14527c0c9c08c230847227.zip
if errorlevel 1 goto mem
call agent-reach setup
if not errorlevel 1 set "R2=OK"

:mem
echo.
echo 3/4 claude-mem: memoria local, sin nube ni estadisticas...
where claude >nul 2>nul
if errorlevel 1 (
  set "R3=FALTA Claude Code"
  goto free
)
if not exist "%USERPROFILE%\.claude-mem" mkdir "%USERPROFILE%\.claude-mem"
if not exist "%USERPROFILE%\.claude-mem\settings.json" >"%USERPROFILE%\.claude-mem\settings.json" echo {"CLAUDE_MEM_AUTO_UPDATE":"false"}
call npx -y claude-mem@17.18.1 telemetry disable
if errorlevel 1 goto free
call npx -y claude-mem@17.18.1 install --ide claude-code --provider claude
if not errorlevel 1 set "R3=OK"

:free
echo.
echo 4/4 FreeLLMAPI: aparte, no cambia el modelo de Claude...
docker info >nul 2>nul
if errorlevel 1 (
  set "R4=FALTA abrir Docker Desktop"
  goto fin
)
docker container inspect freellmapi >nul 2>nul
if not errorlevel 1 (
  docker start freellmapi >nul
  if not errorlevel 1 set "R4=OK"
  goto fin
)
REM La clave cifra las llaves guardadas: no borrar este archivo.
if not exist "%USERPROFILE%\.freellmapi" mkdir "%USERPROFILE%\.freellmapi"
if not exist "%USERPROFILE%\.freellmapi\.env" node -e "console.log('ENCRYPTION_KEY='+require('crypto').randomBytes(32).toString('hex'))" >"%USERPROFILE%\.freellmapi\.env"
docker run -d --name freellmapi --restart unless-stopped -p 127.0.0.1:3001:3001 --env-file "%USERPROFILE%\.freellmapi\.env" -e NODE_ENV=production -e PORT=3001 -e FREELLMAPI_HOST_BIND=127.0.0.1 -v freellmapi-data:/app/server/data ghcr.io/tashfeenahmed/freellmapi@sha256:84fdd03add4aee3e10655c0a51cf02b1411b89c15a8fdc15af805e695aec5249
if not errorlevel 1 set "R4=OK"

:fin
echo.
echo === Resultado ===
echo SkillSpector: %R1%
echo Agent Reach:  %R2%
echo claude-mem:   %R3%
echo FreeLLMAPI:   %R4%   (http://localhost:3001)
echo.
echo Cierra y vuelve a abrir Claude Code para que las detecte.
echo.
pause
