#!/bin/bash

# Test API Endpoints
BASE_URL="http://localhost:8000"

echo "=== Testing Robot App Backend API ==="
echo ""

# Test 1: Health Check
echo "1. Testing Health Check..."
curl -X GET "$BASE_URL/api/health" | python -m json.tool
echo ""
echo ""

# Test 2: Register User
echo "2. Testing Register User..."
curl -X POST "$BASE_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "confirm_password": "test123",
    "mode": "email"
  }' | python -m json.tool
echo ""
echo ""

# Test 3: Login
echo "3. Testing Login..."
curl -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123",
    "role": "Developer"
  }' | python -m json.tool
echo ""
echo ""

# Test 4: Get Dashboard (assuming user_id = 1)
echo "4. Testing Get Dashboard..."
curl -X GET "$BASE_URL/api/robot/dashboard/1" | python -m json.tool
echo ""
echo ""

# Test 5: Get Robot Status
echo "5. Testing Get Robot Status..."
curl -X GET "$BASE_URL/api/robot/status/1" | python -m json.tool
echo ""
echo ""

# Test 6: Manual Mode Command
echo "6. Testing Manual Mode Command..."
curl -X POST "$BASE_URL/api/robot/manual-mode/1" \
  -H "Content-Type: application/json" \
  -d '{
    "counter_name": "Counter 1",
    "action": "go"
  }' | python -m json.tool
echo ""
echo ""

echo "=== Tests Complete ==="

