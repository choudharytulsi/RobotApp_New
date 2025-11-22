@echo off
echo ========================================
echo   Starting Robot App Frontend
echo ========================================
echo.

cd robot_app

echo Current directory:
cd

echo.
echo Checking if package.json exists...
if exist package.json (
    echo ✅ Found package.json
) else (
    echo ❌ package.json not found!
    echo Please make sure you're running this from the correct directory.
    pause
    exit /b 1
)

echo.
echo Starting Expo...
echo.

npx expo start

pause

