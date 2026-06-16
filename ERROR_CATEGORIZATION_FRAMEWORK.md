# Error Categorization Framework - BUCKET A vs BUCKET B

## Quick Decision Tree

```
┌─────────────────────────────────────────────────────────────┐
│ TEST FAILS - Is the problem with TEST or API?               │
└─────────────────┬───────────────────────────────────────────┘
                  │
        ┌─────────┴──────────┐
        ▼                    ▼
   BUCKET A              BUCKET B
   Test Issue            API Issue
   (Fix Code)            (Fix Backend)
```

---

## **BUCKET A: Automation Issue** (Test Code Problem)

### **Indicators - Your Test is Wrong:**

| Indicator | Explanation | Example |
|-----------|-------------|---------|
| **Wrong Expected Status** | Test expects status code that API doesn't return | Test expects 201, API returns 200 |
| **Wrong Test Data** | Test data doesn't match API requirements | Sending invalid fieldname in body |
| **Wrong Header** | Missing or incorrect auth header | Forgot to add `username` header |
| **Wrong URL** | Endpoint path is incorrect | `/GetUser` should be `/GetUsers` |
| **Wrong Assertion** | Assertion logic doesn't match API | Checking wrong field in response |
| **Environment Issue** | Test runs fine locally but fails in CI | baseUrl is different in CI |
| **Test Data Expired** | Test IDs/data no longer exist | EMPLOYEE_ID=999 no longer in system |
| **Timing Issue** | Test executes before API responds | Need to add wait/retry logic |

### **BUCKET A Examples:**

```
❌ TEST FAILS: Expected 200, Received 404
   Cause: Endpoint URL is wrong
   Fix: Update endpoint in discovered-apis.json
   
❌ TEST FAILS: Expected response.email, Got undefined
   Cause: Response structure is different
   Fix: Update customAssertions in discovered-apis.json

❌ TEST FAILS: Missing username header
   Cause: Test data incomplete
   Fix: Add headers to discovered-apis.json

❌ TEST FAILS: Expected success but got 400
   Cause: Required field missing from body
   Fix: Add body field to discovered-apis.json
```

### **BUCKET A Recovery:**

```bash
# 1. Identify what's wrong with test
npx playwright test --reporter=list 2>&1 | grep "Expected:"

# 2. Update discovered-apis.json
# - Fix expectedStatus
# - Fix queryParams
# - Fix body
# - Fix headers
# - Fix customAssertions

# 3. Regenerate tests
rm -rf tests && node generate-tests-fast.js discovered-apis.json

# 4. Re-test
npx playwright test

# Result: ✅ TEST PASSES
```

---

## **BUCKET B: Application Bug** (API Problem)

### **Indicators - The API is Wrong:**

| Indicator | Explanation | Example |
|-----------|-------------|---------|
| **API Returns Wrong Status** | API returns success when it should error | POST with missing fields returns 200 instead of 400 |
| **API Doesn't Validate Input** | API accepts invalid data | API accepts invalid email format |
| **API Doesn't Authenticate** | API doesn't require valid auth token | Invalid user accepted as 200 instead of 401 |
| **API Returns Wrong Data** | Response structure differs from spec | Expected field missing from response |
| **API Doesn't Handle Edge Cases** | API breaks on boundary conditions | Empty string crashes API instead of returning error |
| **API Business Logic Bug** | API calculates wrong value | Status should be "Active" but returns "Pending" |
| **API Performance Issue** | API times out or very slow | Request takes 30 seconds instead of 2 seconds |

### **BUCKET B Examples:**

```
❌ TEST FAILS: Expected 401 (invalid auth), Received 200
   Cause: API doesn't validate authentication
   Issue: API accepts invalid.user@example.com
   → BUCKET B: Backend validation missing
   
❌ TEST FAILS: Expected 400 (missing fields), Received 200
   Cause: API doesn't validate required fields
   Issue: API accepts POST with empty body
   → BUCKET B: Backend validation missing

❌ TEST FAILS: Expected error message in response, Got null
   Cause: API doesn't return error details
   Issue: API returns 400 but no error message
   → BUCKET B: API error handling incomplete

❌ TEST FAILS: Expected 403 (forbidden), Received 200
   Cause: API doesn't check permissions
   Issue: User without access can still see data
   → BUCKET B: Authorization check missing
```

### **BUCKET B Recovery:**

```bash
# 1. Document the bug
npx playwright show-report
# → Note: Expected 401, API returned 200
# → Invalid user: invalid.user@example.com

# 2. Create bug report
cat > BUG_REPORT.md << 'EOF'
## API Validation Bug

**Endpoint:** GET /admin/api/v1/UserRole/GetUserDetailsByUserName/invalid.user@example.com
**Expected:** 401 Unauthorized (invalid user)
**Actual:** 200 OK (API accepts invalid user)
**Issue:** API doesn't validate email format

**Test File:** test-get-admin-api-v1-userrole-getuserdetailsbyusername-invalid-user-.spec.ts
**Error:** expect(response.status()).toBe(401) failed, received 200
EOF

# 3. Report to backend team
# Send bug report to backend developers

# 4. Skip test until fixed
# Option A: Mark test as skip
# Option B: Use different test data that API actually rejects
# Option C: Wait for backend fix

# 5. Mark in discovered-apis.json
# Add: "skip": true OR "expectedStatus": 200
```

---

## **Your 2 Failures - CATEGORIZATION**

### **Failure 1: Invalid User Test**

```
TEST: [NEGATIVE] GET /admin/api/v1/UserRole/GetUserDetailsByUserName/invalid.user@example.com

Expected Status: 401 (Unauthorized - invalid user)
Received Status: 200 (OK - request succeeded)
Response Log: "Response Status: 200"

Decision Tree:
1. Is test data wrong? NO - Test data is intentionally invalid
2. Is endpoint wrong? NO - Endpoint is correct
3. Is status code override needed? YES - But why?
4. Does API validate input? NO - API accepts invalid.user@example.com

Conclusion: ❌ BUCKET B - API ISSUE
┌──────────────────────────────────────┐
│ API doesn't reject invalid users      │
│ Test is correct, API is wrong         │
│ Need: Backend authentication fix      │
└──────────────────────────────────────┘

Action:
  • Report to backend: "API doesn't validate user email"
  • Mark test as SKIP in discovered-apis.json
  • OR: Find user that API actually rejects
```

### **Failure 2: Empty Fields Test**

```
TEST: [NEGATIVE] POST /employee/api/v1/BioMetricAttendance/GetAttendanceSummaryReport

Expected Status: 400 (Bad Request - validation error)
Received Status: 200 (OK - request succeeded)
Response Log: "Response Status: 200"

Decision Tree:
1. Is request body wrong? NO - Body is intentionally empty to test validation
2. Is endpoint wrong? NO - Endpoint is correct
3. Should POST return 201 instead? NO - Issue is status code
4. Does API validate required fields? NO - API accepts empty body

Conclusion: ❌ BUCKET B - API ISSUE
┌──────────────────────────────────────┐
│ API doesn't validate required fields  │
│ Test is correct, API is wrong         │
│ Need: Backend validation fix          │
└──────────────────────────────────────┘

Action:
  • Report to backend: "API doesn't validate required POST fields"
  • Mark test as SKIP in discovered-apis.json
  • OR: Find required field that API actually rejects
```

---

## **Decision Matrix - How to Categorize**

### **Step-by-Step Process:**

```
1. Read the error message
   Error: expect(received).toBe(expected)
   Expected: 401
   Received: 200

2. Check test data
   Q: Is test data correct?
   - For POSITIVE test: Data should be VALID
   - For NEGATIVE test: Data should be INVALID
   ✓ Yes, data is correct for test type

3. Check API documentation
   Q: Does API spec say it should return 401?
   ✓ Yes, API should reject invalid user with 401

4. Test with actual API
   Q: Does API actually return the expected status?
   ✗ No, API returns 200 (accepts invalid user)

5. Determine bucket
   - Test is correct ✓
   - API behavior is wrong ✓
   → BUCKET B (API Issue)
```

### **Checklist for BUCKET A vs B:**

#### **BUCKET A Signs:**
- [ ] Test passes with different data
- [ ] Endpoint works in Postman/curl
- [ ] Issue specific to test configuration
- [ ] Same API call works with updated data
- [ ] Other similar tests pass
- [ ] Problem goes away after fixing discovered-apis.json

#### **BUCKET B Signs:**
- [ ] Same request fails every time
- [ ] Request is correct per API spec
- [ ] API returns valid response but wrong status code
- [ ] API accepts data it should reject
- [ ] API missing validation logic
- [ ] Problem requires backend changes

---

## **BUCKET Classification Guide**

### **For Your Test Suite:**

#### **BUCKET A Tests (Fix by updating config):**
```json
{
  "name": "Test wrong status code",
  "category": "BUCKET A",
  "issue": "expectedStatus override needed",
  "fix": "Update expectedStatus in discovered-apis.json",
  "example": "POST returns 200 not 201 → set expectedStatus: 200"
}
```

#### **BUCKET B Tests (Report to backend):**
```json
{
  "name": "Test wrong API behavior",
  "category": "BUCKET B", 
  "issue": "API missing validation",
  "fix": "Backend team must add validation",
  "example": "API accepts invalid user → Backend must validate"
}
```

---

## **Resolution by Bucket Type**

### **BUCKET A Resolution Path:**
```
Test Fails
    ↓
Check: Is test data/config wrong?
    ↓ YES
Update discovered-apis.json
    ↓
Regenerate tests
    ↓
Run tests again
    ↓
✅ PASS
```

### **BUCKET B Resolution Path:**
```
Test Fails
    ↓
Check: Is API behavior wrong?
    ↓ YES
Create bug report
    ↓
Report to backend team
    ↓
Skip test (mark as skip: true)
    ↓
Wait for backend fix
    ↓
✅ PASS (after backend fix)
```

---

## **Your Tests - Action Plan**

### **Test 1: Invalid User (BUCKET B)**
```bash
# Current Status: FAIL
# Reason: API doesn't reject invalid user with 401

# Action 1: Document
npx playwright show-report
# Note the exact request/response

# Action 2: Report Bug
# To: Backend Team
# Subject: API Validation - Invalid User Not Rejected
# Body: See error-context.md file

# Action 3: Skip Test
# Edit discovered-apis.json, find invalid user entry, add:
# "skip": true

# Action 4: Regenerate & Verify
rm -rf tests && node generate-tests-fast.js discovered-apis.json
npx playwright test
# Should see: 13 passed (1 skipped)
```

### **Test 2: Empty Fields (BUCKET B)**
```bash
# Current Status: FAIL
# Reason: API doesn't validate required POST fields

# Action 1: Document
npx playwright show-report
# Note the exact request/response

# Action 2: Report Bug
# To: Backend Team
# Subject: API Validation - Missing Required Field Check
# Body: See error-context.md file

# Action 3: Skip Test
# Edit discovered-apis.json, find empty body test, add:
# "skip": true

# Action 4: Regenerate & Verify
rm -rf tests && node generate-tests-fast.js discovered-apis.json
npx playwright test
# Should see: 12 passed (2 skipped)
```

---

## **Summary Table**

| Aspect | BUCKET A | BUCKET B |
|--------|----------|----------|
| **Problem** | Test code/config wrong | API behavior wrong |
| **Root Cause** | Incorrect test data, wrong status, missing headers | API missing validation, wrong logic |
| **Fix Owner** | You (QA Engineer) | Backend Team |
| **Solution** | Update discovered-apis.json | Backend code changes |
| **Timeline** | Immediate | Depends on backend |
| **Test Status** | Keep running, fix and pass | Skip until fixed |
| **Impact** | Blocks test suite | Blocks feature launch |

---

## **Quick Ref: Is It BUCKET A or B?**

```
BUCKET A = "My test is wrong"
↓
Fix: discovered-apis.json → regenerate → pass

BUCKET B = "The API is wrong"
↓
Fix: backend code → skip test → wait for fix → pass
```

