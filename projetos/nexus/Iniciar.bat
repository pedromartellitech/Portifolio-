@echo off
setlocal
cd /d "%~dp0"
docker compose version || goto falta
docker info >nul 2>&1 || goto falta
if not exist ".env" (
  powershell.exe -NoProfile -Command "Set-Content -Encoding ascii -Path .env -Value ('NEXUS_PASSWORD=' + [guid]::NewGuid().ToString('N'))" || goto erro
)
docker compose up --build --detach --wait || goto erro
start "" "http://127.0.0.1:8787/"
exit /b 0
:falta
echo Instale ou abra o Docker Desktop e aguarde sua inicializacao.
pause
exit /b 1
:erro
echo Falha ao iniciar. Confira o Docker e se a porta 8787 esta livre.
docker compose logs --tail 15
pause
exit /b 1
