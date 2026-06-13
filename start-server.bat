@echo off
:: ============================================================
:: start-server.bat — EduEnroll Local Development Server
:: Starts a local HTTP server so JPDB API calls work correctly.
:: ============================================================

echo.
echo  EduEnroll — Starting local server...
echo  Opening: http://localhost:8080
echo  Press Ctrl+C to stop.
echo.

:: Try Python 3 first (most machines have it)
where python >nul 2>&1
IF %ERRORLEVEL% EQU 0 (
    python -m http.server 8080
    goto :done
)

:: Fallback: Python 2
where python2 >nul 2>&1
IF %ERRORLEVEL% EQU 0 (
    python2 -m SimpleHTTPServer 8080
    goto :done
)

:: Fallback: npx serve (requires Node.js)
where npx >nul 2>&1
IF %ERRORLEVEL% EQU 0 (
    npx serve -l 8080 .
    goto :done
)

echo  ERROR: Could not find Python or Node.js.
echo  Please install Python (https://python.org) or Node.js (https://nodejs.org)
echo  and run this script again.
echo.
echo  Alternatively, install the VS Code "Live Server" extension and
echo  right-click index.html → "Open with Live Server".
pause

:done
