@echo off
echo ========================================
echo    AuraCam Mobile Setup with ngrok
echo ========================================
echo.
echo Starting Vite development server...
start "AuraCam Dev Server" cmd /k "npm run dev"
echo.
echo Waiting 10 seconds for server to start...
timeout /t 10 /nobreak > nul
echo.
echo Starting ngrok HTTPS tunnel...
echo.
echo ========================================
echo    IMPORTANT: Look for the HTTPS URL!
echo ========================================
echo.
echo You'll see something like:
echo Forwarding  https://abc123.ngrok.io -> http://localhost:5173
echo.
echo Copy that HTTPS URL and open it on your mobile phone!
echo.
echo Press Ctrl+C to stop ngrok when done
echo.
ngrok http 5173
