@echo off
color 0A
title Deploying to https://shoppingmall-pink.vercel.app/
echo ======================================================================
echo   UPDATING LIVE WEBSITE: https://shoppingmall-pink.vercel.app/
echo ======================================================================
echo.
set "PATH=%LOCALAPPDATA%\MinGit\cmd;%PATH%"
cd /d "C:\project\shoppingmall (3)\shoppingmall\shoppingmall"

echo Pushing updates to GitHub (shoppingmall-pink.vercel.app)...
git push origin main

echo.
if %errorlevel% equ 0 (
    echo ======================================================================
    echo   SUCCESS! Pushed to GitHub!
    echo   Vercel is now updating https://shoppingmall-pink.vercel.app/
    echo   Please check your live website in 1-2 minutes!
    echo ======================================================================
) else (
    echo [NOTE] If GitHub asked you to sign in, please complete the login in your browser.
)

echo.
pause
