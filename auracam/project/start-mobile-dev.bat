@echo off
echo ========================================
echo    AuraCam Mobile Development
echo ========================================
echo.
echo This starts a development server
echo optimized for mobile sensor access!
echo.
echo Step 1: Starting development server...
start "AuraCam Dev" cmd /k "npm run dev -- --host"
echo.
echo Step 2: Getting your IP address...
ipconfig | findstr "IPv4"
echo.
echo Step 3: Mobile Setup Instructions:
echo.
echo 1. Connect your phone to the SAME WiFi network
echo 2. Open Chrome on your phone
echo 3. Go to: http://YOUR_IP:5173
echo 4. Grant camera permissions
echo 5. Test IMU sensors (rotate phone)
echo.
echo Note: Some browsers may require HTTPS for sensors
echo If sensors don't work, try Chrome's "Insecure origins" flag
echo.
echo Press any key to continue...
pause > nul
