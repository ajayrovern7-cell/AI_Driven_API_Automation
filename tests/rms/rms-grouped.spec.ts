import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';
import { testConfig } from '../../test-config';

dotenv.config();

// Globally managed Base URL (Environment aware)
const getGlobalBaseUrl = (originalUrl: string) => {
  if (originalUrl.includes('employee')) return testConfig.employee?.baseUrl || 'https://hrms-employee.senecaglobal.in';
  if (originalUrl.includes('project')) return testConfig.project?.baseUrl || 'https://hrms-project.senecaglobal.in';
  return testConfig.admin?.baseUrl || 'https://hrms-admin.senecaglobal.in';
};

test.describe('RMS API - Consolidated Suite', () => {

  // ==========================================
  // ADMIN API V1 FUNCTIONALROLE GETROLESANDDEPARTMENTS OPERATIONS
  // ==========================================
  test.describe('admin api v1 FunctionalRole GetRolesAndDepartments', () => {test(`TC001: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // ADMIN API V1 MENU GETMENUDETAILS ASSOCIATE OPERATIONS
  // ==========================================
  test.describe('admin api v1 Menu GetMenuDetails Associate', () => {test(`TC002: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // ADMIN API V1 PROFICIENCYLEVEL GETALL OPERATIONS
  // ==========================================
  test.describe('admin api v1 ProficiencyLevel GetAll', () => {test(`TC003: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // ADMIN API V1 REASON GETVOLUNTARYEXITREASONS OPERATIONS
  // ==========================================
  test.describe('admin api v1 Reason GetVoluntaryExitReasons', () => {test(`TC004: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // ADMIN API V1 SKILL GETSKILLSBYSEARCHSTRING OPERATIONS
  // ==========================================
  test.describe('admin api v1 Skill GetSkillsBySearchString', () => {test(`TC005: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // ADMIN API V1 USER GETUSEREMAIL OPERATIONS
  // ==========================================
  test.describe('admin api v1 User GetUserEmail', () => {test(`TC006: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // ADMIN API V1 USERROLE GETUSERDETAILSBYUSERNAME AJA OPERATIONS
  // ==========================================
  test.describe('admin api v1 UserRole GetUserDetailsByUserName aja', () => {test(`TC007: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // EMPLOYEE API V1 ASSOCIATEEXIT GETASSOCIATESFOREXIT OPERATIONS
  // ==========================================
  test.describe('employee api v1 AssociateExit GetAssociatesForExit', () => {test(`TC008: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // EMPLOYEE API V1 ASSOCIATEEXIT GETBYEMPLOYEEID 51 OPERATIONS
  // ==========================================
  test.describe('employee api v1 AssociateExit GetByEmployeeId 51', () => {test(`TC009: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // EMPLOYEE API V1 EMPLOYEESKILL GETBYEMPLOYEEID 51 A OPERATIONS
  // ==========================================
  test.describe('employee api v1 EmployeeSkill GetByEmployeeId 51 A', () => {test(`TC010: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // EMPLOYEE API V1 EMPLOYEESKILLWORKFLOW GETEMPLOYEES OPERATIONS
  // ==========================================
  test.describe('employee api v1 EmployeeSkillWorkFlow GetEmployeeS', () => {test(`TC011: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // PROJECT API V1 PROJECT GETPROJECTSBYEMPID 51 OPERATIONS
  // ==========================================
  test.describe('project api v1 Project GetProjectsByEmpId 51', () => {test(`TC012: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Read`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    // GET request - no body needed

    // Make the API request
    const response = await request.get(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    const responseBody = await response.json();
    expect(responseBody).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // EMPLOYEE API V1 ATTENDANCEREGULARIZATION GETNOTPUN OPERATIONS
  // ==========================================
  test.describe('employee api v1 AttendanceRegularization GetNotPun', () => {test(`TC013: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Create`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    if (apiConfig.body) {
      requestOptions.data = apiConfig.body;
    }

    // Make the API request
    const response = await request.post(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.created);
    expect(response.ok()).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // EMPLOYEE API V1 ATTENDANCEREGULARIZATION SAVEATTEN OPERATIONS
  // ==========================================
  test.describe('employee api v1 AttendanceRegularization SaveAtten', () => {test(`TC014: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Create`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    if (apiConfig.body) {
      requestOptions.data = apiConfig.body;
    }

    // Make the API request
    const response = await request.post(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.created);
    expect(response.ok()).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // EMPLOYEE API V1 BIOMETRICATTENDANCE GETATTENDANCED OPERATIONS
  // ==========================================
  test.describe('employee api v1 BioMetricAttendance GetAttendanceD', () => {test(`TC015: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Create`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    if (apiConfig.body) {
      requestOptions.data = apiConfig.body;
    }

    // Make the API request
    const response = await request.post(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.created);
    expect(response.ok()).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

  // ==========================================
  // EMPLOYEE API V1 BIOMETRICATTENDANCE GETATTENDANCES OPERATIONS
  // ==========================================
  test.describe('employee api v1 BioMetricAttendance GetAttendanceS', () => {test(`TC016: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Create`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    const excludeHeadersList = ["authorization","authtoken"];
    for (const key in apiConfig.headers) {
      if (!excludeHeadersList.includes(key.toLowerCase())) {
        // Populate from environment/testConfig if empty
        let value = apiConfig.headers[key];
        
        // Use testConfig for specific headers
        if (key.toLowerCase() === 'username' && !value) {
          value = testConfig.users.validUser; // From environment or default
        } else if (!value) {
          value = process.env.API_USERNAME || process.env.USER_EMAIL || '';
        }
        headers[key] = value;
      }
    }

    // Rule 5: Use full URL (baseUrl + endpoint) for proper routing
    const url = apiConfig.baseUrl + apiConfig.endpoint;

    // Prepare request options
    const requestOptions: {
      params?: Record<string, string | number | boolean>;
      headers?: Record<string, string>;
      data?: any;
    } = {
      params,
      headers,
    };

    // Rule 3: Map body to Playwright 'data' for POST/PUT/PATCH
    if (apiConfig.body) {
      requestOptions.data = apiConfig.body;
    }

    // Make the API request
    const response = await request.post(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.created);
    expect(response.ok()).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });});

});
