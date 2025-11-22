# User ID कैसे काम करता है (How User ID Works)

## 🔄 Complete Flow

### 1. Registration (पहली बार Sign Up)
जब user register करता है:

```json
POST /api/auth/register
{
  "full_name": "Test User",
  "email": "test@example.com",
  "password": "test123",
  "confirm_password": "test123",
  "mode": "email"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "user_id": 1,  // ← यही user_id है!
    "full_name": "Test User",
    "email": "test@example.com",
    "role": "Developer"
  }
}
```

### 2. Login (Login करने पर)
जब user login करता है:

```json
POST /api/auth/login
{
  "email": "test@example.com",
  "password": "test123"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "user_id": 1,  // ← यही user_id है!
    "full_name": "Test User",
    "email": "test@example.com",
    "role": "Developer"
  }
}
```

### 3. User ID Storage (AsyncStorage में Save)

Login के बाद, `login_page.tsx` में automatically user_id save हो जाती है:

```typescript
// login_page.tsx (line 42)
await AsyncStorage.setItem("user_id", response.data.user_id.toString());
```

### 4. Dashboard में Use (Automatic)

Dashboard page automatically AsyncStorage से user_id read करता है:

```typescript
// dashboard.tsx (line 73-78)
const storedUserId = await AsyncStorage.getItem("user_id");
if (storedUserId) {
  const uid = parseInt(storedUserId);  // "1" → 1
  setUserId(uid);
  
  const response = await api.getDashboard(uid);  // ✅ Correct user_id use हो रही है
}
```

## 📝 Summary

**आपको manually कुछ नहीं करना है!**

1. ✅ User register करता है → Backend `user_id` generate करता है (1, 2, 3, ...)
2. ✅ User login करता है → Backend `user_id` return करता है
3. ✅ Frontend automatically `user_id` को AsyncStorage में save करता है
4. ✅ Dashboard automatically AsyncStorage से `user_id` read करता है
5. ✅ सभी API calls में automatically correct `user_id` use होती है

## 🔍 कैसे Check करें कि User ID सही है?

### Method 1: Postman में Login करें

```bash
POST http://localhost:8000/api/auth/login
{
  "email": "test@example.com",
  "password": "test123"
}
```

Response में `user_id` देखें:
```json
{
  "data": {
    "user_id": 1  // ← यही ID है
  }
}
```

### Method 2: Database में Check करें

```bash
# SQLite database check करें
sqlite3 backend/database.db
SELECT id, email, full_name FROM users;
```

### Method 3: Frontend Console में Check करें

Login के बाद, React Native console में:
```javascript
// Check AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';
const userId = await AsyncStorage.getItem('user_id');
console.log('User ID:', userId);
```

## 🧪 Testing

### Test Case 1: नया User Register करें
1. Register करें → `user_id: 1` मिलेगी
2. Login करें → Same `user_id: 1` मिलेगी
3. Dashboard open करें → `user_id: 1` use होगी

### Test Case 2: दूसरा User Register करें
1. नया email से register करें → `user_id: 2` मिलेगी
2. Login करें → `user_id: 2` मिलेगी
3. Dashboard open करें → `user_id: 2` use होगी

## ⚠️ Important Notes

1. **हर user की अलग user_id होती है** - 1, 2, 3, 4, ...
2. **user_id automatically manage होती है** - आपको manually set नहीं करनी है
3. **Login के बाद ही dashboard काम करेगा** - क्योंकि `user_id` login response में आती है
4. **AsyncStorage में save होती है** - App close करने के बाद भी रहेगी (जब तक logout नहीं करते)

## 🚀 Current Implementation Status

✅ **Login** - user_id automatically save हो रही है
✅ **Dashboard** - user_id automatically read हो रही है
✅ **Manual Mode** - user_id automatically use हो रही है
✅ **All API Calls** - सभी में correct user_id use हो रही है

## 💡 क्या आपको कुछ change करना है?

**नहीं!** Code already perfect है। आपको कुछ नहीं करना है।

बस:
1. User को register करने दें
2. User को login करने दें
3. Dashboard automatically correct user_id use करेगा

## 🔗 Related Files

- `robot_app/app/login_page.tsx` - User ID save करता है
- `robot_app/app/dashboard.tsx` - User ID read करता है
- `robot_app/app/manual_mode.tsx` - User ID use करता है
- `robot_app/utils/api.ts` - API calls में user_id pass करता है

## 📞 Questions?

अगर कोई question है:
1. Check करें कि login successful हुआ है या नहीं
2. Check करें कि AsyncStorage में `user_id` save हुई है या नहीं
3. Check करें कि dashboard API call में correct `user_id` जा रही है या नहीं

---

**आपका code already perfect है! 🎉**

