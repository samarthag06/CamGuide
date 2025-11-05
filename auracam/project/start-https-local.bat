@echo off
echo ========================================
echo    AuraCam with Local HTTPS
echo ========================================
echo.
echo This creates a local HTTPS server
echo that works with mobile sensors!
echo.
echo Step 1: Installing mkcert for local HTTPS...
winget install FiloSottile.mkcert
echo.
echo Step 2: Creating local SSL certificates...
mkcert -install
mkcert localhost 192.168.31.151
echo.
echo Step 3: Starting HTTPS server...
echo.
echo Your mobile URL will be:
echo https://192.168.31.151:5173
echo.
echo Mobile sensors (IMU) will work perfectly!
echo.
npm run dev -- --https --host
echo.
pause
