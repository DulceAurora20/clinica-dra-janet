@echo off
title Copiar el modelo a la pagina
cls

echo ============================================
echo   COPIAR MODELO ENTRENADO A LA PAGINA
echo ============================================
echo.

if not exist "modelo\modelo.json" (
    echo ERROR: No hay modelo entrenado.
    echo Ejecuta primero entrenar.bat o entrenar_mejorado.bat
    pause
    exit /b
)

echo [1] Copiando carpeta modelo...
xcopy /E /I /Y "modelo" "..\modelo" >nul

echo [2] Copiando TensorFlow.js para el navegador...
if exist "node_modules\@tensorflow\tfjs\dist\tf.min.js" (
    if not exist "..\vendor\tfjs" mkdir "..\vendor\tfjs"
    copy /Y "node_modules\@tensorflow\tfjs\dist\tf.min.js" "..\vendor\tfjs\tf.min.js" >nul
    echo [OK] tf.min.js copiado.
) else (
    echo [AVISO] No se encontro tf.min.js; la pagina lo descargara de internet.
)

echo.
echo ============================================
echo   LISTO
echo ============================================
echo Se copio a la carpeta de la pagina:
echo   modelo\   (modelo.json, pesos.bin, vocabulario.json, dominios.json)
echo   vendor\tfjs\tf.min.js
echo.
echo Abre la pagina con iniciar.bat y pregunta algo al asistente.
echo.
pause
