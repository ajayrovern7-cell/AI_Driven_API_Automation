import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';
import { testConfig } from '../../test-config';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

// Globally managed Base URL (Environment aware)
const getGlobalBaseUrl = (originalUrl: string) => {
  if (originalUrl.includes('trello')) return testConfig.trello?.baseUrl || 'https://api.trello.com/1';
  return testConfig.admin?.baseUrl || 'https://api.trello.com/1';
};

test.describe('Trello API - Consolidated Suite', () => {

  // ==========================================
  // 1 BOARDS {TRELLOBOARDID} OPERATIONS
  // ==========================================
  test.describe('1 boards {trelloBoardId}', () => {test(`TC001: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @DDelete`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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

    // Pre-requisite: Create resource to modify/delete
    if (apiConfig.endpoint.includes('/pet/') && !apiConfig.endpoint.includes('uploadImage')) {
      await request.post(apiConfig.baseUrl + '/v2/pet', {
        data: { id: parseInt(testConfig.testData.petId?.toString() || '123456789'), name: "test_pet", status: "available" }
      });
    } else if (apiConfig.endpoint.includes('/store/order')) {
      await request.post(apiConfig.baseUrl + '/v2/store/order', {
        data: {
          id: parseInt(testConfig.testData.orderId?.toString() || '123456789'),
          petId: 1,
          quantity: 1,
          shipDate: new Date().toISOString(),
          status: "placed",
          complete: true
        }
      });
    } else if (apiConfig.endpoint.includes('/user')) {
      await request.post(apiConfig.baseUrl + '/v2/user', {
        data: {
          id: 1,
          username: testConfig.testData.username || "testuser",
          firstName: "Test",
          lastName: "User",
          email: "test@example.com",
          password: "password",
          phone: "12345",
          userStatus: 1
        }
      });
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/boards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello board to safely test DELETE...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/boards/', {
        params: { ...params, name: "Temporary Board (DELETE)" }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/boards/' + setupData.id;
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/lists/')) {
      console.log('⚙️  Setup: Creating a temporary Trello list to safely test DELETE...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/lists', {
        params: { ...params, name: "Temporary List (DELETE)", idBoard: testConfig.testData.trelloBoardId }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/lists/' + setupData.id;
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/cards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello card to safely test DELETE...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/cards', {
        params: { ...params, name: "Temporary Card (DELETE)", idList: testConfig.testData.trelloListId }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/cards/' + setupData.id;
    }

    // Make the API request
    const response = await request.delete(url, requestOptions);

    // Rule 4: Write at least two assertions
    const validDeleteStatus = [200, 204].includes(response.status());
    expect(validDeleteStatus).toBeTruthy();
    expect(response.ok()).toBeTruthy();
    if (response.status() === 200) {
      const responseBody = await response.json();
      expect(responseBody).toBeTruthy();
    }

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
    
    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

  // ==========================================
  // 1 CARDS {TRELLOCARDID} OPERATIONS
  // ==========================================
  test.describe('1 cards {trelloCardId}', () => {test(`TC002: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @DDelete`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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

    // Pre-requisite: Create resource to modify/delete
    if (apiConfig.endpoint.includes('/pet/') && !apiConfig.endpoint.includes('uploadImage')) {
      await request.post(apiConfig.baseUrl + '/v2/pet', {
        data: { id: parseInt(testConfig.testData.petId?.toString() || '123456789'), name: "test_pet", status: "available" }
      });
    } else if (apiConfig.endpoint.includes('/store/order')) {
      await request.post(apiConfig.baseUrl + '/v2/store/order', {
        data: {
          id: parseInt(testConfig.testData.orderId?.toString() || '123456789'),
          petId: 1,
          quantity: 1,
          shipDate: new Date().toISOString(),
          status: "placed",
          complete: true
        }
      });
    } else if (apiConfig.endpoint.includes('/user')) {
      await request.post(apiConfig.baseUrl + '/v2/user', {
        data: {
          id: 1,
          username: testConfig.testData.username || "testuser",
          firstName: "Test",
          lastName: "User",
          email: "test@example.com",
          password: "password",
          phone: "12345",
          userStatus: 1
        }
      });
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/boards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello board to safely test DELETE...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/boards/', {
        params: { ...params, name: "Temporary Board (DELETE)" }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/boards/' + setupData.id;
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/lists/')) {
      console.log('⚙️  Setup: Creating a temporary Trello list to safely test DELETE...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/lists', {
        params: { ...params, name: "Temporary List (DELETE)", idBoard: testConfig.testData.trelloBoardId }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/lists/' + setupData.id;
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/cards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello card to safely test DELETE...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/cards', {
        params: { ...params, name: "Temporary Card (DELETE)", idList: testConfig.testData.trelloListId }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/cards/' + setupData.id;
    }

    // Make the API request
    const response = await request.delete(url, requestOptions);

    // Rule 4: Write at least two assertions
    const validDeleteStatus = [200, 204].includes(response.status());
    expect(validDeleteStatus).toBeTruthy();
    expect(response.ok()).toBeTruthy();
    if (response.status() === 200) {
      const responseBody = await response.json();
      expect(responseBody).toBeTruthy();
    }

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
    
    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

  // ==========================================
  // 1 BOARDS {TRELLOBOARDID} ACTIONS OPERATIONS
  // ==========================================
  test.describe('1 boards {trelloBoardId} actions', () => {test(`TC003: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @GRead`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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
    
    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

  // ==========================================
  // 1 BOARDS {TRELLOBOARDID} LISTS OPERATIONS
  // ==========================================
  test.describe('1 boards {trelloBoardId} lists', () => {test(`TC004: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @GRead`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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
    
    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

  // ==========================================
  // 1 BOARDS {TRELLOBOARDID} OPERATIONS
  // ==========================================
  test.describe('1 boards {trelloBoardId}', () => {test(`TC005: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @GRead`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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

    // Rule 6: Schema Validation
    const expectedSchema = {
        "id": "string",
        "name": "string",
        "desc": "string",
        "closed": "boolean",
        "url": "string"
    };
    const dataToValidate = Array.isArray(responseBody) ? responseBody[0] : responseBody;
    if (dataToValidate) {
      for (const [key, type] of Object.entries(expectedSchema)) {
        expect(dataToValidate).toHaveProperty(key);
        if (type !== 'any' && dataToValidate[key] !== null) {
          expect(typeof dataToValidate[key]).toBe(type);
        }
      }
    }

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
    
    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

  // ==========================================
  // 1 MEMBERS ME OPERATIONS
  // ==========================================
  test.describe('1 members me', () => {test(`TC006: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @GRead`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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
    
    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

  // ==========================================
  // 1 BOARDS OPERATIONS
  // ==========================================
  test.describe('1 boards', () => {test(`TC007: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @PCreate`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        const trelloApiKey = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        const trelloApiToken = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;

        // Ensure API key and token are present for Trello
        if (!trelloApiKey || !trelloApiToken) {
          throw new Error('Trello API Key or Token is missing. Please ensure TRELLO_API_KEY and TRELLO_API_TOKEN are set in environment variables or testConfig.');
        }

        params.key = trelloApiKey;
        params.token = trelloApiToken;
        
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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
    const response = await request.post(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.created);
    expect(response.ok()).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
    
    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

  // ==========================================
  // 1 CARDS OPERATIONS
  // ==========================================
  test.describe('1 cards', () => {test(`TC008: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @PCreate`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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
    const response = await request.post(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.created);
    expect(response.ok()).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
    
    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

  // ==========================================
  // 1 LISTS OPERATIONS
  // ==========================================
  test.describe('1 lists', () => {test(`TC009: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @PCreate`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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
    const response = await request.post(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.created);
    expect(response.ok()).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
    
    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

  // ==========================================
  // 1 BOARDS {TRELLOBOARDID} OPERATIONS
  // ==========================================
  test.describe('1 boards {trelloBoardId}', () => {test(`TC010: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @PUpdate`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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

    // Pre-requisite: Create resource to modify/delete
    if (apiConfig.endpoint.includes('/pet/') && !apiConfig.endpoint.includes('uploadImage')) {
      await request.post(apiConfig.baseUrl + '/v2/pet', {
        data: { id: parseInt(testConfig.testData.petId?.toString() || '123456789'), name: "test_pet", status: "available" }
      });
    } else if (apiConfig.endpoint.includes('/store/order')) {
      await request.post(apiConfig.baseUrl + '/v2/store/order', {
        data: {
          id: parseInt(testConfig.testData.orderId?.toString() || '123456789'),
          petId: 1,
          quantity: 1,
          shipDate: new Date().toISOString(),
          status: "placed",
          complete: true
        }
      });
    } else if (apiConfig.endpoint.includes('/user')) {
      await request.post(apiConfig.baseUrl + '/v2/user', {
        data: {
          id: 1,
          username: testConfig.testData.username || "testuser",
          firstName: "Test",
          lastName: "User",
          email: "test@example.com",
          password: "password",
          phone: "12345",
          userStatus: 1
        }
      });
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/boards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello board to safely test PUT...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/boards/', {
        params: { ...params, name: "Temporary Board (PUT)" }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/boards/' + setupData.id;
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/lists/')) {
      console.log('⚙️  Setup: Creating a temporary Trello list to safely test PUT...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/lists', {
        params: { ...params, name: "Temporary List (PUT)", idBoard: testConfig.testData.trelloBoardId }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/lists/' + setupData.id;
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/cards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello card to safely test PUT...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/cards', {
        params: { ...params, name: "Temporary Card (PUT)", idList: testConfig.testData.trelloListId }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/cards/' + setupData.id;
    }

    // Make the API request
    const response = await request.put(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.created);
    expect(response.ok()).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
    
    // Teardown: Clean up the temporary resource created for the test
    if (apiConfig.baseUrl.includes('trello.com')) {
      console.log('🧹 Teardown: Deleting temporary Trello board...');
      await request.delete(url, { params });
    }

    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

  // ==========================================
  // 1 CARDS {TRELLOCARDID} OPERATIONS
  // ==========================================
  test.describe('1 cards {trelloCardId}', () => {test(`TC011: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @PUpdate`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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

    // Pre-requisite: Create resource to modify/delete
    if (apiConfig.endpoint.includes('/pet/') && !apiConfig.endpoint.includes('uploadImage')) {
      await request.post(apiConfig.baseUrl + '/v2/pet', {
        data: { id: parseInt(testConfig.testData.petId?.toString() || '123456789'), name: "test_pet", status: "available" }
      });
    } else if (apiConfig.endpoint.includes('/store/order')) {
      await request.post(apiConfig.baseUrl + '/v2/store/order', {
        data: {
          id: parseInt(testConfig.testData.orderId?.toString() || '123456789'),
          petId: 1,
          quantity: 1,
          shipDate: new Date().toISOString(),
          status: "placed",
          complete: true
        }
      });
    } else if (apiConfig.endpoint.includes('/user')) {
      await request.post(apiConfig.baseUrl + '/v2/user', {
        data: {
          id: 1,
          username: testConfig.testData.username || "testuser",
          firstName: "Test",
          lastName: "User",
          email: "test@example.com",
          password: "password",
          phone: "12345",
          userStatus: 1
        }
      });
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/boards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello board to safely test PUT...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/boards/', {
        params: { ...params, name: "Temporary Board (PUT)" }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/boards/' + setupData.id;
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/lists/')) {
      console.log('⚙️  Setup: Creating a temporary Trello list to safely test PUT...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/lists', {
        params: { ...params, name: "Temporary List (PUT)", idBoard: testConfig.testData.trelloBoardId }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/lists/' + setupData.id;
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/cards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello card to safely test PUT...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/cards', {
        params: { ...params, name: "Temporary Card (PUT)", idList: testConfig.testData.trelloListId }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/cards/' + setupData.id;
    }

    // Make the API request
    const response = await request.put(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.created);
    expect(response.ok()).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
    
    // Teardown: Clean up the temporary resource created for the test
    if (apiConfig.baseUrl.includes('trello.com')) {
      console.log('🧹 Teardown: Deleting temporary Trello card...');
      await request.delete(url, { params });
    }

    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

  // ==========================================
  // 1 LISTS {TRELLOLISTID} OPERATIONS
  // ==========================================
  test.describe('1 lists {trelloListId}', () => {test(`TC012: [POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} - @PUpdate`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...apiConfig.queryParams };
      if (apiConfig.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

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
      let url = apiConfig.baseUrl + apiConfig.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (apiConfig.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, `${testConfig.testData[paramName] || '123456789'}`);
      });
    }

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

    // Pre-requisite: Create resource to modify/delete
    if (apiConfig.endpoint.includes('/pet/') && !apiConfig.endpoint.includes('uploadImage')) {
      await request.post(apiConfig.baseUrl + '/v2/pet', {
        data: { id: parseInt(testConfig.testData.petId?.toString() || '123456789'), name: "test_pet", status: "available" }
      });
    } else if (apiConfig.endpoint.includes('/store/order')) {
      await request.post(apiConfig.baseUrl + '/v2/store/order', {
        data: {
          id: parseInt(testConfig.testData.orderId?.toString() || '123456789'),
          petId: 1,
          quantity: 1,
          shipDate: new Date().toISOString(),
          status: "placed",
          complete: true
        }
      });
    } else if (apiConfig.endpoint.includes('/user')) {
      await request.post(apiConfig.baseUrl + '/v2/user', {
        data: {
          id: 1,
          username: testConfig.testData.username || "testuser",
          firstName: "Test",
          lastName: "User",
          email: "test@example.com",
          password: "password",
          phone: "12345",
          userStatus: 1
        }
      });
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/boards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello board to safely test PUT...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/boards/', {
        params: { ...params, name: "Temporary Board (PUT)" }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/boards/' + setupData.id;
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/lists/')) {
      console.log('⚙️  Setup: Creating a temporary Trello list to safely test PUT...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/lists', {
        params: { ...params, name: "Temporary List (PUT)", idBoard: testConfig.testData.trelloBoardId }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/lists/' + setupData.id;
    } else if (apiConfig.baseUrl.includes('trello.com') && apiConfig.endpoint.includes('/cards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello card to safely test PUT...');
      const setupRes = await request.post(apiConfig.baseUrl + '/1/cards', {
        params: { ...params, name: "Temporary Card (PUT)", idList: testConfig.testData.trelloListId }
      });
      const setupData = await setupRes.json();
      url = apiConfig.baseUrl + '/1/cards/' + setupData.id;
    }

    // Make the API request
    const response = await request.put(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.created);
    expect(response.ok()).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
    
    // Teardown: Clean up the temporary resource created for the test
    if (apiConfig.baseUrl.includes('trello.com')) {
      console.log('🧹 Teardown: Deleting temporary Trello list...');
      // Lists usually require archiving in Trello (PUT closed: true) rather than DELETE, but for consistency if your API supports it:
      await request.put(url + '/closed', { params: { ...params, value: 'true' } });
    }

    } catch (error) {
      console.error(`❌ Test failed: ${error}`);
      throw error;
    }
  });});

});
