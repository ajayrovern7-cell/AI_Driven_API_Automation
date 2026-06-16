# How to Use AI Triage Script for Error Analysis

## Overview

The `utils/ai-triage.js` script uses **Google Gemini AI** to automatically:
1. Detect test failures
2. Categorize them (Automation issue vs Application bug)
3. Suggest fixes or generate bug reports

---

## Setup: Enable AI Triage

### 1. Get Google Gemini API Key

```bash
# Go to: https://ai.google.dev/
# Create free account → Get API key
# Copy your API key
```

### 2. Add API Key to .env
```bash
# Edit .env file
echo "GEMINI_API_KEY=your-api-key-here" >> .env
```

### 3. Install Required Package (if not installed)
```bash
npm install @google/genai
```

---

## How to Use AI Triage

### **Scenario 1: Run Tests, Get Failures, Analyze with AI**

```bash
# Step 1: Run tests (will create failures)
npx playwright test

# Step 2: Analyze failures with AI
node utils/ai-triage.js

# Output will show:
# 🤖 AI Triage Agent Initiated...
# 🚨 Detected 2 failure(s). Consulting AI...
# ---------- TRIAGING: Test Name ----------
# [AI Analysis and suggestions]
```

---

### **Scenario 2: AI Identifies BUCKET A (Automation Issue)**

**Example Output:**
```
---------- TRIAGING: POST /api/endpoint ----------

✅ BUCKET A: Test Automation Failure Detected

ISSUE: Hardcoded status code doesn't match actual API response
- Expected: 201
- Received: 200

ROOT CAUSE: API design changed - POST now returns 200 instead of 201

SOLUTION:
Update discovered-apis.json for this endpoint:

{
  "endpoint": "/api/endpoint",
  "method": "POST",
  "expectedStatus": 200,  // ← Change from 201 to 200
  "customAssertions": ["validateStatusCode", "validateResponseTruthy"]
}

Then regenerate tests:
$ rm -rf tests && node generate-tests-fast.js discovered-apis.json
$ npx playwright test
```

---

### **Scenario 3: AI Identifies BUCKET B (Application Bug)**

**Example Output:**
```
---------- TRIAGING: GET /admin/api/v1/User/GetUserEmail ----------

❌ BUCKET B: Application Bug Detected

TEST CODE IS CORRECT. Server Issue Found.

BUG REPORT (copy-paste to backend team):
---
**Title:** UserRole/GetUserDetailsByUserName returns 200 instead of 401 for invalid users

**Endpoint:** GET /admin/api/v1/UserRole/GetUserDetailsByUserName/{username}

**Environment:** Production

**Issue:** 
Test expects 401 Unauthorized for invalid user "invalid.user@example.com"
but API returns 200 OK

**Expected Behavior:**
API should validate username and return 401 if user doesn't exist

**Actual Behavior:**
API accepts any username string and returns 200

**Steps to Reproduce:**
GET /admin/api/v1/UserRole/GetUserDetailsByUserName/invalid.user@example.com
Headers: { username: "invalid.user@example.com" }

**Impact:**
Security issue - API not validating user credentials

**Suggested Fix:**
Add server-side validation to reject invalid usernames with 401 response
---
```

---

## Step-by-Step Workflow

### **Complete Error Identification & Fix Cycle**

```bash
# Step 1: Run all tests
npx playwright test

# Step 2: Generate detailed report
npx playwright show-report

# Step 3: Use AI to analyze failures
node utils/ai-triage.js

# Step 4a: If BUCKET A (automation issue)
# - Read AI suggestions
# - Update discovered-apis.json or test-config.ts
# - Regenerate: rm -rf tests && node generate-tests-fast.js discovered-apis.json
# - Re-test: npx playwright test

# Step 4b: If BUCKET B (application bug)
# - Copy AI bug report
# - Send to backend team
# - Mark test as expected-to-fail (if needed)
# - Continue with other tests

# Step 5: Run tests again
npx playwright test

# Step 6: Verify all tests pass
npx playwright show-report
```

---

## Real-World Examples

### **Example 1: Status Code Mismatch (BUCKET A)**

**Test Output:**
```
❌ expect(response.status()).toBe(200)
   Received: 201
```

**AI Analysis:**
```
BUCKET A: API behavior change
Solution: Update expectedStatus to 201 in discovered-apis.json
```

**Fix:**
```bash
# Edit discovered-apis.json
# Change expectedStatus: 200 to 201
# Regenerate and test
rm -rf tests && node generate-tests-fast.js discovered-apis.json
npx playwright test
```

---

### **Example 2: Invalid User Not Rejected (BUCKET B)**

**Test Output:**
```
❌ expect(response.status()).toBe(401)
   Received: 200
```

**AI Analysis:**
```
BUCKET B: Application bug
API should reject invalid users but doesn't

Send this bug report to backend team:
- Endpoint not validating username
- Should return 401 for non-existent users
```

**Fix:**
```bash
# Mark test as expected-to-fail
# Add to discovered-apis.json:
"skipReason": "API bug - not validating username. Reported to backend."

# Regenerate
rm -rf tests && node generate-tests-fast.js discovered-apis.json
```

---

### **Example 3: Missing Authentication Header (BUCKET A)**

**Test Output:**
```
❌ expect(response.status()).toBe(200)
   Received: 401 Unauthorized
```

**AI Analysis:**
```
BUCKET A: Missing or wrong header
Solution: Verify username header is included in test

Check test-config.ts:
- validUser is set correctly
- Headers are being passed to request
```

**Fix:**
```bash
# Check test-config.ts has correct user
VERBOSE=true npx playwright test

# If user is wrong, update:
# VALID_USER=correct.user@company.com npx playwright test

# Or fix in test-config.ts:
validUser: process.env.VALID_USER || 'correct.user@company.com'

# Regenerate
rm -rf tests && node generate-tests-fast.js discovered-apis.json
npx playwright test
```

---

## AI Triage Output Explained

### **When AI Says BUCKET A:**
✅ **You can fix it**
- Update configuration (discovered-apis.json)
- Update test data (test-config.ts)
- Regenerate tests
- Re-run and verify

### **When AI Says BUCKET B:**
⚠️ **Backend team needs to fix**
- Test code is correct
- Application has a bug
- Generate bug report
- Submit to backend team
- Mark test as skip/expected-to-fail if needed

---

## Full Command Reference

```bash
# Run tests and capture output
npx playwright test 2>&1 | tee test-output.log

# Generate HTML report
npx playwright test && npx playwright show-report

# Analyze failures with AI
node utils/ai-triage.js

# View error context files (if any)
cat test-results/error-context.md

# Run specific test with AI analysis
npx playwright test tests/test-name.spec.ts
node utils/ai-triage.js

# Run with verbose logging for more details
VERBOSE=true npx playwright test
node utils/ai-triage.js

# Regenerate after fixes
rm -rf tests && node generate-tests-fast.js discovered-apis.json

# Verify fix worked
npx playwright test && npx playwright show-report
```

---

## Pro Tips

### **1. Use AI Triage After Every Major Change**
```bash
# Change in discovered-apis.json?
node utils/ai-triage.js

# Change in test-config.ts?
node utils/ai-triage.js

# Updated script logic?
node utils/ai-triage.js
```

### **2. Keep Failure Context**
```bash
# Save AI analysis for reference
node utils/ai-triage.js > ai-analysis-$(date +%s).txt
```

### **3. Batch Analyze Multiple Failures**
```bash
# The script automatically handles all failures in one run
# Just run once, it processes all failures together
node utils/ai-triage.js
```

### **4. Document BUCKET B Issues**
```bash
# Create issue for each BUCKET B finding
# Save AI bug report to file
node utils/ai-triage.js > bug-reports.txt

# Share with backend team
cat bug-reports.txt
```

### **5. Track Fix Rate**
```bash
# How many were BUCKET A (we fixed)?
# How many were BUCKET B (backend needs to fix)?
# Use this to prioritize

node utils/ai-triage.js | grep -c "BUCKET A"  # Automation issues
node utils/ai-triage.js | grep -c "BUCKET B"  # Application bugs
```

---

## Troubleshooting AI Triage

### **Issue: "No test-results.json found"**
```bash
# Make sure you ran tests first
npx playwright test

# Report is created in playwright-report/
# Then run triage
node utils/ai-triage.js
```

### **Issue: "API Key not found"**
```bash
# Check .env file has GEMINI_API_KEY
cat .env | grep GEMINI_API_KEY

# If missing, add it
echo "GEMINI_API_KEY=your-key" >> .env
```

### **Issue: "Could not locate source code"**
```bash
# AI couldn't find test file
# Make sure tests were generated in /tests folder
ls -la tests/

# Regenerate if missing
rm -rf tests && node generate-tests-fast.js discovered-apis.json
```

---

## Integration with CI/CD

Add to your CI/CD pipeline:

```yaml
# GitHub Actions example
- name: Run Tests
  run: npx playwright test

- name: Analyze with AI
  run: node utils/ai-triage.js

- name: Generate Report
  run: npx playwright show-report
```

This way, every failed test is automatically analyzed by AI!

---

## Summary

**AI Triage Workflow:**

1. ✅ Run tests: `npx playwright test`
2. 🤖 Analyze with AI: `node utils/ai-triage.js`
3. 📊 Read output:
   - **BUCKET A** → You fix it (update config/data)
   - **BUCKET B** → Backend fixes it (application bug)
4. 🔧 Implement fix
5. ✅ Regenerate & verify: `rm -rf tests && node generate-tests-fast.js discovered-apis.json && npx playwright test`
6. 📈 Repeat until all tests pass

Simple, efficient, and automated! 🚀
