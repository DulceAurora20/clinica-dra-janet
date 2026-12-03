@echo off
title Procesamiento del Dataset - Clinica IA
cls

echo ============================================
echo   PROCESAMIENTO DEL DATASET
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
echo [2] Ejecutando procesador...
echo.

node js\procesar.js

echo.
pause