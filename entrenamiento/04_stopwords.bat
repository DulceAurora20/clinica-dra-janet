@echo off
title Paso 04 - Stopwords
cls


echo [1] Buscando dataset tokenizado...

if not exist "datos\dataset_tokens.json" (
    echo ERROR: No se encontro datos\dataset_tokens.json
    echo Ejecuta primero 3_tokenizar.bat
    pause
    exit /b
)

echo Dataset encontrado correctamente.
echo.
echo [2] Eliminando stopwords...
echo.

node js\stopwords.js

if errorlevel 1 (
    echo.
    echo ERROR durante el procesamiento.
    pause
    exit /b
)

echo.
echo ============================================
echo   PASO 04 COMPLETADO
echo ============================================
echo.
echo Se genero: datos\dataset_limpio.json
echo.
pause
