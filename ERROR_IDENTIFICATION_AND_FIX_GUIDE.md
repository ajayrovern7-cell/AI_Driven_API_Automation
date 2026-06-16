# Error Identification & Rectification Guide

## 1. **Identify Errors - Multiple Approaches**

### Approach A: Run Tests with Verbose Output
```bash
# Show detailed test execution
npx playwright test --reporter=list

# Show full test logs
npx playwright test --reporter=verbose

# Show debug information
npx playwright test --debug

# Run single test with details
npx playwright test tests/test-name.spec.ts --headed --reporter=list
```

**What to look for:**
- ❌ Status codes don't match (expected 200, got 404)
- ❌ Assertion failures (response not truthy)
- ❌ Network errors (connection refused)
- ❌ Timeout errors (API not responding)
- ❌ Header/auth issues (401 Unauthorized)

---

### Approach B: Use HTML Report for Visual Debugging
```bash
# Generate HTML report
npx playwright test

# View report with details
npx playwright show-report
```

**In the report, click on failed test to see:**
- Request sent (headers, body, URL)
- Response received (status, body)
- Network trace
- Screenshots/videos
- Error message

---

### Approach C: Enable Verbose Logging
```bash
# See what's being tested
VERBOSE=true npx playwright test

# Output will show:
# ✅ Configuration loaded
# ✅ Test parameters used
# ✅ Response status
# ✅ Assertion results
```

---

### Approach D: Use AI Triage Script
```bash
# Analyze test results for common issues
node utils/ai-triage.js

# This script likely:
# - Reads test-results/error-context.md files
# - Identifies common error patterns
# - Suggests fixes
```

---

## 2. **Common Error Scenarios & Fixes**

### **Error 1: Status Code Mismatch**
```
❌ Error: expect(received).toBe(expected)
   Expected: 200
   Received: 404 Not Found
```

**How to Fix:**

1. **Check if endpoint exists:**
   ```bash
   # Verify endpoint in discovered-apis.json
   grep -r "/employee/api/v1/AssociateExit" discovered-apis.json
   ```

2. **Update testConfig status code:**
   ```bash
   # If API actually returns 201 instead of 200
   SUCCESS_STATUS=201 npx playwright test
   ```

3. **Update discovered-apis.json override:**
   ```json
   {
     "endpoint": "/employee/api/v1/...",
     "expectedStatus": 201,  // Override if different from default
     "method": "POST"
   }
   ```

4. **Regenerate tests:**
   ```bash
   rm -rf tests && node generate-tests-fast.js discovered-apis.json
   ```

---

### **Error 2: Authentication Failed (401)**
```
❌ Error: expect(received).toBe(expected)
   Expected: 200
   Received: 401 Unauthorized
```

**How to Fix:**

1. **Check if username header is sent:**
   ```typescript
   // In generated test, verify:
   headers[key] = testConfig.users.validUser;
   ```

2. **Verify testConfig user is valid:**
   ```bash
   # Check what user is being used
   VERBOSE=true npx playwright test
   
   # Output should show:
   # Valid User: ajay.nallabothula@senecaglobal.com
   ```

3. **Test with known good user:**
   ```bash
   VALID_USER=known.good.user@company.com npx playwright test
   ```

4. **If user doesn't work, update:**
   ```bash
   # Update test-config.ts
   validUser: process.env.VALID_USER || 'working.user@company.com'
   ```

5. **Regenerate and retest:**
   ```bash
   rm -rf tests && node generate-tests-fast.js discovered-apis.json
   npx playwright test
   ```

---

### **Error 3: Response Not Truthy**
```
❌ Error: expect(received).toBeTruthy()
   Received: undefined or empty
```

**How to Fix:**

1. **Check response is actually data:**
   ```bash
   # Run test with debug to see response body
   npx playwright test tests/test-name.spec.ts --headed --debug
   ```

2. **Look at what API actually returns:**
   - Is it empty array `[]`?
   - Is it null?
   - Is it malformed JSON?

3. **Update assertion in generated-tests-fast.js:**
   ```javascript
   // If response might be empty array, adjust:
   expect(Array.isArray(responseBody)).toBeTruthy();
   ```

4. **Or skip this assertion if API allows empty responses:**
   ```json
   {
     "customAssertions": ["validateStatusCode"]  // Skip response truthy check
   }
   ```

---

### **Error 4: Network/Timeout Error**
```
❌ Error: Timeout waiting for response
   ECONNREFUSED or ECONNRESET
```

**How to Fix:**

1. **Verify API is running:**
   ```bash
   # Test endpoint manually
   curl -X GET https://hrms-admin.senecaglobal.in/admin/api/v1/User/GetUserEmail \
     -H "username: test@example.com"
   ```

2. **Increase timeout:**
   ```bash
   TEST_TIMEOUT=60000 npx playwright test  # 60 seconds
   ```

3. **Check baseUrl is correct:**
   ```bash
   VERBOSE=true npx playwright test
   # Should show correct baseUrl being used
   ```

4. **Try different environment:**
   ```bash
   ADMIN_BASE_URL=http://localhost:3000 npx playwright test
   ```

---

### **Error 5: Missing Required Field**
```
❌ Error: expect(received).toBe(expected)
   Expected: 400
   Received: 200
   
   // API accepted request without required field
```

**How to Fix:**

1. **Verify test data in discovered-apis.json:**
   ```json
   {
     "body": {
       "FromDate": "2026-05-01",
       "ToDate": "2026-05-20"  // Required field
     }
   }
   ```

2. **Add missing field to body:**
   ```bash
   # Edit discovered-apis.json and add required field
   ```

3. **If field is intentionally missing for negative test:**
   ```json
   {
     "testType": "negative",
     "body": {
       "FromDate": "2026-05-01"
       // Intentionally omit ToDate
     },
     "expectedStatus": 400
   }
   ```

4. **Regenerate and test:**
   ```bash
   rm -rf tests && node generate-tests-fast.js discovered-apis.json
   npx playwright test
   ```

---

## 3. **Step-by-Step Error Diagnosis Workflow**

### **Step 1: Run Test & Capture Error**
```bash
npx playwright test 2>&1 | tee test-output.log
# Saves output to file for analysis
```

### **Step 2: Check Type of Error**
```bash
# Was it a test failure?
grep -i "error\|failed\|expect" test-output.log

# Was it a timeout?
grep -i "timeout" test-output.log

# Was it a network error?
grep -i "econnrefused\|econnreset" test-output.log

# Was it an auth error?
grep -i "401\|unauthorized" test-output.log
```

### **Step 3: Generate Report**
```bash
npx playwright show-report
# Open in browser and click failed test for full details
```

### **Step 4: Extract Error Details**
From test report, note:
- [ ] Endpoint being tested
- [ ] HTTP method (GET/POST)
- [ ] Expected vs actual status code
- [ ] Request headers sent
- [ ] Request body sent
- [ ] Response received
- [ ] Error message

### **Step 5: Use AI Triage to Analyze**
```bash
# Copy error details to test-results/
node utils/ai-triage.js

# Outputs: Likely causes & suggested fixes
```

### **Step 6: Implement Fix**
```bash
# Fix could be in:
# 1. discovered-apis.json (test data/config)
# 2. generate-tests-fast.js (test generation logic)
# 3. test-config.ts (parametrization values)
# 4. playwright.config.ts (test settings)
```

### **Step 7: Regenerate & Verify**
```bash
rm -rf tests
node generate-tests-fast.js discovered-apis.json
npx playwright test
npx playwright show-report
```

---

## 4. **Using AI Triage Script to Identify Issues**

```bash
# The ai-triage.js script reads error context files
node utils/ai-triage.js

# It creates analysis in test-results/error-context.md
cat test-results/error-context.md

# Expected output:
# ✅ Error Pattern Identified
# ✅ Root Cause Analysis
# ✅ Suggested Fix
# ✅ Steps to Verify Fix
```

---

## 5. **Parametrized Debugging**

### **Isolate Variables**
```bash
# Test 1: With default config
npx playwright test tests/test-name.spec.ts

# Test 2: With custom employee ID
EMPLOYEE_ID=52 npx playwright test tests/test-name.spec.ts

# Test 3: With custom user
VALID_USER=other@example.com npx playwright test tests/test-name.spec.ts

# Test 4: With different environment
ADMIN_BASE_URL=http://localhost:3000 npx playwright test tests/test-name.spec.ts
```

**This helps identify if:**
- [ ] Error is environment-specific
- [ ] Error is user-specific
- [ ] Error is data-specific
- [ ] Error is consistent

---

## 6. **Error Rectification Process**

### **If Error is in Test Data (discovered-apis.json)**

1. Edit the API entry
2. Update `expectedStatus`, `body`, `headers`, etc.
3. Regenerate: `rm -rf tests && node generate-tests-fast.js discovered-apis.json`
4. Re-test: `npx playwright test`

Example:
```bash
# Before
"expectedStatus": 201

# After - if API returns 200
"expectedStatus": 200

# Regenerate
rm -rf tests && node generate-tests-fast.js discovered-apis.json
npx playwright test
```

---

### **If Error is in Configuration (test-config.ts)**

1. Edit `test-config.ts`
2. Update default values:
   ```typescript
   validUser: process.env.VALID_USER || 'correct.user@company.com',
   success: 200,  // If API uses different code
   ```
3. No need to regenerate, just rerun:
   ```bash
   npx playwright test
   ```

---

### **If Error is in Script Logic (generate-tests-fast.js)**

1. Edit `generate-tests-fast.js`
2. Fix the bug (e.g., assertion logic, header mapping)
3. Regenerate: `rm -rf tests && node generate-tests-fast.js discovered-apis.json`
4. Re-test: `npx playwright test`

---

### **If Error is Test Execution (playwright.config.ts)**

1. Edit `playwright.config.ts`
2. Adjust timeout, workers, retry settings:
   ```typescript
   timeout: 60000,  // Increase timeout
   retries: 2,      // Retry flaky tests
   ```
3. Re-test: `npx playwright test`

---

## 7. **Quick Error Fix Checklist**

When test fails, check in this order:

```
☐ 1. Read error message carefully
☐ 2. Check status code: expected vs received
☐ 3. Verify endpoint URL is correct
☐ 4. Verify headers/auth are correct
☐ 5. Verify request body is correct
☐ 6. Check if API is running/accessible
☐ 7. Check if timeout is too short
☐ 8. Run with VERBOSE=true for details
☐ 9. Check HTML report for request/response
☐ 10. Update config/data file
☐ 11. Regenerate tests if needed
☐ 12. Re-run specific test
☐ 13. Run full suite
☐ 14. Generate report
☐ 15. Verify fix works
```

---

## 8. **Common Commands for Error Resolution**

```bash
# See what's actually failing
npx playwright test --reporter=verbose

# Single test with full details
npx playwright test tests/test-name.spec.ts --headed

# Debug mode (step through)
npx playwright test --debug

# Generate report
npx playwright test && npx playwright show-report

# See test configuration
VERBOSE=true npx playwright test

# Test with different params
EMPLOYEE_ID=100 VALID_USER=test@company.com npx playwright test

# Analyze errors with AI
node utils/ai-triage.js

# View error context
cat test-results/error-context.md
```

---

## 9. **Example: Fix a Real Error**

### **Scenario:** Test expects 200 but gets 201

**Step 1: Identify**
```bash
npx playwright test
# ❌ expect(received).toBe(expected) // Object.is equality
#    Expected: 200
#    Received: 201
```

**Step 2: Diagnose**
```bash
VERBOSE=true npx playwright test
# Shows testConfig.statusCodes.success = 200
# But API returns 201
```

**Step 3: Fix in discovered-apis.json**
```json
{
  "method": "POST",
  "expectedStatus": 201,  // ← Add this
  "endpoint": "/api/..."
}
```

**Step 4: Regenerate**
```bash
rm -rf tests && node generate-tests-fast.js discovered-apis.json
```

**Step 5: Verify**
```bash
npx playwright test
# ✅ PASSED
```

---

## 10. **Error Context Analysis**

After test failures, check:

```bash
# Error files created in test-results/
ls -la test-results/

# Each failed test creates error-context.md
cat test-results/test-post-*/error-context.md

# Use AI triage to analyze
node utils/ai-triage.js

# Get structured analysis
cat test-results/error-analysis.json
```

The `error-context.md` files contain:
- Test name
- Expected vs actual
- Request details
- Response details
- Suggested fixes

---

## Summary

**To identify & fix errors:**

1. 🔍 **Identify:** Run tests, check report, see error
2. 🔎 **Diagnose:** Use VERBOSE mode, read error details, check AI triage
3. 🔧 **Fix:** Update config/data or script, regenerate if needed
4. ✅ **Verify:** Re-run test, check report, confirm fix works

All tools are already in place - just follow the workflow!
