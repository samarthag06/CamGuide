@echo off
echo ========================================
echo    AuraCam Production Deployment
echo ========================================
echo.
echo This will deploy AuraCam to production
echo with automatic HTTPS for mobile access!
echo.
echo Step 1: Installing Vercel CLI...
npm install -g vercel
echo.
echo Step 2: Building the app...
npm run build
echo.
echo Step 3: Deploying to Vercel...
echo You'll get a production URL like: https://auracam.vercel.app
echo.
vercel --prod
echo.
echo ========================================
echo    Your AuraCam is now live!
echo ========================================
echo.
echo Production URL will be shown above
echo Mobile camera will work perfectly!
echo.
pause
