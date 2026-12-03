@echo off
title Paso 06 - Construccion del Vocabulario
cls



echo [1] Buscando dataset de entrenamiento...

if not exist "entrenamiento\dataset_entrenamiento.json" (
    echo.
    echo ERROR:
    echo No se encontro entrenamiento\dataset_entrenamiento.json
    echo.
    echo Ejecuta primero separar_dataset.bat
    echo.
    pause
    exit /b
)

echo [OK] dataset_entrenamiento.json encontrado.
echo.

echo [2] Construyendo vocabulario...
echo.

node js\vocabulario.js


if errorlevel 1 (
    echo.
    echo ============================================
    echo   ERROR DURANTE EL PROCESAMIENTO
    echo ============================================
    echo.
    pause
    exit /b
)


echo.
echo ============================================
echo   PASO 06 COMPLETADO
echo ============================================
echo.

echo Se genero:
echo datos\vocabulario.json
echo.

pause
