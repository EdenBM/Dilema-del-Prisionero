@echo off
cd /d "%~dp0"
echo Iniciando servidor del juego...
echo.
echo El juego estara disponible en: http://localhost:8000
echo.
echo Presiona CTRL+C para detener el servidor
echo.
python -m http.server 8000
if errorlevel 1 (
    echo.
    echo ERROR: No se pudo iniciar. Comprueba que Python este instalado.
    echo Instalalo desde https://www.python.org/downloads/
    pause
)