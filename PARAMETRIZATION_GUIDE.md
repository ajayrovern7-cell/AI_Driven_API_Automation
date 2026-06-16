# Parametrized Tests with Environment Variables - Quick Guide

## Overview
Your generated tests now use **test-config.ts** for parametrization. This means you can run the same tests with different configurations by setting environment variables - **no code changes needed!**

## How It Works

### 1. **Service Type Detection**
The script automatically detects which service (admin/employee/project) each test uses and loads the appropriate baseUrl from `testConfig`.

```typescript
const serviceType = 'admin';
const baseUrl = testConfig['admin']?.baseUrl || 'https://hrms-admin.senecaglobal.in';
```

### 2. **User Parametrization**
When username header is empty, it automatically uses `testConfig.users.validUser`:

```typescript
if (key.toLowerCase() === 'username' && !value) {
  value = testConfig.users.validUser; // From environment or default
}
```

### 3. **Status Code Parametrization**
All assertions now use testConfig instead of hardcoded values:

```typescript
expect(response.status()).toBe(testConfig.statusCodes.success);  // 200 or override
expect(response.status()).toBe(testConfig.statusCodes.created);   // 201 or override
```

## Usage Examples

### Run with Default Configuration
```bash
npx playwright test
```

### Run with Custom Employee ID
```bash
EMPLOYEE_ID=52 npx playwright test
```

### Run with Different User
```bash
VALID_USER=other.user@senecaglobal.com npx playwright test
```

### Run with Different Date Range
```bash
FROM_DATE=2026-06-01 TO_DATE=2026-06-30 npx playwright test
```

### Run with Different Base URL (Staging)
```bash
ADMIN_BASE_URL=https://hrms-admin-staging.senecaglobal.in npx playwright test
```

### Run with Multiple Parameters
```bash
EMPLOYEE_ID=52 \
VALID_USER=test@staging.com \
ADMIN_BASE_URL=https://staging.example.com \
FROM_DATE=2026-06-01 \
VERBOSE=true \
npx playwright test
```

### Run Specific Test with Parameters
```bash
EMPLOYEE_ID=100 npx playwright test tests/test-get-employee-api.spec.ts
```

## Environment Variables Reference

| Variable | Default | Use Case |
|----------|---------|----------|
| `ADMIN_BASE_URL` | hrms-admin.senecaglobal.in | Override admin service URL |
| `EMPLOYEE_BASE_URL` | hrms-employee.senecaglobal.in | Override employee service URL |
| `PROJECT_BASE_URL` | hrms-project.senecaglobal.in | Override project service URL |
| `VALID_USER` | ajay.nallabothula@senecaglobal.com | Test with different user |
| `INVALID_USER` | invalid.user@example.com | Negative test user |
| `EMPLOYEE_ID` | 51 | Test different employee |
| `INVALID_EMPLOYEE_ID` | 999 | Negative test ID |
| `PROJECT_ID` | 1 | Test project |
| `FROM_DATE` | 2026-05-01 | Date range start |
| `TO_DATE` | 2026-05-20 | Date range end |
| `EMPLOYEE_NAME` | ajay nallabothula | Employee name |
| `EMPLOYEE_CODE` | N0252 | Employee code |
| `SUCCESS_STATUS` | 200 | Override success code |
| `CREATED_STATUS` | 201 | Override created code |
| `UNAUTHORIZED_STATUS` | 401 | Override 401 code |
| `NOT_FOUND_STATUS` | 404 | Override 404 code |
| `VERBOSE` | false | Enable detailed logging |
| `TEST_TIMEOUT` | 30000 | Timeout in ms |
| `RETRIES` | 0 | Retry failed tests |

## Using Environment Files (.env)

### 1. Copy the template
```bash
cp .env.example .env.local
```

### 2. Edit `.env.local` with your values
```bash
VALID_USER=test.user@example.com
EMPLOYEE_ID=100
VERBOSE=true
```

### 3. Load environment and run tests
```bash
export $(cat .env.local | xargs) && npx playwright test
```

## Multiple Environment Profiles

**For Local Development** (`.env.local`):
```
VERBOSE=true
RETRIES=0
```

**For Staging** (`.env.staging`):
```
ADMIN_BASE_URL=https://hrms-admin-staging.senecaglobal.in
VALID_USER=staging.test@company.com
VERBOSE=false
RETRIES=1
```

**For Production** (`.env.prod`):
```
ADMIN_BASE_URL=https://hrms-admin.senecaglobal.in
VALID_USER=prod.test@company.com
VERBOSE=false
RETRIES=2
```

Run each:
```bash
export $(cat .env.local | xargs) && npx playwright test
export $(cat .env.staging | xargs) && npx playwright test
export $(cat .env.prod | xargs) && npx playwright test
```

## Batch Run with Multiple Scenarios

Create `run-batch-tests.sh`:
```bash
#!/bin/bash

echo "🚀 Running tests with multiple scenarios..."

scenarios=(
  "EMPLOYEE_ID=51"
  "EMPLOYEE_ID=52"
  "EMPLOYEE_ID=100"
)

for scenario in "${scenarios[@]}"; do
  echo "Running: $scenario"
  export $(echo $scenario | sed 's/,/\n/g')
  npx playwright test
done
```

Run it:
```bash
chmod +x run-batch-tests.sh
./run-batch-tests.sh
```

## Example: Test Against Different Environments

```bash
# Local/Dev
ADMIN_BASE_URL=http://localhost:3000 npx playwright test

# QA
ADMIN_BASE_URL=https://qa-admin.example.com npx playwright test

# Staging
ADMIN_BASE_URL=https://staging-admin.example.com npx playwright test

# Production (read-only)
ADMIN_BASE_URL=https://admin.example.com npx playwright test --reporter=html
```

## View Generated Test Code

Each test file automatically imports and uses testConfig:

```typescript
import { testConfig } from '../test-config';

// Uses parametrized values:
const baseUrl = testConfig['admin']?.baseUrl || 'default-url';
const username = testConfig.users.validUser;
const expectedStatus = testConfig.statusCodes.success;
```

## Benefits

✅ **No Code Changes** - Update parameters via environment variables  
✅ **Easy CI/CD** - Pass parameters in GitHub Actions, Jenkins, etc.  
✅ **Multi-Environment** - Test same tests in dev, staging, production  
✅ **Data-Driven** - Run same tests with different data  
✅ **Secure** - Keep credentials in .env files, not in code  
✅ **Debugging** - Set VERBOSE=true to see detailed output  

## Next Steps

1. ✅ Generated tests are using `test-config.ts`
2. 📝 Copy `.env.example` to `.env` and customize values
3. 🚀 Run tests with custom parameters
4. 📊 View results in HTML report
