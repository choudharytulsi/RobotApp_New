# Quick Start Guide

## 🚀 Setup in 3 Steps

### Step 1: Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Run the Server

```bash
python main.py
```

Or:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Step 3: Test the API

Open your browser and visit:
- **API Docs:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/api/health

## 📝 Quick Test

### 1. Register a User

```bash
curl -X POST "http://localhost:8000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "confirm_password": "test123",
    "mode": "email"
  }'
```

### 2. Login

```bash
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123",
    "role": "Developer"
  }'
```

### 3. Get Dashboard

```bash
curl -X GET "http://localhost:8000/api/robot/dashboard/1"
```

## 📁 Project Structure

```
backend/
├── main.py              # FastAPI app entry point
├── database.py          # Database configuration
├── models.py            # SQLAlchemy models
├── schemas.py           # Pydantic schemas
├── requirements.txt     # Python dependencies
├── README.md           # Full documentation
├── API_EXAMPLES.md     # API request examples
└── routers/
    ├── __init__.py
    ├── auth.py         # Authentication endpoints
    ├── users.py        # User management endpoints
    └── robot.py        # Robot control endpoints
```

## 🔗 Frontend Integration

Update your frontend API calls to point to:
```
http://localhost:8000/api
```

### Example Frontend API Call (React Native/Expo)

```typescript
// Login
const login = async (email: string, password: string) => {
  const response = await fetch('http://localhost:8000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password,
      role: 'Developer',
      remember_me: false,
    }),
  });
  const data = await response.json();
  return data;
};
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change port in main.py or use:
uvicorn main:app --port 8001
```

### Database Issues
```bash
# Delete database and restart
rm database.db
python main.py
```

### CORS Issues
CORS is already configured to allow all origins. If you need to restrict it, edit `main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 📚 Next Steps

1. Read [README.md](README.md) for full documentation
2. Check [API_EXAMPLES.md](API_EXAMPLES.md) for request examples
3. Visit http://localhost:8000/docs for interactive API documentation
4. Integrate with your frontend application

## ✅ Verification

All endpoints are ready and match your frontend forms:

- ✅ Register (createaccount.tsx)
- ✅ Login (login_page.tsx)
- ✅ Forgot Password (forgot_password.tsx)
- ✅ Reset Password (forgot_password.tsx)
- ✅ Dashboard (dashboard.tsx)
- ✅ Manual Mode (manual_mode.tsx)

