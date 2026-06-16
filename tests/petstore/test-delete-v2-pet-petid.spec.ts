/**
 * AUTO-GENERATED TEST - Instructions from prompts.json
 * Last Updated: 2026-06-03T13:43:27.939Z
 * 
 * PERSONA:
 * You are an expert SDET specializing in Playwright API automation....
 * 
 * STANDARDS:
 * Write clean, modern TypeScript code using Playwright's built-in `reque
 * 
 * CONSTRAINTS & RULES:
 * 1. Read the provided JSON and map queryParams to Playwright params obj
 * 2. Map headers to Playwright headers object, EXCLUDE Authorization hea
 * 3. Map body to Playwright data payload
 * 4. Write assertions: expect status code and validate response content
 * 5. Use full URL: request.get(apiConfig.baseUrl + apiConfig.endpoint, o
 * 
 * For full constraints, see: prompts.json -> apiTesting.constraints
 * Auto-healing workflow: Run tests → npx playwright show-report → node utils/ai-triage.js
 */

import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';
import { testConfig } from '../../test-config';

dotenv.config();

// Use the unique baseUrl from the discovered API
const baseUrl = 'https://petstore.swagger.io'; // keep global.......

// API Configuration
const apiConfig = {
  "name": "Test DELETE /v2/pet/{petId}",
  "type": "api",
  "method": "DELETE",
  "baseUrl": baseUrl,
  "endpoint": "/v2/pet/{petId}",
  "queryParams": {},
  "headers": {
    "accept": "application/json"
},
  "body": null
};

test.describe('v2 pet {petId}', () => {
  test(`[POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Delete`, async ({ request }) => {
    // Test Type: POSITIVE (Happy Path)
    // Purpose: Validate successful API call with valid data
    
    // Rule 1: Map queryParams to Playwright 'params'
    const params = apiConfig.queryParams;

    // Rule 2: Map headers to Playwright 'headers', exclude certain headers
    const headers: Record<string, string> = {};
    headers["api_key"] = testConfig.users.validUser || "special-key";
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
        const paramName = param.slice(1, -1);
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

    // Pre-requisite: Create resource to delete
    if (apiConfig.endpoint.includes('/pet/')) {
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
    }

    // Make the API request
    const response = await request.delete(url, requestOptions);

    // Rule 4: Write at least two assertions
    expect(response.status()).toBe(testConfig.statusCodes.success);
    expect(response.ok()).toBeTruthy();

    // Optional: Log response for debugging
    console.log(`Response Status: ${response.status()}`);
  });
});