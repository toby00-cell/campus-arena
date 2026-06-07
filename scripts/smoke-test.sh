#!/bin/bash

# CampusArena Smoke Test Script
# Tests basic API endpoints to verify deployment

API_URL="${API_URL:-http://localhost:4000/api/v1}"
FAILED=0

echo "🚀 Running CampusArena smoke tests..."
echo "API URL: $API_URL"
echo ""

# Test 1: Health check
echo "Test 1: Health check"
HEALTH_RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/health")
HEALTH_CODE=$(echo "$HEALTH_RESPONSE" | tail -n1)
HEALTH_BODY=$(echo "$HEALTH_RESPONSE" | head -n-1)

if [ "$HEALTH_CODE" = "200" ]; then
  echo "✅ PASS - Health check returned 200"
  echo "   Response: $HEALTH_BODY"
else
  echo "❌ FAIL - Health check returned $HEALTH_CODE"
  FAILED=$((FAILED + 1))
fi
echo ""

# Test 2: Register user
echo "Test 2: Register user"
REGISTER_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "smoke-test@example.com",
    "username": "smoketest",
    "password": "Test123456!",
    "university_id": "1"
  }')
REGISTER_CODE=$(echo "$REGISTER_RESPONSE" | tail -n1)
REGISTER_BODY=$(echo "$REGISTER_RESPONSE" | head -n-1)

if [ "$REGISTER_CODE" = "201" ] || [ "$REGISTER_CODE" = "200" ]; then
  echo "✅ PASS - User registration returned $REGISTER_CODE"
  echo "   Response: $REGISTER_BODY"
else
  echo "❌ FAIL - User registration returned $REGISTER_CODE"
  echo "   Response: $REGISTER_BODY"
  FAILED=$((FAILED + 1))
fi
echo ""

# Test 3: Login user
echo "Test 3: Login user"
LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "smoke-test@example.com",
    "password": "Test123456!"
  }')
LOGIN_CODE=$(echo "$LOGIN_RESPONSE" | tail -n1)
LOGIN_BODY=$(echo "$LOGIN_RESPONSE" | head -n-1)

if [ "$LOGIN_CODE" = "200" ]; then
  echo "✅ PASS - User login returned 200"
  echo "   Response: $LOGIN_BODY"
  # Extract token for subsequent tests
  TOKEN=$(echo "$LOGIN_BODY" | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
else
  echo "❌ FAIL - User login returned $LOGIN_CODE"
  echo "   Response: $LOGIN_BODY"
  FAILED=$((FAILED + 1))
fi
echo ""

# Test 4: Get leaderboard
echo "Test 4: Get leaderboard"
LEADERBOARD_RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/leaderboard/global?game_type=chess&page=1&limit=10")
LEADERBOARD_CODE=$(echo "$LEADERBOARD_RESPONSE" | tail -n1)
LEADERBOARD_BODY=$(echo "$LEADERBOARD_RESPONSE" | head -n-1)

if [ "$LEADERBOARD_CODE" = "200" ]; then
  echo "✅ PASS - Leaderboard returned 200"
else
  echo "❌ FAIL - Leaderboard returned $LEADERBOARD_CODE"
  echo "   Response: $LEADERBOARD_BODY"
  FAILED=$((FAILED + 1))
fi
echo ""

# Test 5: Get universities
echo "Test 5: Get universities"
UNIVERSITIES_RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/universities")
UNIVERSITIES_CODE=$(echo "$UNIVERSITIES_RESPONSE" | tail -n1)
UNIVERSITIES_BODY=$(echo "$UNIVERSITIES_RESPONSE" | head -n-1)

if [ "$UNIVERSITIES_CODE" = "200" ]; then
  echo "✅ PASS - Universities returned 200"
else
  echo "❌ FAIL - Universities returned $UNIVERSITIES_CODE"
  echo "   Response: $UNIVERSITIES_BODY"
  FAILED=$((FAILED + 1))
fi
echo ""

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $FAILED -eq 0 ]; then
  echo "✅ All tests passed!"
  exit 0
else
  echo "❌ $FAILED test(s) failed"
  exit 1
fi
