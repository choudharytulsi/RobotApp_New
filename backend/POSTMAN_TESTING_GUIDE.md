# Postman Testing Guide - Correct Usage

## ❌ Common Mistake

**Wrong URL:**
```
GET http://localhost:8000/api/robot/dashboard/user_id
```

**Error:**
```json
{
  "detail": [
    {
      "type": "int_parsing",
      "loc": ["path", "user_id"],
      "msg": "Input should be a valid integer, unable to parse string as an integer",
      "input": "user_id"
    }
  ]
}
```

## ✅ Correct Way

### Step 1: Login करें (पहले Login करना जरूरी है)

**Request:**
```
POST http://localhost:8000/api/auth/login
```

**Headers:**
```
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "email": "test@example.com",
  "password": "test123",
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
    "user_id": 1,  // ← यही actual user_id है!
    "full_name": "Test User",
    "email": "test@example.com",
    "role": "Developer"
  }
}
```

### Step 2: Dashboard API Call (user_id use करें)

**Request:**
```
GET http://localhost:8000/api/robot/dashboard/1
```
↑ यहाँ `1` actual user_id है (response में जो मिली)

**Headers:**
```
Content-Type: application/json
```

**Body:** 
❌ **GET request में body नहीं होता!** Body tab को "none" पर रखें।

**Response (Success):**
```json
{
  "status": "success",
  "message": "Dashboard data retrieved successfully",
  "data": {
    "user": {
      "id": 1,
      "full_name": "Test User",
      "email": "test@example.com",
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

## 📝 Complete Testing Flow

### 1. Register (अगर user नहीं है)

**POST** `http://localhost:8000/api/auth/register`

**Body:**
```json
{
  "full_name": "Test User",
  "email": "test@example.com",
  "password": "test123",
  "confirm_password": "test123",
  "mode": "email"
}
```

**Response में `user_id` note करें:**
```json
{
  "data": {
    "user_id": 1  // ← यही ID है
  }
}
```

### 2. Login

**POST** `http://localhost:8000/api/auth/login`

**Body:**
```json
{
  "email": "test@example.com",
  "password": "test123",
  "role": "Developer"
}
```

**Response में `user_id` confirm करें:**
```json
{
  "data": {
    "user_id": 1  // ← Same ID
  }
}
```

### 3. Get Dashboard

**GET** `http://localhost:8000/api/robot/dashboard/1`

**Body:** ❌ None (GET request में body नहीं)

### 4. Get Robot Status

**GET** `http://localhost:8000/api/robot/status/1`

**Body:** ❌ None

### 5. Manual Mode Command

**POST** `http://localhost:8000/api/robot/manual-mode/1`

**Body:**
```json
{
  "counter_name": "Counter 1",
  "action": "go"
}
```

## 🔍 How to Find Your User ID

### Method 1: Login Response
Login करने के बाद response में `user_id` मिलेगी।

### Method 2: Database Check
```bash
cd backend
python -c "from database import SessionLocal; from models import User; db = SessionLocal(); users = db.query(User).all(); [print(f'ID: {u.id}, Email: {u.email}') for u in users]"
```

### Method 3: Get All Users
```
GET http://localhost:8000/api/users/
```

## ⚠️ Important Points

1. **GET Request में Body नहीं होता** - Body tab को "none" पर रखें
2. **user_id एक number होना चाहिए** - "user_id" string नहीं, actual number (1, 2, 3, ...)
3. **पहले Login करें** - Login करने के बाद ही user_id मिलेगी
4. **URL में actual user_id use करें** - `http://localhost:8000/api/robot/dashboard/1` (not `/user_id`)

## 🎯 Quick Test Checklist

- [ ] Register करें → `user_id` note करें
- [ ] Login करें → `user_id` confirm करें
- [ ] Dashboard: `GET /api/robot/dashboard/{user_id}` → Body: none
- [ ] Status: `GET /api/robot/status/{user_id}` → Body: none
- [ ] Manual Mode: `POST /api/robot/manual-mode/{user_id}` → Body: JSON with command

## 💡 Example URLs

✅ **Correct:**
- `http://localhost:8000/api/robot/dashboard/1`
- `http://localhost:8000/api/robot/dashboard/2`
- `http://localhost:8000/api/robot/status/1`

❌ **Wrong:**
- `http://localhost:8000/api/robot/dashboard/user_id`
- `http://localhost:8000/api/robot/dashboard/{user_id}`
- `http://localhost:8000/api/robot/dashboard/1` (with body)

## 🚀 Postman Collection Setup

1. **Login Request:**
   - Method: POST
   - URL: `http://localhost:8000/api/auth/login`
   - Body: JSON (email, password)

2. **Dashboard Request:**
   - Method: GET
   - URL: `http://localhost:8000/api/robot/dashboard/{{user_id}}`
   - Body: None
   - Variables: `user_id` = 1 (from login response)

3. **Set Variable from Login Response:**
   - In Login request, go to "Tests" tab
   - Add script:
   ```javascript
   if (pm.response.code === 200) {
       const jsonData = pm.response.json();
       if (jsonData.data && jsonData.data.user_id) {
           pm.environment.set("user_id", jsonData.data.user_id);
       }
   }
   ```

4. **Use Variable in Dashboard:**
   - URL: `http://localhost:8000/api/robot/dashboard/{{user_id}}`

---

## 📞 Summary

**Problem:** URL me `user_id` string use kiya
**Solution:** Actual user ID number use karo (1, 2, 3, ...)
**Method:** Pehle login karo, response me user_id dekho, phir use karo

**Correct URL:** `http://localhost:8000/api/robot/dashboard/1`

