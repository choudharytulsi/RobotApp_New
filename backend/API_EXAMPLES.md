# API Request Examples

This document contains example JSON request bodies for all API endpoints that match your frontend forms.

## 🔐 Authentication Endpoints

### 1. Register (Create Account)

**Endpoint:** `POST /api/auth/register`

**Frontend Form:** `createaccount.tsx`

**Request Body (Email Mode):**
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

**Request Body (Mobile Mode):**
```json
{
    "full_name": "John Doe",
    "email": null,
    "mobile": "+1234567890",
    "password": "password123",
    "confirm_password": "password123",
    "mode": "mobile"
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

---

### 2. Login

**Endpoint:** `POST /api/auth/login`

**Frontend Form:** `login_page.tsx`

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

---

### 3. Forgot Password

**Endpoint:** `POST /api/auth/forgot-password`

**Frontend Form:** `forgot_password.tsx` (first step)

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

---

### 4. Reset Password

**Endpoint:** `POST /api/auth/reset-password`

**Frontend Form:** `forgot_password.tsx` (reset form)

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

---

## 🤖 Robot Endpoints

### 5. Get Dashboard Data

**Endpoint:** `GET /api/robot/dashboard/{user_id}`

**Frontend Page:** `dashboard.tsx`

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
            },
            {
                "id": 2,
                "task_name": "Navigate to Counter 2",
                "counter_name": "Counter 2",
                "status": "in_progress",
                "created_at": "2024-01-01T12:05:00"
            }
        ]
    }
}
```

---

### 6. Manual Mode Command

**Endpoint:** `POST /api/robot/manual-mode/{user_id}`

**Frontend Page:** `manual_mode.tsx`

**Request Body (Go to Counter):**
```json
{
    "counter_name": "Counter 1",
    "action": "go"
}
```

**Request Body (Joystick Control):**
```json
{
    "counter_name": "Counter 1",
    "action": "go",
    "joystick_x": 0.5,
    "joystick_y": 0.3
}
```

**Request Body (Arrow Control):**
```json
{
    "counter_name": "Counter 1",
    "action": "go",
    "arrow_direction": "up"
}
```

**Request Body (Emergency Stop):**
```json
{
    "counter_name": "Counter 1",
    "action": "emergency_stop"
}
```

**Request Body (Return to Dock):**
```json
{
    "counter_name": "Docking Station",
    "action": "return_to_dock"
}
```

**Response:**
```json
{
    "status": "success",
    "message": "Command 'go' executed successfully",
    "data": {
        "action": "go",
        "counter_name": "Counter 1",
        "joystick_x": 0.5,
        "joystick_y": 0.3,
        "arrow_direction": null,
        "current_location": "Counter 1",
        "robot_mode": "Manual Mode",
        "is_connected": true
    }
}
```

---

### 7. Get Robot Status

**Endpoint:** `GET /api/robot/status/{user_id}`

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

---

### 8. Update Robot Status

**Endpoint:** `PUT /api/robot/status/{user_id}`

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

---

### 9. Create Robot Task

**Endpoint:** `POST /api/robot/tasks/{user_id}`

**Request Body:**
```json
{
    "task_name": "Navigate to Counter 1",
    "counter_name": "Counter 1"
}
```

**Response:**
```json
{
    "status": "success",
    "message": "Task created successfully",
    "data": {
        "id": 1,
        "task_name": "Navigate to Counter 1",
        "counter_name": "Counter 1",
        "status": "pending",
        "created_at": "2024-01-01T12:00:00"
    }
}
```

---

### 10. Get Robot Tasks

**Endpoint:** `GET /api/robot/tasks/{user_id}`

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

---

## 📝 Field Name Mapping

### Frontend → Backend

| Frontend Field | Backend Field | Form/Page |
|---------------|---------------|-----------|
| `fullName` | `full_name` | createaccount.tsx |
| `email` | `email` | login_page.tsx, createaccount.tsx |
| `mobile` | `mobile` | createaccount.tsx |
| `password` | `password` | login_page.tsx, createaccount.tsx |
| `confirmPassword` | `confirm_password` | createaccount.tsx, forgot_password.tsx |
| `newPassword` | `new_password` | forgot_password.tsx |
| `role` | `role` | login_page.tsx |
| `rememberMe` | `remember_me` | login_page.tsx |
| `mode` | `mode` | createaccount.tsx |

---

## 🧪 cURL Examples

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
    "role": "Developer",
    "remember_me": false
  }'
```

### Get Dashboard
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

---

## 📋 Postman Collection

You can import these endpoints into Postman:

1. **Base URL:** `http://localhost:8000`
2. **Headers:** `Content-Type: application/json`

### Environment Variables
- `base_url`: `http://localhost:8000`
- `user_id`: `1` (after registration)
- `auth_token`: (if JWT is added later)

---

## ✅ Verification Checklist

- [x] Register endpoint matches createaccount.tsx form fields
- [x] Login endpoint matches login_page.tsx form fields
- [x] Forgot password endpoint matches forgot_password.tsx form fields
- [x] Reset password endpoint matches forgot_password.tsx reset form
- [x] Dashboard endpoint provides all data needed for dashboard.tsx
- [x] Manual mode endpoint supports all commands from manual_mode.tsx
- [x] All field names match frontend camelCase converted to snake_case
- [x] All responses follow standard format: `{status, message, data}`

