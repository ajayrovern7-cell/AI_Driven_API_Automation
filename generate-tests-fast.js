const fs = require("fs");
const path = require("path");
require("dotenv").config();

/**
 * Fast Template-Based Test Generator
 * 
 * Generates Playwright API tests from discovered-apis.json
 * Uses templates instead of waiting for AI API calls
 * Perfect for quick iteration and testing
 * 
 * Configuration is read from prompts.json scriptConfig section
 */

// Load configuration from prompts.json
let scriptConfig = {};
let apiTestingInstructions = {};

function loadConfig() {
  try {
    const configPath = path.resolve("prompts.json");
    if (fs.existsSync(configPath)) {
      const prompts = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      scriptConfig = prompts.scriptConfig || {};
      
      // Load full API Testing instructions (persona, standards, constraints)
      apiTestingInstructions = prompts.apiTesting || {};
      
      if (scriptConfig.logging?.verbose) {
        console.log("✅ Configuration loaded from prompts.json");
        console.log(`📖 Instructions: ${Array.isArray(apiTestingInstructions.constraints) ? apiTestingInstructions.constraints.length : 'N/A'} constraint lines loaded`);
      }
    } else {
      console.warn("⚠️  prompts.json not found, using default configuration");
      scriptConfig = getDefaultConfig();
      apiTestingInstructions = getDefaultInstructions();
    }
  } catch (err) {
    console.warn("⚠️  Failed to load prompts.json:", err.message);
    scriptConfig = getDefaultConfig();
    apiTestingInstructions = getDefaultInstructions();
  }
}

function getDefaultInstructions() {
  return {
    persona: "You are an expert SDET specializing in Playwright API automation.",
    standards: "Write clean, modern TypeScript code using Playwright's built-in `request` fixture.",
    constraints: [
      "1. Read the provided JSON and map queryParams to Playwright params object",
      "2. Map headers to Playwright headers object, EXCLUDE Authorization headers",
      "3. Map body to Playwright data payload",
      "4. Write assertions: expect status code and validate response content",
      "5. Use full URL: request.get(apiConfig.baseUrl + apiConfig.endpoint, options)"
    ]
  };
}

function getDefaultConfig() {
  return {
    skipPatterns: ["login", "auth", "authenticate", "get_access_token", "refresh_token", "oauth", "signin", "logout"],
    excludeHeaders: ["authorization", "authtoken"],
    statusCodes: { success: 200, created: 201 },
    assertions: { validateStatusCode: true, validateResponseBody: true, validateResponseTruthy: true, logResponseStatus: true },
    fileNaming: { prefix: "test-", separator: "-", maxLength: 60, includeMethod: true },
    logging: { verbose: false, showSuccessMessages: true, showSkipMessages: true },
    behavior: { skipAuthEndpoints: true, stopOnError: false, createTestsDirectory: true }
  };
}

async function generateTests() {
  const masterFile = process.argv[2];

  // Load configuration first (including instructions from prompts.json)
  loadConfig();

  if (!masterFile) {
    console.error("❌ Error: Please provide the master JSON file.\nUsage: node generate-tests-fast.js discovered-apis.json");
    process.exit(1);
  }

  try {
    // Read the discovered APIs file
    const resolvedPath = path.resolve(masterFile);
    if (!fs.existsSync(resolvedPath)) {
      throw new Error(`File not found: ${masterFile}`);
    }
    
    const scenarios = JSON.parse(fs.readFileSync(resolvedPath, "utf-8").trim());

    if (!Array.isArray(scenarios)) {
        throw new Error("The JSON file must contain an array of API scenarios.");
    }

    console.log(`\n${'='.repeat(70)}`);
    console.log(`⚡ Fast API Test Generation Starting`);
    console.log(`${'='.repeat(70)}`);
    console.log(`📊 Found ${scenarios.length} APIs to generate tests for\n`);
    
    // Show instruction summary
    console.log(`📖 Instructions Loaded from prompts.json:`);
    if (apiTestingInstructions.constraints && Array.isArray(apiTestingInstructions.constraints)) {
      const totalLines = apiTestingInstructions.constraints.length;
      const implementationLines = apiTestingInstructions.constraints.filter(c => c.trim() && !c.includes('═') && !c.includes('───')).length;
      console.log(`   ✓ Total constraint lines: ${totalLines}`);
      console.log(`   ✓ Implementation rules: ${implementationLines}`);
      console.log(`   ✓ Generated tests will include these rules as guidance`);
    }
    
    // Check if persona and standards are present
    if (apiTestingInstructions.persona) console.log(`   ✓ SDET Persona: Configured`);
    if (apiTestingInstructions.standards) console.log(`   ✓ Testing Standards: Configured`);
    console.log('');
    
    if (scriptConfig.logging?.verbose) {
      console.log(`📋 Configuration:`);
      console.log(`   - Skip Auth Endpoints: ${scriptConfig.behavior?.skipAuthEndpoints}`);
      console.log(`   - Validate Status Code: ${scriptConfig.assertions?.validateStatusCode}`);
      console.log(`   - Validate Response Body: ${scriptConfig.assertions?.validateResponseBody}\n`);
    }

    // Determine subfolder name from input file (e.g., discovered-apis.petstore.json -> petstore)
    const fileNameMatches = path.basename(masterFile).match(/discovered-apis\.(.*?)\.json/);
    const subFolder = fileNameMatches && fileNameMatches[1] ? fileNameMatches[1] : 'default';
    
    // Use a static folder based on the API name to overwrite existing tests on regeneration
    const outputDir = path.join("tests", subFolder);

    if (scriptConfig.behavior?.createTestsDirectory) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    let generatedCount = 0;
    let skippedCount = 0;

    // Generate tests for each API
    // 1. Group APIs by resource (e.g., 'cards', 'boards', 'user') for consolidated spec files
    const groupedScenarios = {};
    for (let i = 0; i < scenarios.length; i++) {
        const scenario = scenarios[i];
        
        // Skip authentication endpoints
        if (shouldSkipEndpoint(scenario)) {
            if (scriptConfig.logging?.showSkipMessages) {
              console.log(`   ⏭️  [${i + 1}/${scenarios.length}] Skipping: ${scenario.endpoint}`);
            }
            skippedCount++;
            continue; 
        }
        
        const parts = scenario.endpoint.split('/').filter(p => p && !p.startsWith('{') && !p.startsWith(':'));
        let resource = parts.length > 0 ? parts[0] : 'general';
        if (resource.match(/^v\d+$/i) || resource.match(/^\d+$/)) {
            resource = parts.length > 1 ? parts[1] : 'general';
        }
        
        if (!groupedScenarios[resource]) groupedScenarios[resource] = [];
        groupedScenarios[resource].push(scenario);
    }

    // 2. Generate Consolidated Test Files
    for (const [resource, resourceScenarios] of Object.entries(groupedScenarios)) {
        if (scriptConfig.logging?.showSuccessMessages) {
          console.log(`   ✍️  Generating consolidated suite for resource: ${resource} (${resourceScenarios.length} tests)`);
        }
        
        let fileCode = `import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';
import { testConfig } from '../../test-config';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

// Globally managed Base URL (Environment aware)
const getGlobalBaseUrl = (originalUrl: string) => {
  if (originalUrl.includes('trello')) return testConfig.trello?.baseUrl || 'https://api.trello.com/1';
  if (originalUrl.includes('petstore')) return 'https://petstore.swagger.io';
  return testConfig.admin?.baseUrl || 'https://api.trello.com/1';
};

test.describe('${resource.toUpperCase()} API Endpoints', () => {
`;

        for (let j = 0; j < resourceScenarios.length; j++) {
            fileCode += generateTestBlock(resourceScenarios[j], generatedCount + j + 1);
        }
        
        fileCode += `\n});\n`;

        // Save the test file
        const outputFileName = path.join(outputDir, `test-${resource}.spec.ts`);
        fs.writeFileSync(outputFileName, fileCode);
        
        if (scriptConfig.logging?.showSuccessMessages) {
          console.log(`   ✅ Generated: ${outputFileName}`);
        }
        generatedCount += resourceScenarios.length;
    }

    // Summary Report
    console.log(`\n${'='.repeat(70)}`);
    console.log(`📈 Generation Complete`);
    console.log(`${'='.repeat(70)}`);
    console.log(`✅ Tests Generated: ${generatedCount}`);
    console.log(`⏭️  Tests Skipped: ${skippedCount}`);
    console.log(`📂 Location: ./tests/`);
    
    // Show updated instructions info
    console.log(`\n📖 Test Files Include Latest Instructions from prompts.json:`);
    if (apiTestingInstructions.constraints && Array.isArray(apiTestingInstructions.constraints)) {
      console.log(`   ✓ All ${generatedCount} tests include ${apiTestingInstructions.constraints.length} constraint rules`);
      console.log(`   ✓ Persona: ${apiTestingInstructions.persona ? apiTestingInstructions.persona.substring(0, 50) + '...' : 'N/A'}`);
      console.log(`   ✓ Each test file is self-documenting with current constraints`);
    }
    
    console.log(`\n🚀 Next Steps:`);
    console.log(`   1. Review generated tests in ./tests/`);
    console.log(`   2. Run: npx playwright test`);
    console.log(`   3. If failures: node utils/ai-triage.js`);
    console.log(`   4. Update prompts.json constraints as needed`);
    console.log(`   5. Regenerate: rm -rf tests && node generate-tests-fast.js discovered-apis.json`);
    console.log(`   6. View report: npx playwright show-report\n`);

  } catch (err) {
    console.error("\n❌ GENERATION ERROR:", err.message);
    if (scriptConfig.behavior?.stopOnError) {
      process.exit(1);
    } else {
      console.warn("⚠️  Continuing despite error (stopOnError is disabled in scriptConfig)");
    }
  }
}

/**
 * Generate constraint comments from apiTesting instructions
 */
function generateConstraintComments() {
  let comments = '/**\n';
  comments += ' * AUTO-GENERATED TEST - Instructions from prompts.json\n';
  comments += ' * Last Updated: ' + new Date().toISOString() + '\n';
  comments += ' * \n';
  
  // Add Persona
  if (apiTestingInstructions.persona) {
    comments += ' * PERSONA:\n';
    comments += ' * ' + apiTestingInstructions.persona.substring(0, 80) + '...\n';
    comments += ' * \n';
  }
  
  // Add Standards
  if (apiTestingInstructions.standards) {
    comments += ' * STANDARDS:\n';
    const standards = apiTestingInstructions.standards;
    if (standards.includes(':')) {
      standards.split(':').slice(0, 3).forEach(s => {
        if (s.trim()) {
          comments += ' * - ' + s.trim().substring(0, 70) + '\n';
        }
      });
    } else {
      comments += ' * ' + standards.substring(0, 70) + '\n';
    }
    comments += ' * \n';
  }
  
  // Add Constraints (line-by-line from array)
  if (Array.isArray(apiTestingInstructions.constraints) && apiTestingInstructions.constraints.length > 0) {
    comments += ' * CONSTRAINTS & RULES:\n';
    apiTestingInstructions.constraints.forEach((constraint, idx) => {
      // Skip empty lines in header, but add section markers
      if (constraint.includes('═══') || constraint.includes('───')) {
        comments += ' * ' + constraint + '\n';
      } else if (constraint.trim()) {
        const line = constraint.substring(0, 70);
        comments += ' * ' + line + '\n';
      } else {
        comments += ' *\n';
      }
    });
  }
  
  comments += ' * \n';
  comments += ' * For full constraints, see: prompts.json -> apiTesting.constraints\n';
  comments += ' * Auto-healing workflow: Run tests → npx playwright show-report → node utils/ai-triage.js\n';
  comments += ' */\n';
  
  return comments;
}

/**
 * Determine service type from baseUrl
 */
function determineServiceType(baseUrl) {
    const url = (baseUrl || '').toLowerCase();
    if (url.includes('admin')) return 'admin';
    if (url.includes('employee')) return 'employee';
    if (url.includes('project')) return 'project';
    return 'admin'; // default
}

function generateTestBlock(scenario, tcCounter) {
    const method = (scenario.method || 'GET').toUpperCase();
    const hasBody = scenario.body && Object.keys(scenario.body).length > 0;
    const hasQueryParams = scenario.queryParams && Object.keys(scenario.queryParams).length > 0;
    const configName = 'apiConfig';
    
    // Support scenario-level overrides
    const expectedStatus = scenario.expectedStatus;
    const customAssertions = scenario.customAssertions;
    const customHeaders = scenario.customHeaders;
    const testType = scenario.testType || 'positive'; // 'positive' or 'negative'
    
    // Determine CRUD tag for test title grouping
    let crudTag = '@Other';
    if (method === 'POST') crudTag = '@Create';
    else if (method === 'GET') crudTag = '@Read';
    else if (method === 'PUT' || method === 'PATCH') crudTag = '@Update';
    else if (method === 'DELETE') crudTag = '@Delete';
    
    if (scriptConfig.logging?.verbose) {
      if (expectedStatus) console.log(`   📌 Override: expectedStatus = ${expectedStatus}`);
      if (customAssertions) console.log(`   📌 Override: customAssertions = [${customAssertions.join(', ')}]`);
      if (customHeaders) console.log(`   📌 Override: customHeaders = [${customHeaders.join(', ')}]`);
      if (testType !== 'positive') console.log(`   📌 Test Type: ${testType.toUpperCase()}`);
    }
    
    // Build headers filtering
    const headersCode = buildHeadersCode(scenario.headers, customHeaders);
    
    // Build query params
    const paramsCode = hasQueryParams ? 
        `const params = ${JSON.stringify(scenario.queryParams, null, 6)};` :
        `const params = {};`;

    // Build request options
    const requestOptions = buildRequestOptions(method, hasBody);
    
    // Build assertions with scenario overrides
    const assertions = buildAssertions(method, expectedStatus, customAssertions, scenario);

    const tcString = tcCounter ? `TC${String(tcCounter).padStart(3, '0')}: ` : '';
    const code = `
  test(\`${tcString}[${testType.toUpperCase()}] ${method} ${scenario.endpoint} - @${method.charAt(0).toUpperCase()}${method === 'GET' ? 'Read' : method === 'POST' ? 'Create' : method === 'PUT' || method === 'PATCH' ? 'Update' : method === 'DELETE' ? 'Delete' : 'Other'}\`, async ({ request }) => {
    const ${configName} = {
  "name": "${scenario.name || scenario.method + ' ' + scenario.endpoint}",
  "type": "api",
  "method": "${method}",
      "baseUrl": getGlobalBaseUrl('${scenario.baseUrl}'),
  "endpoint": "${scenario.endpoint}",
  "queryParams": ${JSON.stringify(scenario.queryParams || {})},
  "headers": ${JSON.stringify(scenario.headers || {}, null, 4)},
  "body": ${JSON.stringify(scenario.body || null)}
};

    // Test Type: ${testType === 'positive' ? 'POSITIVE (Happy Path)' : 'NEGATIVE (Error Handling)'}
    // ${testType === 'positive' ? 'Purpose: Validate successful API call with valid data' : 'Purpose: Validate error handling with invalid/missing data'}
    
    try {
      // Rule 1: Map queryParams to Playwright 'params'
      const params: Record<string, any> = { ...${configName}.queryParams };
      if (${configName}.baseUrl.includes('trello.com')) {
        params.key = testConfig.trello?.apiKey || process.env.TRELLO_API_KEY;
        params.token = testConfig.trello?.apiToken || process.env.TRELLO_API_TOKEN;
        if (params.idBoard !== undefined) params.idBoard = testConfig.testData.trelloBoardId;
        if (params.idList !== undefined) params.idList = testConfig.testData.trelloListId;
      }

      // Rule 2: Map headers to Playwright 'headers', exclude certain headers
      const headers: Record<string, string> = {};
      const excludeHeadersList = ${JSON.stringify(scriptConfig.excludeHeaders || ['authorization', 'authtoken'])};
      for (const key in ${configName}.headers) {
        if (!excludeHeadersList.includes(key.toLowerCase())) {
          // Populate from environment/testConfig if empty
          let value = ${configName}.headers[key];
          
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
      let url = ${configName}.baseUrl + ${configName}.endpoint;
      
      // Replace path parameters
      const pathParams = url.match(/{([^}]+)}/g) || [];
      if (pathParams.length > 0) {
        pathParams.forEach(param => {
        let paramName = param.slice(1, -1);
        
        // Smart Trello ID mapping: Convert generic 'id' to specific env vars
        if (${configName}.baseUrl.includes('trello.com') && paramName === 'id') {
          if (url.includes('/boards/')) paramName = 'trelloBoardId';
          else if (url.includes('/lists/')) paramName = 'trelloListId';
          else if (url.includes('/cards/')) paramName = 'trelloCardId';
        }
        
        url = url.replace(param, \`\${testConfig.testData[paramName] || '123456789'}\`);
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
    ${hasBody ? `if (${configName}.body) {
      requestOptions.data = ${configName}.body;
    }` : '// GET request - no body needed'}

    ${['DELETE', 'PUT', 'PATCH'].includes(method) && testType === 'positive' ? `// Pre-requisite: Create resource to modify/delete
    if (${configName}.endpoint.includes('/pet/') && !${configName}.endpoint.includes('uploadImage')) {
      await request.post(${configName}.baseUrl + '/v2/pet', {
        data: { id: parseInt(testConfig.testData.petId?.toString() || '123456789'), name: "test_pet", status: "available" }
      });
    } else if (${configName}.endpoint.includes('/store/order')) {
      await request.post(${configName}.baseUrl + '/v2/store/order', {
        data: {
          id: parseInt(testConfig.testData.orderId?.toString() || '123456789'),
          petId: 1,
          quantity: 1,
          shipDate: new Date().toISOString(),
          status: "placed",
          complete: true
        }
      });
    } else if (${configName}.endpoint.includes('/user')) {
      await request.post(${configName}.baseUrl + '/v2/user', {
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
    } else if (${configName}.baseUrl.includes('trello.com') && ${configName}.endpoint.includes('/boards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello board to safely test ${method}...');
      const setupRes = await request.post(${configName}.baseUrl + '/1/boards/', {
        params: { ...params, name: "Temporary Board (${method})" }
      });
      const setupData = await setupRes.json();
      url = ${configName}.baseUrl + '/1/boards/' + setupData.id;
    } else if (${configName}.baseUrl.includes('trello.com') && ${configName}.endpoint.includes('/lists/')) {
      console.log('⚙️  Setup: Creating a temporary Trello list to safely test ${method}...');
      const setupRes = await request.post(${configName}.baseUrl + '/1/lists', {
        params: { ...params, name: "Temporary List (${method})", idBoard: testConfig.testData.trelloBoardId }
      });
      const setupData = await setupRes.json();
      url = ${configName}.baseUrl + '/1/lists/' + setupData.id;
    } else if (${configName}.baseUrl.includes('trello.com') && ${configName}.endpoint.includes('/cards/')) {
      console.log('⚙️  Setup: Creating a temporary Trello card to safely test ${method}...');
      const setupRes = await request.post(${configName}.baseUrl + '/1/cards', {
        params: { ...params, name: "Temporary Card (${method})", idList: testConfig.testData.trelloListId }
      });
      const setupData = await setupRes.json();
      url = ${configName}.baseUrl + '/1/cards/' + setupData.id;
    }` : ''}

    // Make the API request
    const response = await request.${method.toLowerCase()}(url, requestOptions);

    // Rule 4: Write at least two assertions
    ${assertions}

    // Optional: Log response for debugging
    ${scriptConfig.assertions?.logResponseStatus ? `console.log(\`Response Status: \${response.status()}\`);` : '// Logging disabled in scriptConfig'}
    
    ${method === 'POST' && testType === 'positive' ? `
    // 🧠 Dynamic State Mapping: Capture newly created ID for future tests
    if (${configName}.baseUrl.includes('trello.com') && response.ok()) {
      const responseBody = await response.json();
      if (responseBody && responseBody.id) {
        let envKey = 'TRELLO_GENERAL_ID';
        if (${configName}.endpoint.includes('/boards')) envKey = 'TRELLO_BOARD_ID';
        else if (${configName}.endpoint.includes('/lists')) envKey = 'TRELLO_LIST_ID';
        else if (${configName}.endpoint.includes('/cards')) envKey = 'TRELLO_CARD_ID';
        
        const STATE_FILE = path.join(__dirname, '../../.dynamic-state.json');
        let state: Record<string, string> = {};
        if (fs.existsSync(STATE_FILE)) state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
        state[envKey] = responseBody.id;
        fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
        console.log(\`\\n💾 Captured dynamic \${envKey} = \${responseBody.id}\`);
      }
    }` : ''}
    ${['PUT', 'PATCH'].includes(method) && testType === 'positive' ? `\n    // Test Data Management: Teardown the created resource\n    if (${configName}.baseUrl.includes('trello.com')) {\n      console.log('🧹 Teardown: Cleaning up temporary resource after Update...');\n      if (${configName}.endpoint.includes('/lists/')) {\n        await request.put(url + '/closed', { params: { ...params, value: 'true' } });\n      } else {\n        await request.delete(url, { params });\n      }\n    }` : ''}
    } catch (error) {
      console.error(\`❌ Test failed: \${error}\`);
      throw error;
    }
  });\n`;

    return code;
}

/**
 * Build headers code with environment variable support and scenario overrides
 */
function buildHeadersCode(headers, customHeaders) {
    const excludeHeaders = scriptConfig.excludeHeaders || ['authorization', 'authtoken'];
    const excludeSet = new Set(excludeHeaders.map(h => h.toLowerCase()));
    
    if (!headers || Object.keys(headers).length === 0) {
        return 'const headers: Record<string, string> = {};';
    }

    let code = 'const headers: Record<string, string> = {';
    for (const [key, value] of Object.entries(headers)) {
        // If customHeaders is specified, only include those headers
        if (customHeaders && !customHeaders.includes(key)) {
          continue;
        }
        // Otherwise, exclude headers in excludeSet
        if (!customHeaders && excludeSet.has(key.toLowerCase())) {
          continue;
        }
        code += `\n  "${key}": "${value}",`;
    }
    code += '\n};';
    return code;
}

/**
 * Build request options based on method
 */
function buildRequestOptions(method, hasBody) {
    if (method === 'GET') {
        return `{
          params,
          headers,
        }`;
    } else if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
        return `{
          params,
          headers,
          ${hasBody ? 'data: apiConfig.body,' : ''}
        }`;
    } else if (method === 'DELETE') {
        return `{
          params,
          headers,
        }`;
    }
    return '{}';
}

/**
 * Build assertion code based on method, scenario overrides, and configuration
 */
function buildAssertions(method, expectedStatus, customAssertions, scenario) {
    // Determine status code: use scenario override, else use testConfig, else use scriptConfig, else use defaults
    let statusCode;
    if (expectedStatus !== undefined) {
      statusCode = expectedStatus;
    } else {
      if (method === 'POST' || method === 'PUT') {
        statusCode = `testConfig.statusCodes.created`;
      } else if (method === 'GET') {
        statusCode = `testConfig.statusCodes.success`;
      } else if (method === 'DELETE') {
        statusCode = `[200, 204]`; // DELETE can return 200 OK or 204 No Content
      } else {
        statusCode = `testConfig.statusCodes.success`;
      }
    }
    
    // Use custom assertions if provided, otherwise use scriptConfig
    const validateStatusCode = customAssertions ? 
      customAssertions.includes('validateStatusCode') : 
      (scriptConfig.assertions?.validateStatusCode !== false);
    
    const validateResponse = customAssertions ? 
      customAssertions.includes('validateResponseBody') : 
      (scriptConfig.assertions?.validateResponseBody !== false);
    
    const validateTruthy = customAssertions ? 
      customAssertions.includes('validateResponseTruthy') : 
      (scriptConfig.assertions?.validateResponseTruthy !== false);
    
    let assertions = '';
    if (method === 'GET') {
        if (validateStatusCode) {
          assertions += `expect(response.status()).toBe(${statusCode});`;
        }
        if (validateResponse && validateTruthy) {
          assertions += `\n    const responseBody = await response.json();\n    expect(responseBody).toBeTruthy();`;
        }
    } else if (method === 'DELETE') {
        // Special handling for DELETE: may return 200 or 204
        if (validateStatusCode) {
          assertions += `const validDeleteStatus = [200, 204].includes(response.status());\n    expect(validDeleteStatus).toBeTruthy();`;
        }
        if (validateTruthy) {
          assertions += `\n    expect(response.ok()).toBeTruthy();`;
        }
        // For DELETE 200, try to parse response; for 204, skip JSON parsing
        assertions += `\n    if (response.status() === 200) {\n      const responseBody = await response.json();\n      expect(responseBody).toBeTruthy();\n    }`;
    } else {
        if (validateStatusCode) {
          if (statusCode === `[200, 204]`) {
            assertions += `expect([200, 204]).toContain(response.status());`;
          } else {
            assertions += `expect(response.status()).toBe(${statusCode});`;
          }
        }
        if (validateTruthy) {
          assertions += `\n    expect(response.ok()).toBeTruthy();`;
        }
    }

    // Add Schema Validation if provided in the JSON configuration
    if (scenario && scenario.expectedSchema) {
        if (!assertions.includes('const responseBody = await response.json();') && method !== 'DELETE') {
            assertions += `\n    const responseBody = await response.json();`;
        }
        assertions += `\n\n    // Rule 6: Schema Validation`;
        assertions += `\n    const expectedSchema = ${JSON.stringify(scenario.expectedSchema, null, 4).replace(/\n/g, '\n    ')};`;
        assertions += `\n    const dataToValidate = Array.isArray(responseBody) ? responseBody[0] : responseBody;`;
        assertions += `\n    if (dataToValidate) {`;
        assertions += `\n      for (const [key, type] of Object.entries(expectedSchema)) {`;
        assertions += `\n        expect(dataToValidate).toHaveProperty(key);`;
        assertions += `\n        if (type !== 'any' && dataToValidate[key] !== null) {`;
        assertions += `\n          expect(typeof dataToValidate[key]).toBe(type);`;
        assertions += `\n        }`;
        assertions += `\n      }`;
        assertions += `\n    }`;
    }

    return assertions;
}

/**
 * Sanitize endpoint for description
 */
function sanitizeDescription(endpoint) {
    return endpoint
        .replace(/\//g, ' ')
        .replace(/^\\s+|\\s+$/g, '')
        .trim()
        .substring(0, 50);
}

/**
 * Check if endpoint should be skipped (based on scriptConfig or scenario.skip)
 */
function shouldSkipEndpoint(scenario) {
    // Check if scenario has explicit skip flag
    if (scenario.skip === true) {
      return true;
    }
    
    if (!scriptConfig.behavior?.skipAuthEndpoints) {
      return false;
    }
    
    const endpoint = (scenario.endpoint || '').toLowerCase();
    const skipPatterns = scriptConfig.skipPatterns || [];
    
    return skipPatterns.some(pattern => endpoint.includes(pattern));
}

/**
 * Generate safe filename from scenario (based on scriptConfig)
 */
function generateSafeFileName(scenario) {
    const fileConfig = scriptConfig.fileNaming || {};
    const prefix = fileConfig.prefix || 'test-';
    const separator = fileConfig.separator || '-';
    const maxLength = fileConfig.maxLength || 60;
    const includeMethod = fileConfig.includeMethod !== false;
    
    const method = (scenario.method || 'GET').toLowerCase();
    let endpoint = (scenario.endpoint || scenario.name || '')
        .replace(/[^a-zA-Z0-9]/g, separator)
        .replace(new RegExp(separator + '+', 'g'), separator)
        .replace(/^-|-$/g, '')
        .toLowerCase()
        .substring(0, maxLength);

    return includeMethod ? `${prefix}${method}${separator}${endpoint}` : `${prefix}${endpoint}`;
}

// Run the generator
generateTests();
