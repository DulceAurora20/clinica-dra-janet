@echo off
title Paso 2 - Normalizacion del Dataset
cls

echo ============================================
echo   PASO 2 - NORMALIZACION DEL TEXTO
echo   Clinica Dra. Jaanett Maldonado
echo ============================================
echo.

echo [1] Buscando dataset...

if not exist "datos\dataset.csv" (
    echo ERROR: No se encontro datos\dataset.csv
    pause
    exit /b
)

echo Dataset encontrado correctamente.
echo.

echo [2] Normalizando preguntas...
echo.

node js\normalizar.js

echo.
pause