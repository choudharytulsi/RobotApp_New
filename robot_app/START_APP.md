# How to Start the Frontend App

## ⚠️ Important: Correct Directory

**You must be in the `robot_app/robot_app` directory, NOT `robot_app` directory!**

### Current Directory Structure:
```
C:\Users\sumit\Downloads\robot_app\
  ├── robot_app\          ← YOU NEED TO BE HERE!
  │   ├── app\
  │   ├── package.json
  │   ├── node_modules\
  │   └── ...
  └── backend\
```

## 🚀 Correct Steps

### Step 1: Navigate to Correct Directory

```bash
cd C:\Users\sumit\Downloads\robot_app\robot_app
```

### Step 2: Verify You're in the Right Place

```bash
# Check if package.json exists
dir package.json

# Check if node_modules exists
dir node_modules
```

### Step 3: Start Expo

```bash
npx expo start
```

## 📝 Complete Command Sequence

```bash
# 1. Go to correct directory
cd C:\Users\sumit\Downloads\robot_app\robot_app

# 2. Verify you're in the right place (should show package.json)
dir package.json

# 3. Start expo
npx expo start
```

## 🔍 Verify Correct Directory

**Correct Path:**
```
C:\Users\sumit\Downloads\robot_app\robot_app\package.json  ✅
```

**Wrong Path:**
```
C:\Users\sumit\Downloads\robot_app\package.json  ❌ (doesn't exist)
```

## 🎯 Quick Fix

**Copy and paste these commands one by one:**

```powershell
# Step 1: Go to correct directory
cd C:\Users\sumit\Downloads\robot_app\robot_app

# Step 2: Verify
pwd
# Should show: C:\Users\sumit\Downloads\robot_app\robot_app

# Step 3: Start expo
npx expo start
```

## 🐛 If Still Not Working

### Option 1: Use npm script
```bash
cd C:\Users\sumit\Downloads\robot_app\robot_app
npm start
```

### Option 2: Use full path
```bash
npx expo start --project-root C:\Users\sumit\Downloads\robot_app\robot_app
```

### Option 3: Check package.json location
```bash
# From any directory, find package.json
cd C:\Users\sumit\Downloads\robot_app
Get-ChildItem -Recurse -Filter package.json | Select-Object FullName
```

## ✅ Success Indicators

When expo starts successfully, you'll see:
- QR code in terminal
- "Metro waiting on..."
- Options to press 'a', 'i', 'w'
- No "Unable to find expo" error

## 📞 Still Having Issues?

1. **Check current directory:**
   ```bash
   pwd
   ```

2. **List files:**
   ```bash
   dir
   # Should see: app, package.json, node_modules, etc.
   ```

3. **Check expo is installed:**
   ```bash
   npm list expo
   ```

4. **Reinstall if needed:**
   ```bash
   npm install
   ```

---

**Remember: Always run commands from `robot_app/robot_app` directory!** 🎯

