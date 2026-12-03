@echo off
title Paso 05 - Separacion del Dataset
cls

echo ============================================
echo   PASO 05 - SEPARACION DEL DATASET
echo   Entrenamiento (80%%) y Prueba (20%%)
echo ============================================
echo.

echo [1] Buscando dataset limpio...

if not exist "datos\dataset_limpio.json" (
    echo.
    echo ERROR: No se encontro datos\dataset_limpio.json
    echo Ejecuta primero stopwords.bat
    echo.
    pause
    exit /b
)

echo [OK] dataset_limpio.json encontrado.
echo.

echo [2] Separando por dominio...
echo.

node js\separar_dataset.js

if errorlevel 1 (
    echo.
    echo ERROR: La separacion fallo.
    pause
    exit /b
)

echo.
echo ============================================
echo   PASO 05 COMPLETADO
echo ============================================
echo.
echo Se generaron:
echo entrenamiento\dataset_entrenamiento.json
echo prueba\dataset_prueba.json
echo.

pause
