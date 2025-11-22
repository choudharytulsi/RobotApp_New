# 🚀 Quick Start Guide - Fix Directory Issue

## ⚠️ Problem

You're running the command from wrong directory:
- ❌ Wrong: `C:\Users\sumit\Downloads\robot_app`
- ✅ Correct: `C:\Users\sumit\Downloads\robot_app\robot_app`

## ✅ Solution - 3 Easy Steps

### Step 1: Open PowerShell/Command Prompt

### Step 2: Copy and paste this command:

```bash
cd C:\Users\sumit\Downloads\robot_app\robot_app
```

### Step 3: Start Expo:

```bash
npx expo start
```

## 🎯 Or Use the Batch File

I've created a batch file for you. Just double-click:

**`robot_app/start_frontend.bat`**

## 📝 Complete Command (Copy All):

```bash
cd C:\Users\sumit\Downloads\robot_app\robot_app && npx expo start
```

## 🔍 How to Verify You're in the Right Directory

**Run this command:**
```bash
cd
```

**Should show:**
```
C:\Users\sumit\Downloads\robot_app\robot_app
```

**NOT:**
```
C:\Users\sumit\Downloads\robot_app
```

## ✅ Success!

When expo starts, you'll see:
- QR code
- Metro bundler running
- Options: Press 'a' for Android, 'i' for iOS, 'w' for Web

## 🎉 That's It!

Once expo starts, you can:
1. Press 'w' to open in web browser
2. Press 'a' for Android emulator
3. Scan QR code for physical device

---

**Always run from: `robot_app\robot_app` directory!** 🎯

