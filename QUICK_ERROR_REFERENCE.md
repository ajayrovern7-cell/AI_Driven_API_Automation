# Quick Error Identification & Rectification Workflow

## Visual Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                    1. RUN TESTS                                 │
│           npx playwright test --reporter=verbose                │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
        ┌────────────────┐
        │ Tests Pass? ✅ │ YES → Done! 🎉
        └────────┬───────┘
                 │ NO
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│         2. IDENTIFY ERROR (Pick 1 approach)                      │
│                                                                  │
│  A) npx playwright show-report                                  │
│     └─ Click failed test → see request/response                 │
│                                                                  │
│  B) VERBOSE=true npx playwright test                            │
│     └─ See configuration & parameters used                      │
│                                                                  │
│  C) npx playwright test --debug                                 │
│     └─ Step through execution                                   │
│                                                                  │
│  D) node utils/ai-triage.js                                     │
│     └─ AI analyzes and categorizes error                        │
└────────┬────────────────────────────────────────────────────────┘
         │
         ▼
    ┌─────────────────────────────────┐
    │  Error Type?                    │
    └─┬──────────────────────────┬────┘
      │                          │
    BUCKET A              BUCKET B (🐛 Bug)
    (📝 Automation)       └──────────────┐
      │                                  │
      ▼                                  ▼
  ┌─────────────────┐         ┌──────────────────────┐
  │ Likely causes:  │         │ Copy AI Bug Report   │
  │ - Wrong data    │         │ → Send to Backend    │
  │ - Wrong status  │         │ → Mark as skip      │
  │ - Wrong header  │         │ → Continue testing   │
  │ - Wrong config  │         └──────────────────────┘
  │ - Missing field │
  └────────┬────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│    3. FIX (Update one of these)                                 │
│                                                                  │
│  discovered-apis.json                                           │
│  └─ expectedStatus, body, headers, customAssertions            │
│                                                                  │
│  test-config.ts                                                 │
│  └─ validUser, baseUrl, statusCodes, testData                  │
│                                                                  │
│  generate-tests-fast.js                                         │
│  └─ Test generation logic                                       │
│                                                                  │
│  playwright.config.ts                                           │
│  └─ Timeout, retries, browser settings                         │
└────────┬────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────┐
│    4. REGENERATE (if config changed)                            │
│                                                                  │
│    rm -rf tests                                                 │
│    node generate-tests-fast.js discovered-apis.json             │
└────────┬────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────┐
│    5. VERIFY FIX                                                 │
│                                                                  │
│    npx playwright test                                          │
│    npx playwright show-report                                   │
└────────┬────────────────────────────────────────────────────────┘
         │
         ▼
    ┌─────────────────┐
    │ All Pass? ✅    │ YES → Done! 🎉
    └────────┬────────┘
             │ NO → Go back to Step 2
             ▼
         (Repeat)
```

---

## Quick Reference - Error Codes & Fixes

| Error | Likely Cause | Quick Fix |
|-------|---|---|
| `expect(200).toBe(200)` Expected: 200, Got: 201 | Status code mismatch | Update `expectedStatus: 201` in discovered-apis.json |
| `expect(200).toBe(200)` Expected: 200, Got: 401 | Auth failure | Check `VALID_USER` in test-config.ts or use correct user |
| `expect(200).toBe(200)` Expected: 200, Got: 404 | Endpoint not found | Verify endpoint URL in discovered-apis.json |
| `expect(true).toBeTruthy()` Received: undefined | Response empty | Check response is valid, update assertion in customAssertions |
| Timeout | API too slow | Increase `TEST_TIMEOUT` or check API is running |
| `ECONNREFUSED` | Can't reach API | Check baseUrl, network, API server running |
| `401 Unauthorized` | Missing/wrong auth | Set correct `VALID_USER` in env or test-config.ts |

---

## Command-Line Shortcuts

Save these commands for quick access:

```bash
# Show only failed tests
alias test-failed='npx playwright test --reporter=list | grep "FAIL"'

# Run with verbose logging
alias test-verbose='VERBOSE=true npx playwright test --reporter=verbose'

# Generate report
alias test-report='npx playwright test && npx playwright show-report'

# Analyze with AI
alias test-triage='node utils/ai-triage.js'

# Full workflow
alias test-full='npx playwright test && node utils/ai-triage.js && npx playwright show-report'

# Regenerate tests
alias regen-tests='rm -rf tests && node generate-tests-fast.js discovered-apis.json'

# Debug single test
alias test-debug='npx playwright test --debug'
```

---

## Step-by-Step Checklist

### When a test fails:

- [ ] 1. Read the error message
  ```bash
  npx playwright test --reporter=verbose
  ```

- [ ] 2. Open HTML report for details
  ```bash
  npx playwright show-report
  ```

- [ ] 3. Check what was expected vs received
  - Status code?
  - Response body?
  - Headers?

- [ ] 4. Use AI to categorize
  ```bash
  node utils/ai-triage.js
  ```

- [ ] 5a. If BUCKET A (automation):
  - Update discovered-apis.json OR test-config.ts
  - Regenerate: `rm -rf tests && node generate-tests-fast.js discovered-apis.json`

- [ ] 5b. If BUCKET B (bug):
  - Copy bug report from AI
  - Send to backend team

- [ ] 6. Re-test
  ```bash
  npx playwright test
  ```

- [ ] 7. Verify all pass
  ```bash
  npx playwright show-report
  ```

---

## Common Fixes (Copy & Paste)

### Fix 1: Status Code Mismatch
```bash
# Find the API in discovered-apis.json
grep -n "endpoint" discovered-apis.json

# Update the expectedStatus field
# "expectedStatus": 201  (instead of 200)

# Regenerate
rm -rf tests && node generate-tests-fast.js discovered-apis.json
npx playwright test
```

### Fix 2: Wrong User
```bash
# Test with specific user
VALID_USER=correct.user@company.com npx playwright test

# If test passes, update test-config.ts with this user
# validUser: process.env.VALID_USER || 'correct.user@company.com'

# Regenerate
rm -rf tests && node generate-tests-fast.js discovered-apis.json
npx playwright test
```

### Fix 3: Wrong Environment
```bash
# Test with different baseUrl
ADMIN_BASE_URL=http://localhost:3000 npx playwright test

# If test passes with localhost, update test-config.ts or use env var
ADMIN_BASE_URL=http://localhost:3000 npx playwright test
```

### Fix 4: Timeout Issues
```bash
# Run with longer timeout
TEST_TIMEOUT=60000 npx playwright test

# If this works, update test-config.ts or playwright.config.ts
```

---

## AI Triage Output Interpretation

When you run `node utils/ai-triage.js`:

**BUCKET A (Automation Issue):**
```
✅ BUCKET A: Test Automation Failure Detected
ISSUE: [description]
ROOT CAUSE: [why it's happening]
SOLUTION: [what to change]
```
→ **Action:** Follow solution steps, regenerate, re-test

**BUCKET B (Application Bug):**
```
❌ BUCKET B: Application Bug Detected
BUG REPORT:
- Endpoint: [which endpoint]
- Issue: [what's wrong]
- Expected: [what should happen]
- Actual: [what actually happens]
- Impact: [why it matters]
```
→ **Action:** Send report to backend team

---

## Parametrized Testing for Debugging

When a test fails, isolate the issue:

```bash
# Test 1: With defaults
npx playwright test tests/test-name.spec.ts
# Does it fail?

# Test 2: With different user
VALID_USER=other@company.com npx playwright test tests/test-name.spec.ts
# Does it still fail?

# Test 3: With different environment  
ADMIN_BASE_URL=http://localhost:3000 npx playwright test tests/test-name.spec.ts
# Does it still fail?

# Test 4: With verbose logging
VERBOSE=true npx playwright test tests/test-name.spec.ts
# See what parameters are actually being used
```

This helps identify if the issue is:
- Data-specific
- User-specific
- Environment-specific
- Configuration-specific

---

## Recovery Commands

If things get messy:

```bash
# 1. Clean everything
rm -rf tests/ playwright-report/ test-results/

# 2. Regenerate from scratch
node generate-tests-fast.js discovered-apis.json

# 3. Run fresh tests
npx playwright test

# 4. View report
npx playwright show-report

# 5. Analyze with AI
node utils/ai-triage.js
```

---

## Summary

**The Error Resolution Cycle:**

```
Run Tests → Identify Error → Diagnose with AI
    ↑         ↓                      ↓
    └──← Regenerate & Fix ← Update Config
```

Just keep cycling through until all tests pass! 🚀

Each cycle should take 2-3 minutes once you get the hang of it.

