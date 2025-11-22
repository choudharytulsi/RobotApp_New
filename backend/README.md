# Robot App Backend API

FastAPI backend for the Robot Control Application with SQLite database.

## 🚀 Setup

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Run the Server

```bash
python main.py
```

Or using uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at: `http://localhost:8000`

### 3. API Documentation

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 📋 API Endpoints

### Authentication Endpoints

#### 1. Register User
**POST** `/api/auth/register`

**Request Body:**
```json
{
    "full_name": "John Doe",
    "email": "john@example.com",
    "mobile": null,
    "password": "password123",
    "confirm_password": "password123",
    "mode": "email"
}
```

**Response:**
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

#### 2. Login
**POST** `/api/auth/login`

**Request Body:**
```json
{
    "email": "john@example.com",
    "password": "password123",
    "role": "Developer",
    "remember_me": false
}
```

**Response:**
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

#### 3. Forgot Password
**POST** `/api/auth/forgot-password`

**Request Body:**
```json
{
    "email": "john@example.com"
}
```

**Response:**
```json
{
    "status": "success",
    "message": "Password reset link has been sent to your email",
    "data": {
        "email": "john@example.com"
    }
}
```

#### 4. Reset Password
**POST** `/api/auth/reset-password`

**Request Body:**
```json
{
    "email": "john@example.com",
    "new_password": "newpassword123",
    "confirm_password": "newpassword123"
}
```

**Response:**
```json
{
    "status": "success",
    "message": "Password reset successfully",
    "data": {
        "user_id": 1,
        "email": "john@example.com"
    }
}
```

### User Endpoints

#### 5. Get User
**GET** `/api/users/{user_id}`

**Response:**
```json
{
    "status": "success",
    "message": "User retrieved successfully",
    "data": {
        "id": 1,
        "full_name": "John Doe",
        "email": "john@example.com",
        "mobile": null,
        "role": "Developer",
        "is_active": true,
        "created_at": "2024-01-01T12:00:00"
    }
}
```

#### 6. Get User Login Records
**GET** `/api/users/{user_id}/login-records?limit=10`

**Response:**
```json
{
    "status": "success",
    "message": "Login records retrieved successfully",
    "data": {
        "user_id": 1,
        "records": [
            {
                "id": 1,
                "email": "john@example.com",
                "role": "Developer",
                "login_time": "2024-01-01T12:00:00"
            }
        ]
    }
}
```

### Robot Endpoints

#### 7. Get Robot Status
**GET** `/api/robot/status/{user_id}`

**Response:**
```json
{
    "status": "success",
    "message": "Robot status retrieved successfully",
    "data": {
        "id": 1,
        "user_id": 1,
        "current_location": "Counter 1",
        "robot_mode": "Manual Mode",
        "battery_level": 78,
        "wifi_strength": 4,
        "is_connected": true,
        "updated_at": "2024-01-01T12:00:00"
    }
}
```

#### 8. Update Robot Status
**PUT** `/api/robot/status/{user_id}`

**Request Body:**
```json
{
    "current_location": "Counter 2",
    "robot_mode": "Manual Mode",
    "battery_level": 75,
    "wifi_strength": 4,
    "is_connected": true
}
```

#### 9. Get Robot Tasks
**GET** `/api/robot/tasks/{user_id}`

**Response:**
```json
{
    "status": "success",
    "message": "Tasks retrieved successfully",
    "data": {
        "tasks": [
            {
                "id": 1,
                "task_name": "Navigate to Counter 1",
                "counter_name": "Counter 1",
                "status": "pending",
                "created_at": "2024-01-01T12:00:00",
                "completed_at": null
            }
        ],
        "total": 1
    }
}
```

#### 10. Create Robot Task
**POST** `/api/robot/tasks/{user_id}`

**Request Body:**
```json
{
    "task_name": "Navigate to Counter 1",
    "counter_name": "Counter 1"
}
```

#### 11. Manual Mode Command
**POST** `/api/robot/manual-mode/{user_id}`

**Request Body:**
```json
{
    "counter_name": "Counter 1",
    "action": "go",
    "joystick_x": 0.5,
    "joystick_y": 0.3,
    "arrow_direction": "up"
}
```

**Actions:**
- `"go"` - Navigate to counter
- `"emergency_stop"` - Emergency stop
- `"return_to_dock"` - Return to docking station

#### 12. Get Dashboard Data
**GET** `/api/robot/dashboard/{user_id}`

**Response:**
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
        "tasks": [
            {
                "id": 1,
                "task_name": "Navigate to Counter 1",
                "counter_name": "Counter 1",
                "status": "pending",
                "created_at": "2024-01-01T12:00:00"
            }
        ]
    }
}
```

## 🧪 Testing with cURL

### Register
```bash
curl -X POST "http://localhost:8000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "confirm_password": "password123",
    "mode": "email"
  }'
```

### Login
```bash
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123",
    "role": "Developer"
  }'
```

### Get Dashboard (replace {user_id} with actual user ID)
```bash
curl -X GET "http://localhost:8000/api/robot/dashboard/1"
```

### Manual Mode Command
```bash
curl -X POST "http://localhost:8000/api/robot/manual-mode/1" \
  -H "Content-Type: application/json" \
  -d '{
    "counter_name": "Counter 1",
    "action": "go"
  }'
```

## 📁 Database

The SQLite database (`database.db`) will be created automatically in the backend directory when you first run the application.

### Tables:
- `users` - User accounts
- `login_records` - Login history
- `robot_tasks` - Robot tasks
- `robot_status` - Robot status information

## 🔒 Security Notes

- Passwords are hashed using bcrypt
- CORS is enabled for all origins (change in production)
- Email validation is enforced
- Password confirmation is validated

## 📝 Field Mapping (Frontend to Backend)

### Login Form
- `email` → `email`
- `password` → `password`
- `role` → `role` (optional)
- `rememberMe` → `remember_me` (optional)

### Register Form
- `fullName` → `full_name`
- `email` → `email` (when mode is "email")
- `mobile` → `mobile` (when mode is "mobile")
- `password` → `password`
- `confirmPassword` → `confirm_password`
- `mode` → `mode` (optional, default: "email")

### Forgot Password Form
- `email` → `email`

### Reset Password Form
- `email` → `email`
- `newPassword` → `new_password`
- `confirmPassword` → `confirm_password`

## 🛠️ Development

To run in development mode with auto-reload:

```bash
uvicorn main:app --reload
```

To check API documentation interactively, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

