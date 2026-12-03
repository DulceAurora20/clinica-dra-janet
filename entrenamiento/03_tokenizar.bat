@echo off
title Paso 3 - Tokenizacion del Dataset
cls

echo ============================================
echo   PASO 3 - TOKENIZACION DEL TEXTO
echo   Clinica Dra. Jaanett Maldonado
echo ============================================
echo.

echo [1] Buscando dataset normalizado...

if not exist "datos\dataset_normalizado.csv" (
    echo ERROR: No se encontro datos\dataset_normalizado.csv
    echo Primero ejecuta 02_normalizar.bat
    pause
    exit /b
)

echo Dataset normalizado encontrado correctamente.
echo.

echo [2] Tokenizando preguntas...
echo.

node js\tokenizar.js

if errorlevel 1 (
    echo.
    echo ERROR: La tokenizacion fallo.
    pause
    exit /b
)

echo.
echo ============================================
echo   TOKENIZACION FINALIZADA
echo ============================================
echo.

pause