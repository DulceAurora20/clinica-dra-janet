@echo off
title Instalacion de TensorFlow.js
cls

echo ============================================
echo   INSTALACION DE TENSORFLOW.JS
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo ERROR: Node.js no esta instalado.
    echo Descargalo desde https://nodejs.org y vuelve a intentar.
    pause
    exit /b
)

echo [1] Instalando @tensorflow/tfjs (puede tardar un minuto)...
echo.

call npm install

if errorlevel 1 (
    echo.
    echo ERROR: La instalacion fallo. Revisa tu conexion a internet.
    pause
    exit /b
)

echo.
echo ============================================
echo   INSTALACION COMPLETADA
echo ============================================
echo.
pause
