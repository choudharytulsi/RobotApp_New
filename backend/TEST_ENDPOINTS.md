# Testing API Endpoints

## Quick Test Guide

### 1. Test Health Check
```bash
curl http://localhost:8000/api/health
```

Expected Response:
```json
{
  "status": "success",
  "message": "API is healthy",
  "data": {}
}
```

### 2. Register a New User

**Endpoint:** `POST http://localhost:8000/api/auth/register`

**Request Body:**
```json
{
  "full_name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirm_password": "password123",
  "mode": "email"
}
```

**Using cURL:**
```bash
curl -X POST "http://localhost:8000/api/auth/register" ^
  -H "Content-Type: application/json" ^
  -d "{\"full_name\": \"John Doe\", \"email\": \"john@example.com\", \"password\": \"password123\", \"confirm_password\": \"password123\", \"mode\": \"email\"}"
```

**Expected Response:**
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "user_id": 1,
    "full_name": "John Doe",
    "email": "john@example.com",
    "mobile": null,
    "role": "Developer"
  }
}
```

### 3. Login

**Endpoint:** `POST http://localhost:8000/api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123",
  "role": "Developer",
  "remember_me": false
}
```

**Using cURL:**
```bash
curl -X POST "http://localhost:8000/api/auth/login" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\": \"john@example.com\", \"password\": \"password123\", \"role\": \"Developer\", \"remember_me\": false}"
```

**Expected Response:**
```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "user_id": 1,
    "full_name": "John Doe",
    "email": "john@example.com",
    "mobile": null,
    "role": "Developer",
    "remember_me": false,
    "login_record_id": 1
  }
}
```

### 4. Get Dashboard Data

**Endpoint:** `GET http://localhost:8000/api/robot/dashboard/1`

**Using cURL:**
```bash
curl http://localhost:8000/api/robot/dashboard/1
```

**Expected Response:**
```json
{
  "status": "success",
  "message": "Dashboard data retrieved successfully",
  "data": {
    "user": {
      "id": 1,
      "full_name": "John Doe",
      "email": "john@example.com",
      "role": "Developer"
    },
    "robot_status": {
      "current_location": "Counter 1",
      "robot_mode": "Manual Mode",
      "battery_level": 78,
      "wifi_strength": 4,
      "is_connected": true
    },
    "tasks": []
  }
}
```

### 5. Get Robot Status

**Endpoint:** `GET http://localhost:8000/api/robot/status/1`

**Using cURL:**
```bash
curl http://localhost:8000/api/robot/status/1
```

### 6. Manual Mode Command

**Endpoint:** `POST http://localhost:8000/api/robot/manual-mode/1`

**Request Body:**
```json
{
  "counter_name": "Counter 1",
  "action": "go"
}
```

**Using cURL:**
```bash
curl -X POST "http://localhost:8000/api/robot/manual-mode/1" ^
  -H "Content-Type: application/json" ^
  -d "{\"counter_name\": \"Counter 1\", \"action\": \"go\"}"
```

## Using Postman or Browser

1. **Open API Documentation:** http://localhost:8000/docs
2. Click on any endpoint to expand it
3. Click "Try it out" button
4. Enter request body (if needed)
5. Click "Execute" to test the endpoint

## Using Python requests

```python
import requests

# Register
response = requests.post(
    "http://localhost:8000/api/auth/register",
    json={
        "full_name": "John Doe",
        "email": "john@example.com",
        "password": "password123",
        "confirm_password": "password123",
        "mode": "email"
    }
)
print(response.json())

# Login
response = requests.post(
    "http://localhost:8000/api/auth/login",
    json={
        "email": "john@example.com",
        "password": "password123",
        "role": "Developer"
    }
)
print(response.json())
```

## All Available Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Forgot password
- `POST /api/auth/reset-password` - Reset password

### Users
- `GET /api/users/{user_id}` - Get user by ID
- `GET /api/users/{user_id}/login-records` - Get login history
- `GET /api/users/` - Get all users

### Robot
- `GET /api/robot/status/{user_id}` - Get robot status
- `PUT /api/robot/status/{user_id}` - Update robot status
- `GET /api/robot/tasks/{user_id}` - Get robot tasks
- `POST /api/robot/tasks/{user_id}` - Create robot task
- `POST /api/robot/manual-mode/{user_id}` - Manual mode commands
- `GET /api/robot/dashboard/{user_id}` - Get dashboard data

