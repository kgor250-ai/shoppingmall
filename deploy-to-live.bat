@echo off
title Push Updates to Live Website
echo ============================================================
echo   Pushing Shopping Mall Updates to GitHub & Live Website
echo ============================================================
echo.

cd /d "%~dp0"

echo [1/3] Checking Git status...
git status
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Git is not found in PATH or not installed.
    echo Please commit and push using VS Code Source Control (Ctrl+Shift+G)
    echo or install Git from https://git-scm.com
    pause
    exit /b %errorlevel%
)

echo.
echo [2/3] Adding modified and new files...
git add .

echo.
echo [3/3] Committing updates...
git commit -m "feat: add cart drawer, checkout flow, search filters, mobile dock, and fix login server error"

echo.
echo [4/4] Pushing to live GitHub main branch...
git push origin main

echo.
echo ============================================================
echo   SUCCESS! Pushed to GitHub.
echo   Vercel will automatically rebuild and update your live site!
echo ============================================================
pause
