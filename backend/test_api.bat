@echo off
REM Test API Endpoints for Windows

set BASE_URL=http://localhost:8000

echo === Testing Robot App Backend API ===
echo.

REM Test 1: Health Check
echo 1. Testing Health Check...
curl -X GET "%BASE_URL%/api/health"
echo.
echo.

REM Test 2: Register User
echo 2. Testing Register User...
curl -X POST "%BASE_URL%/api/auth/register" ^
  -H "Content-Type: application/json" ^
  -d "{\"full_name\": \"Test User\", \"email\": \"test@example.com\", \"password\": \"test123\", \"confirm_password\": \"test123\", \"mode\": \"email\"}"
echo.
echo.

REM Test 3: Login
echo 3. Testing Login...
curl -X POST "%BASE_URL%/api/auth/login" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\": \"test@example.com\", \"password\": \"test123\", \"role\": \"Developer\"}"
echo.
echo.

REM Test 4: Get Dashboard
echo 4. Testing Get Dashboard...
curl -X GET "%BASE_URL%/api/robot/dashboard/1"
echo.
echo.

echo === Tests Complete ===
pause

