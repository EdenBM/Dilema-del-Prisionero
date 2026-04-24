@echo off
echo Iniciando servidor del juego (puerto 8080)...
echo.
echo El juego estara disponible en: http://localhost:8080
echo.
echo Presiona CTRL+C para detener el servidor
echo.
cd /d "%~dp0"
python -m http.server 8080
