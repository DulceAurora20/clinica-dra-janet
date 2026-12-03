@echo off
title Paso 07 - Vectorizacion del Dataset
cls

echo ============================================
echo   PASO 07 - VECTORIZACION
echo   Texto a numeros (Bag of Words + One-Hot)
echo ============================================
echo.

echo [1] Buscando archivos necesarios...

if not exist "entrenamiento\dataset_entrenamiento.json" (
    echo ERROR: Falta entrenamiento\dataset_entrenamiento.json
    echo Ejecuta primero separar_dataset.bat
    pause
    exit /b
)

if not exist "prueba\dataset_prueba.json" (
    echo ERROR: Falta prueba\dataset_prueba.json
    echo Ejecuta primero separar_dataset.bat
    pause
    exit /b
)

if not exist "datos\vocabulario.json" (
    echo ERROR: Falta datos\vocabulario.json
    echo Ejecuta primero vocabulario.bat
    pause
    exit /b
)

echo [OK] Archivos encontrados.
echo.

echo [2] Vectorizando preguntas...
echo.

node js\vectorizar.js

if errorlevel 1 (
    echo.
    echo ERROR: La vectorizacion fallo.
    pause
    exit /b
)

echo.
echo ============================================
echo   PASO 07 COMPLETADO
echo ============================================
echo.
pause
