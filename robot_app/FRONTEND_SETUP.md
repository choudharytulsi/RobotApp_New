# Frontend Setup Guide

## ✅ Dependencies Installed

Dependencies successfully installed! Now you can start the app.

## 🚀 Start Frontend App

### Method 1: Using npx expo (Recommended)
```bash
cd robot_app
npx expo start
```

### Method 2: Using npm script
```bash
cd robot_app
npm start
```

## 📱 Run on Device/Emulator

### Android
```bash
npm run android
# or
npx expo start --android
```

### iOS (Mac only)
```bash
npm run ios
# or
npx expo start --ios
```

### Web
```bash
npm run web
# or
npx expo start --web
```

## 🔧 Important Configuration

### 1. API URL Configuration

Make sure the API URL is correct in `robot_app/utils/api.ts`:

```typescript
const API_BASE_URL = 'http://localhost:8000/api';
```

**For Mobile Device Testing:**
If testing on a physical device or emulator, use your computer's IP address instead of `localhost`:

```typescript
// Find your IP address:
// Windows: ipconfig
// Mac/Linux: ifconfig
const API_BASE_URL = 'http://192.168.1.100:8000/api'; // Replace with your IP
```

### 2. Backend Server Must Be Running

Make sure backend is running before testing frontend:
```bash
cd backend
python main.py
```

## 🧪 Testing Checklist

### 1. Check Backend is Running
- Open: http://localhost:8000/api/health
- Should return: `{"status": "success", "message": "API is healthy"}`

### 2. Test Login
- Open app
- Enter email: `test@example.com`
- Enter password: `test123`
- Click login
- Should navigate to dashboard

### 3. Test Dashboard
- Dashboard should load
- Robot status should display
- Location, battery, wifi should show
- Tasks should display

### 4. Test Manual Mode
- Click "Select Mode"
- Click "Manual Mode"
- Select counter
- Click "Go"
- Check console for API call

## 🐛 Troubleshooting

### Issue 1: Expo not found
**Solution:** Run `npm install` first

### Issue 2: Can't connect to backend
**Solution:** 
- Check backend is running
- Use computer's IP instead of localhost on mobile
- Check firewall settings

### Issue 3: Network error
**Solution:**
- Check API URL is correct
- Check backend CORS settings
- Check network connection

### Issue 4: Module not found
**Solution:**
```bash
npm install
# or
rm -rf node_modules
npm install
```

## 📝 Quick Start Commands

```bash
# 1. Install dependencies (if not done)
npm install

# 2. Start backend (in another terminal)
cd backend
python main.py

# 3. Start frontend
cd robot_app
npx expo start

# 4. Choose platform
# Press 'a' for Android
# Press 'i' for iOS
# Press 'w' for Web
```

## 🎯 Next Steps

1. ✅ Dependencies installed
2. ⏳ Start expo server
3. ⏳ Test login
4. ⏳ Test dashboard
5. ⏳ Test manual mode

## 📞 Common Commands

```bash
# Start development server
npx expo start

# Clear cache and start
npx expo start --clear

# Start with specific platform
npx expo start --android
npx expo start --ios
npx expo start --web

# Install dependencies
npm install

# Check for updates
npx expo install --check
```

---

**Dependencies installed! Now start the app with `npx expo start`** 🚀

