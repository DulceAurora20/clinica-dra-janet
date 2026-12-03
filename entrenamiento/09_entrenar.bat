@echo off
title Paso 08 - Entrenamiento (red basica)
cls

echo ============================================
echo   Paso 08 - Entrenamiento (red basica)
echo ============================================
echo.

echo [1] Comprobando archivos necesarios...

if not exist "datos\vocabulario.json" (
    echo ERROR: Falta datos\vocabulario.json
    echo Ejecuta primero vocabulario.bat
    pause
    exit /b
)

if not exist "node_modules\@tensorflow\tfjs" (
    echo ERROR: TensorFlow.js no esta instalado.
    echo Ejecuta primero instalar_tensorflow.bat
    pause
    exit /b
)

echo [OK] Todo listo.
echo.

echo [2] Entrenando la red neuronal...
echo.

node js\entrenar.js

if errorlevel 1 (
    echo.
    echo ERROR: El entrenamiento fallo.
    pause
    exit /b
)

echo.
echo ============================================
echo   Paso 08 - Entrenamiento (red basica) COMPLETADO
echo ============================================
echo.
pause
