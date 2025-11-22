# Frontend Integration Guide

## API Base URL
```
http://localhost:8000/api
```

## 1. Login Integration

### Update `login_page.tsx`

Replace the `handleLogin` function:

```typescript
const handleLogin = async () => {
  setIsLoading(true);
  try {
    const response = await fetch('http://localhost:8000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        password: password,
        role: role,
        remember_me: rememberMe,
      }),
    });

    const data = await response.json();

    if (data.status === 'success') {
      // Store user data
      // You can use AsyncStorage or your storage utility
      console.log('Login successful:', data.data);
      router.push("/dashboard");
    } else {
      alert(data.message || 'Login failed');
    }
  } catch (error) {
    console.error('Login error:', error);
    alert('Login failed. Please try again.');
  } finally {
    setIsLoading(false);
  }
};
```

## 2. Register Integration

### Update `createaccount.tsx`

Replace the `handleRegister` function:

```typescript
const handleRegister = async () => {
  setIsLoading(true);
  try {
    const response = await fetch('http://localhost:8000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        full_name: fullName,
        email: mode === 'email' ? email : null,
        mobile: mode === 'mobile' ? mobile : null,
        password: password,
        confirm_password: confirmPassword,
        mode: mode,
      }),
    });

    const data = await response.json();

    if (data.status === 'success') {
      alert('Registration successful! Please login.');
      router.push("/login_page");
    } else {
      alert(data.message || data.detail || 'Registration failed');
    }
  } catch (error) {
    console.error('Registration error:', error);
    alert('Registration failed. Please try again.');
  } finally {
    setIsLoading(false);
  }
};
```

## 3. Forgot Password Integration

### Update `forgot_password.tsx`

Replace the `handleReset` function:

```typescript
const handleReset = async () => {
  setIsLoading(true);
  try {
    const response = await fetch('http://localhost:8000/api/auth/reset-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        new_password: newPassword,
        confirm_password: confirmPassword,
      }),
    });

    const data = await response.json();

    if (data.status === 'success') {
      alert('Password reset successful! Please login.');
      router.push("/login_page");
    } else {
      alert(data.message || data.detail || 'Password reset failed');
    }
  } catch (error) {
    console.error('Reset password error:', error);
    alert('Password reset failed. Please try again.');
  } finally {
    setIsLoading(false);
  }
};
```

## 4. Dashboard Integration

### Update `dashboard.tsx`

Add function to fetch dashboard data:

```typescript
const [dashboardData, setDashboardData] = useState(null);
const [userId, setUserId] = useState(1); // Get from login response or storage

useEffect(() => {
  fetchDashboardData();
}, []);

const fetchDashboardData = async () => {
  try {
    const response = await fetch(`http://localhost:8000/api/robot/dashboard/${userId}`);
    const data = await response.json();
    
    if (data.status === 'success') {
      setDashboardData(data.data);
      // Update robot status, tasks, etc.
    }
  } catch (error) {
    console.error('Dashboard data error:', error);
  }
};
```

## 5. Manual Mode Integration

### Update `manual_mode.tsx`

Add function to send manual mode commands:

```typescript
const sendManualCommand = async (counterName: string, action: string, joystickX?: number, joystickY?: number, arrowDirection?: string) => {
  try {
    const response = await fetch(`http://localhost:8000/api/robot/manual-mode/${userId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        counter_name: counterName,
        action: action,
        joystick_x: joystickX,
        joystick_y: joystickY,
        arrow_direction: arrowDirection,
      }),
    });

    const data = await response.json();
    
    if (data.status === 'success') {
      console.log('Command executed:', data.data);
      // Update UI or show success message
    } else {
      alert(data.message || 'Command failed');
    }
  } catch (error) {
    console.error('Manual command error:', error);
    alert('Command failed. Please try again.');
  }
};

// Use in your Go button:
const handleGo = () => {
  sendManualCommand(selectedCounter, 'go');
};

// Use in emergency stop:
const handleEmergencyStop = () => {
  sendManualCommand(selectedCounter, 'emergency_stop');
};

// Use in return to dock:
const handleReturnToDock = () => {
  sendManualCommand('Docking Station', 'return_to_dock');
};
```

## 6. Create API Service File (Optional)

Create `robot_app/utils/api.ts`:

```typescript
const API_BASE_URL = 'http://localhost:8000/api';

export const api = {
  // Auth
  login: async (email: string, password: string, role: string, rememberMe: boolean) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role, remember_me: rememberMe }),
    });
    return response.json();
  },

  register: async (data: {
    full_name: string;
    email?: string;
    mobile?: string;
    password: string;
    confirm_password: string;
    mode: string;
  }) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  resetPassword: async (email: string, newPassword: string, confirmPassword: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, new_password: newPassword, confirm_password: confirmPassword }),
    });
    return response.json();
  },

  // Dashboard
  getDashboard: async (userId: number) => {
    const response = await fetch(`${API_BASE_URL}/robot/dashboard/${userId}`);
    return response.json();
  },

  // Robot
  getRobotStatus: async (userId: number) => {
    const response = await fetch(`${API_BASE_URL}/robot/status/${userId}`);
    return response.json();
  },

  manualModeCommand: async (userId: number, command: {
    counter_name: string;
    action: string;
    joystick_x?: number;
    joystick_y?: number;
    arrow_direction?: string;
  }) => {
    const response = await fetch(`${API_BASE_URL}/robot/manual-mode/${userId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
    });
    return response.json();
  },
};
```

Then use in your components:

```typescript
import { api } from '../utils/api';

// Login
const handleLogin = async () => {
  const result = await api.login(email, password, role, rememberMe);
  if (result.status === 'success') {
    router.push("/dashboard");
  }
};
```

## 7. Store User Data

After successful login, store user data:

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// After login
await AsyncStorage.setItem('user_id', data.data.user_id.toString());
await AsyncStorage.setItem('user_data', JSON.stringify(data.data));

// Get user ID when needed
const userId = await AsyncStorage.getItem('user_id');
```

## Testing Checklist

- [ ] Login works
- [ ] Registration works
- [ ] Password reset works
- [ ] Dashboard loads data
- [ ] Manual mode commands work
- [ ] Error handling works
- [ ] Loading states work

## Important Notes

1. **CORS**: Backend CORS is configured to allow all origins (for development)
2. **Error Handling**: Always check `data.status === 'success'` before proceeding
3. **User ID**: Store `user_id` from login response and use it for subsequent requests
4. **Network Errors**: Handle network errors with try-catch blocks
5. **Loading States**: Show loading indicators during API calls

## Next Steps

1. Update frontend code with API integration
2. Test all endpoints
3. Add error handling
4. Add loading states
5. Test complete user flow

