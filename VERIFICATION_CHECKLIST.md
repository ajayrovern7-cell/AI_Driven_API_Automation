# Post-Implementation Verification Checklist

## 1. **Verify Tests Load & Execute**
```bash
# List all tests (should show 13 tests)
npx playwright test tests/ --list

# Run one test to verify execution
npx playwright test tests/test-get-admin-api-v1-user-getuseremail.spec.ts

# Run all tests
npx playwright test
```

**What to check:**
- ✅ No import/syntax errors
- ✅ All tests load successfully
- ✅ Tests execute without crashing
- ✅ See HTML report: `npx playwright show-report`

---

## 2. **Verify Parametrization Works**
```bash
# Run with custom EMPLOYEE_ID (should use 100 instead of 51)
EMPLOYEE_ID=100 npx playwright test tests/test-get-employee-api-v1-associateexit-getbyemployeeid-51.spec.ts --headed

# Run with custom user
VALID_USER=test.user@example.com npx playwright test --headed

# Check logs to confirm parameters are being used
VERBOSE=true npx playwright test tests/test-get-admin-api-v1-user-getuseremail.spec.ts
```

**What to check:**
- ✅ Output shows custom values are being used
- ✅ Requests are made with parametrized data
- ✅ Headers contain correct username from testConfig
- ✅ BaseUrl changes when env var is set

---

## 3. **Verify testConfig Values Are Applied**
```bash
# Check that testConfig is actually being used in requests
npx playwright test tests/test-get-admin-api-v1-user-getuseremail.spec.ts --headed --debug
```

**What to look for in debug output:**
- ✅ Status codes come from `testConfig.statusCodes`
- ✅ Usernames use `testConfig.users.validUser`
- ✅ BaseURLs use `testConfig[serviceType].baseUrl`
- ✅ Response assertions use testConfig values

---

## 4. **Test Status Code Parametrization**
```bash
# Override SUCCESS_STATUS to test assertions
SUCCESS_STATUS=202 npx playwright test tests/test-get-admin-api-v1-user-getuseremail.spec.ts

# Should pass if API returns 202, fail if 200
```

**What to check:**
- ✅ Assertions use `testConfig.statusCodes` values
- ✅ Can override status codes without code changes

---

## 5. **Verify Environment Detection by Service Type**
```bash
# Run admin test - should use admin baseUrl
npx playwright test tests/test-get-admin-api-v1-user-getuseremail.spec.ts

# Run employee test - should use employee baseUrl  
npx playwright test tests/test-post-employee-api-v1-biometricattendance-getattendancesummaryrepo.spec.ts
```

**What to check:**
- ✅ Each test detects correct service type
- ✅ Requests go to correct baseUrl
- ✅ Override baseUrl via env var works:
  ```bash
  ADMIN_BASE_URL=http://localhost:3000 npx playwright test
  ```

---

## 6. **Run Negative Tests**
```bash
# Test with invalid user (should expect 401)
npx playwright test tests/test-get-admin-api-v1-userrole-getuserdetailsbyusername-invalid-user-.spec.ts

# Should fail with 401 as expected
```

**What to check:**
- ✅ Negative tests expect correct status codes
- ✅ `expectedStatus` override from `discovered-apis.json` works
- ✅ Error assertions are appropriate for error scenarios

---

## 7. **Test All Parametrizable Variables**
```bash
# Test each variable individually
EMPLOYEE_ID=52 npx playwright test
VALID_USER=other@example.com npx playwright test
FROM_DATE=2026-06-01 npx playwright test
TO_DATE=2026-06-30 npx playwright test
VERBOSE=true npx playwright test tests/ --reporter=list
RETRIES=2 npx playwright test
TEST_TIMEOUT=60000 npx playwright test
```

**What to check:**
- ✅ Each env var properly overrides default
- ✅ Values are actually used in requests
- ✅ No errors when setting multiple vars

---

## 8. **Check Generated Test Code Quality**
```bash
# Review one positive test
cat tests/test-get-admin-api-v1-user-getuseremail.spec.ts

# Review one negative test  
cat tests/test-get-admin-api-v1-userrole-getuserdetailsbyusername-invalid-user-.spec.ts
```

**What to verify:**
- ✅ Imports are correct: `import { testConfig } from '../test-config';`
- ✅ Service type auto-detected: `const serviceType = 'admin';`
- ✅ BaseUrl uses testConfig: `const baseUrl = testConfig['admin']?.baseUrl || ...`
- ✅ Headers use testConfig: `testConfig.users.validUser`
- ✅ Assertions use testConfig: `testConfig.statusCodes.success`
- ✅ [POSITIVE] or [NEGATIVE] label in test name
- ✅ Comments explain test purpose

---

## 9. **Run Multi-Environment Test Scenario**
```bash
# Create scenarios for different environments
echo "Testing LOCAL environment..."
ADMIN_BASE_URL=http://localhost:3000 npx playwright test tests/test-get-admin-api-v1-user-getuseremail.spec.ts

echo "Testing QA environment..."
ADMIN_BASE_URL=https://qa-admin.example.com npx playwright test tests/test-get-admin-api-v1-user-getuseremail.spec.ts

echo "Testing STAGING environment..."
ADMIN_BASE_URL=https://staging-admin.example.com npx playwright test tests/test-get-admin-api-v1-user-getuseremail.spec.ts
```

**What to check:**
- ✅ Tests run against different environments
- ✅ Same test code works for all environments
- ✅ No hardcoded URLs in test code

---

## 10. **Verify HTML Report Generation**
```bash
# Run tests and generate report
npx playwright test

# View report
npx playwright show-report
```

**What to check in report:**
- ✅ All 13 tests listed
- ✅ Pass/Fail status clear
- ✅ Failures show meaningful error messages
- ✅ Can see request/response details
- ✅ Timeline shows test execution order

---

## 11. **Check Logging & Verbose Mode**
```bash
# Enable verbose logging
VERBOSE=true npx playwright test tests/test-get-admin-api-v1-user-getuseremail.spec.ts

# Should see:
# - Configuration loaded message
# - Test parameters used
# - Response status logged
```

**What to check:**
- ✅ Verbose mode works: `VERBOSE=true`
- ✅ Shows loaded configuration
- ✅ Shows which user is being tested
- ✅ Logs response status codes
- ✅ Useful for debugging

---

## 12. **Test Retry & Timeout Settings**
```bash
# Test with retries
RETRIES=2 npx playwright test

# Test with longer timeout
TEST_TIMEOUT=60000 npx playwright test
```

**What to check:**
- ✅ Retries work for flaky tests
- ✅ Timeout setting prevents hanging tests
- ✅ Failed tests don't timeout too early

---

## 13. **Validate testConfig.ts Exports**
```bash
# Check test-config exports are correct
node -e "const config = require('./test-config'); console.log(JSON.stringify(config.testConfig, null, 2))"
```

**What to check:**
- ✅ All sections present: admin, employee, project, users, testData, statusCodes, etc.
- ✅ Default values are correct
- ✅ Environment variables override defaults

---

## 14. **End-to-End Workflow Test**
```bash
# Complete workflow: Generate → Configure → Run → Report
rm -rf tests
node generate-tests-fast.js discovered-apis.json
npx playwright test
npx playwright show-report
```

**What to check:**
- ✅ Generation completes without errors
- ✅ 14 tests created (13 valid + 1 skipped = 14 total)
- ✅ All tests run successfully
- ✅ Report is generated and viewable

---

## 15. **Check Test Coverage**

```bash
# Review which endpoints are covered
ls -la tests/

# Should have tests for:
# ✅ GET endpoints (positive tests)
# ✅ POST endpoints (positive tests)
# ✅ Negative tests (invalid user, missing fields)
# ✅ Different services (admin, employee, project)
```

**What to verify:**
- ✅ Admin endpoints covered: User, Role, Menu, etc.
- ✅ Employee endpoints covered: Associates, Attendance, Skills, etc.
- ✅ Project endpoints covered
- ✅ Positive and negative cases both present
- ✅ No duplicate tests

---

## 16. **Verify Test Isolation**
```bash
# Run same test twice - should produce same results
npx playwright test tests/test-get-admin-api-v1-user-getuseremail.spec.ts
npx playwright test tests/test-get-admin-api-v1-user-getuseremail.spec.ts

# Run tests in different order - should still pass
npx playwright test tests/test-get-admin*.spec.ts
npx playwright test tests/test-get-employee*.spec.ts
```

**What to check:**
- ✅ Tests don't depend on each other
- ✅ Running order doesn't matter
- ✅ Results are consistent

---

## Quick Verification Commands

Run these in sequence to verify everything works:

```bash
# 1. Check syntax
npx playwright test tests/ --list

# 2. Test parametrization
EMPLOYEE_ID=100 VERBOSE=true npx playwright test tests/test-get-employee-api-v1-associateexit-getbyemployeeid-51.spec.ts

# 3. Test negative cases
npx playwright test tests/*negative* --grep NEGATIVE

# 4. Full run with report
npx playwright test && npx playwright show-report
```

---

## Success Criteria

✅ All 13 tests load without errors  
✅ Tests execute against actual API endpoints  
✅ Parametrization works (env vars override defaults)  
✅ testConfig values are used in tests  
✅ Positive tests pass with valid data  
✅ Negative tests fail as expected  
✅ HTML report generated successfully  
✅ Same test runs successfully against different environments  
✅ Verbose logging shows configuration loaded  
✅ No hardcoded values in test code  

---

## Troubleshooting

**If tests fail, check:**
1. Are endpoints actually available?
2. Is network connectivity working?
3. Do API credentials work? (check VALID_USER env var)
4. Check .env file has correct values
5. Run with VERBOSE=true to see details
6. View full error in HTML report

**If parametrization doesn't work:**
1. Verify testConfig.ts is in root directory
2. Check import path in generated tests (should be `../test-config`)
3. Verify .env file or env vars are set correctly
4. Run `VERBOSE=true` to see loaded configuration

**If syntax errors occur:**
1. Regenerate tests: `rm -rf tests && node generate-tests-fast.js discovered-apis.json`
2. Check generate-tests-fast.js for issues
3. Verify test-config.ts has no syntax errors

