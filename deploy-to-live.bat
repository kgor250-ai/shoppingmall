@echo off
title Push Updates to Live Website
echo ============================================================
echo   Pushing Shopping Mall Updates to GitHub & Live Website
echo ============================================================
echo.

set "PATH=%LOCALAPPDATA%\MinGit\cmd;%PATH%"
cd /d "%~dp0"

echo [1/3] Adding all files to git...
git add .

echo.
echo [2/3] Checking committed changes...
git commit -m "feat: add cart, checkout, search filters, mobile dock and fix login error"

echo.
echo [3/3] Pushing updates to GitHub (Live Site)...
echo.
git push origin main

if %errorlevel% equ 0 (
    echo.
    echo ============================================================
    echo   SUCCESS! Pushed to GitHub successfully!
    echo   Vercel is now automatically rebuilding your live site.
    echo ============================================================
) else (
    echo.
    echo [NOTE] If GitHub asked for login, please sign in.
)

echo.
pause
