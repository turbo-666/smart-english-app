@echo off
echo ========================================
echo EnglishAI - Smart English Learning Platform
echo 2026第四届全国人工智能应用场景创新挑战赛
echo ========================================
echo.
echo Starting local server...
echo.
echo Please open your browser and visit:
echo http://localhost:8080
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

REM Try Node.js
where node >nul 2>nul
if %ERRORLEVEL% == 0 (
    echo Using Node.js to start server...
    npx serve -l 8080
    goto :end
)

REM Try Python
where python >nul 2>nul
if %ERRORLEVEL% == 0 (
    echo Using Python to start server...
    python -m http.server 8080
    goto :end
)

REM Try Python3
where python3 >nul 2>nul
if %ERRORLEVEL% == 0 (
    echo Using Python3 to start server...
    python3 -m http.server 8080
    goto :end
)

echo.
echo Error: No suitable server found!
echo.
echo Please install Node.js or Python, or simply open index.html in your browser.
echo.
echo Node.js: https://nodejs.org/
echo Python: https://www.python.org/downloads/
echo.

:end
pause