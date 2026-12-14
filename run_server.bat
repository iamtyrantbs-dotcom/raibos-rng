@echo off
set "TARGET_DIR=c:\Users\dogye\.gemini\antigravity\scratch\sols-rng-web"

echo ------------------------------------------
echo TARGET: %TARGET_DIR%
cd /d "%TARGET_DIR%"
echo CURRENT: %cd%
echo ------------------------------------------

if not exist "server.js" (
    echo [ERROR] server.js was not found in the target directory.
    pause
    exit /b
)

echo.
echo Starting Seed Server...
node server.js
pause
