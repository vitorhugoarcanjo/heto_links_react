@echo off
setlocal EnableExtensions DisableDelayedExpansion
title HETOSOFT - ATUALIZADOR
color 0B

rem ================================================================
rem CONFIGURACAO
rem ================================================================
set "MASCOTE_FOLDER=desktop-mascote"
set "APPDATA_MASCOTE=%AppData%\hetosoft-mascote-desktop"

set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
set "VENV=%ROOT%\backend\venv"
set "VPY=%VENV%\Scripts\python.exe"

echo.
echo ============================================================
echo              HETOSOFT - ATUALIZADOR DO SISTEMA
echo ============================================================
echo.
echo Pasta do projeto:
echo "%ROOT%"
echo.

rem ---------------------------------------------------------------
echo [1/6] Encerrando processos do Mascote (Electron) se abertos...
taskkill /F /IM electron.exe >nul 2>&1
timeout /t 1 /nobreak >nul
echo [OK] Processos verificados.

rem ---------------------------------------------------------------
echo.
echo [2/6] Puxando atualizacoes do Git...
where git >nul 2>&1
if errorlevel 1 goto ERROR_GIT
if not exist "%ROOT%\.git\HEAD" goto ERROR_NO_GIT

git -C "%ROOT%" pull --ff-only
if errorlevel 1 goto ERROR_PULL
echo [OK] Codigo atualizado.

rem ---------------------------------------------------------------
echo.
echo [3/6] Atualizando dependencias do Backend (Python)...
set "REQ="
if exist "%ROOT%\backend\requirements.txt" set "REQ=%ROOT%\backend\requirements.txt"
if not defined REQ if exist "%ROOT%\requirements.txt" set "REQ=%ROOT%\requirements.txt"
if not defined REQ goto ERROR_REQUIREMENTS

if not exist "%VPY%" (
    echo Ambiente virtual nao encontrado. Criando venv...
    where python >nul 2>&1
    if errorlevel 1 goto ERROR_PYTHON
    python -m venv "%VENV%"
    if errorlevel 1 goto ERROR_VENV
)

"%VPY%" -m pip install --upgrade pip
if errorlevel 1 goto ERROR_PIP
"%VPY%" -m pip install -r "%REQ%"
if errorlevel 1 goto ERROR_PIP
echo [OK] Backend atualizado.

rem ---------------------------------------------------------------
echo.
echo [4/6] Atualizando dependencias do Frontend (React/Three.js)...
if not exist "%ROOT%\frontend\package.json" goto ERROR_FRONTEND
where npm >nul 2>&1
if errorlevel 1 goto ERROR_NODE

pushd "%ROOT%\frontend"
if errorlevel 1 goto ERROR_FRONTEND
call npm install
set "RC=%ERRORLEVEL%"
popd
if not "%RC%"=="0" goto ERROR_NPM_FRONTEND
echo [OK] Frontend atualizado.

rem ---------------------------------------------------------------
echo.
echo [5/6] Atualizando dependencias do Mascote Desktop (Electron)...
call :FIND_MASCOTE
if not defined MASCOTE_PATH (
    echo [AVISO] Pasta desktop-mascote nao encontrada.
    goto AFTER_MASCOTE
)
echo Pasta do Mascote encontrada: "%MASCOTE_PATH%"
pushd "%MASCOTE_PATH%"
if errorlevel 1 goto ERROR_MASCOTE
call npm install
set "MRC=%ERRORLEVEL%"
popd
if not "%MRC%"=="0" goto ERROR_NPM_MASCOTE
echo [OK] Dependencias do Mascote atualizadas.
:AFTER_MASCOTE

rem ---------------------------------------------------------------
echo.
echo [6/6] Limpando cache antigo do Chromium do Mascote...
if not exist "%APPDATA_MASCOTE%" (
    echo [OK] Nenhum cache antigo encontrado.
    goto AFTER_CACHE
)
for %%C in ("Cache" "Code Cache" "GPUCache" "DawnCache" "DawnWebGPUCache") do (
    if exist "%APPDATA_MASCOTE%\%%~C" rmdir /s /q "%APPDATA_MASCOTE%\%%~C" >nul 2>&1
)
echo [OK] Cache limpo (preferencias preservadas).
:AFTER_CACHE

echo.
echo ============================================================
echo ATUALIZACAO CONCLUIDA COM SUCESSO!
echo ============================================================
echo.

if not exist "%ROOT%\iniciar_sistema.bat" goto FIM
set "START_NOW="
set /p "START_NOW=Deseja iniciar o sistema agora? (S/N): "
if /i not "%START_NOW%"=="S" goto FIM

pushd "%ROOT%"
call "%ROOT%\iniciar_sistema.bat"
popd

:FIM
pause
exit /b 0


rem ================================================================
rem SUBROTINAS
rem ================================================================

:FIND_MASCOTE
set "MASCOTE_PATH="
if defined MASCOTE_FOLDER (
    if exist "%ROOT%\%MASCOTE_FOLDER%\package.json" set "MASCOTE_PATH=%ROOT%\%MASCOTE_FOLDER%"
    exit /b 0
)

for %%D in (
    "desktop-mascote"
    "mascote"
    "mascote-desktop"
    "hetosoft-mascote-desktop"
    "desktop"
    "electron"
) do (
    if not defined MASCOTE_PATH (
        if exist "%ROOT%\%%~D\package.json" (
            if exist "%ROOT%\%%~D\main.js" set "MASCOTE_PATH=%ROOT%\%%~D"
        )
    )
)
exit /b 0


rem ================================================================
rem TRATAMENTO DE ERROS
rem ================================================================

:ERROR_GIT
echo [ERRO] Git nao encontrado no PATH.
goto ERROR
:ERROR_NO_GIT
echo [ERRO] Esta pasta nao possui repositorio Git (.git). Use o instalador primeiro.
goto ERROR
:ERROR_PULL
echo [ERRO] git pull falhou. Verifique internet ou alteracoes locais pendentes.
goto ERROR
:ERROR_REQUIREMENTS
echo [ERRO] requirements.txt nao encontrado.
goto ERROR
:ERROR_PYTHON
echo [ERRO] Python nao encontrado para recriar o venv.
goto ERROR
:ERROR_VENV
echo [ERRO] Falha ao criar backend\venv.
goto ERROR
:ERROR_PIP
echo [ERRO] Falha ao atualizar dependencias Python.
goto ERROR
:ERROR_NODE
echo [ERRO] Node.js/npm nao encontrados no PATH.
goto ERROR
:ERROR_FRONTEND
echo [ERRO] Pasta frontend\package.json nao encontrada.
goto ERROR
:ERROR_NPM_FRONTEND
echo [ERRO] npm install falhou no frontend.
goto ERROR
:ERROR_MASCOTE
echo [ERRO] Nao foi possivel acessar a pasta do Mascote.
goto ERROR
:ERROR_NPM_MASCOTE
echo [ERRO] npm install falhou na pasta do Mascote.
goto ERROR

:ERROR
echo.
echo ============================================================
echo ATUALIZACAO INTERROMPIDA
echo ============================================================
pause
exit /b 1