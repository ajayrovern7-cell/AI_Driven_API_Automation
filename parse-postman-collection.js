#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Parse Postman Collection and convert to standardized API spec
 */
function parsePostmanCollection(postmanPath) {
  const postmanData = JSON.parse(fs.readFileSync(postmanPath, 'utf-8'));
  
  const apiSpec = {
    info: postmanData.info,
    baseUrl: `${postmanData.variable.find(v => v.key === 'protocol')?.value || 'https'}://${postmanData.variable.find(v => v.key === 'host')?.value || 'api.trello.com'}/${postmanData.variable.find(v => v.key === 'basePath')?.value || '1'}`,
    endpoints: {}
  };

  // Recursively extract endpoints from items
  function extractEndpoints(items, category = '') {
    items.forEach(item => {
      if (item.item && item.item.length > 0) {
        // It's a folder
        const folderName = item.name.toLowerCase();
        apiSpec.endpoints[folderName] = apiSpec.endpoints[folderName] || [];
        extractEndpoints(item.item, folderName);
      } else if (item.request) {
        // It's an endpoint
        const request = item.request;
        const method = request.method || 'GET';
        
        // Parse URL
        let url = '';
        if (typeof request.url === 'string') {
          url = request.url;
        } else if (request.url && request.url.raw) {
          url = request.url.raw;
        } else if (request.url && Array.isArray(request.url.path)) {
          url = request.url.path.join('/');
        } else if (request.url && request.url.path && typeof request.url.path === 'string') {
          url = request.url.path;
        }

        // Build path from components or fallback
        let pathname = '';
        if (request.url && Array.isArray(request.url.path)) {
          pathname = '/' + request.url.path.join('/');
        } else if (url && typeof url === 'string') {
          try {
            // Handle both full URLs and path-only strings
            if (url.startsWith('http')) {
              const urlObj = new URL(url.replace(/{{(\w+)}}/g, (match, p1) => {
                const variable = postmanData.variable.find(v => v.key === p1);
                return variable ? variable.value : match;
              }));
              pathname = urlObj.pathname;
            } else {
              pathname = url.replace(/{{(\w+)}}/g, (match, p1) => {
                const variable = postmanData.variable.find(v => v.key === p1);
                return variable ? variable.value : match;
              });
            }
          } catch (e) {
            pathname = url;
          }
        }
        
        const params = {};
        
        // Parse query parameters from URL
        if (request.url && request.url.query && Array.isArray(request.url.query)) {
          request.url.query.forEach(q => {
            if (q.key && q.disabled !== true) {
              params[q.key] = q.description || q.value || '';
            }
          });
        }

        // Parse path variables
        if (request.url && request.url.variable && Array.isArray(request.url.variable)) {
          request.url.variable.forEach(v => {
            if (v.key) {
              params[v.key] = v.description || v.value || '';
            }
          });
        }

        // Extract category from folder structure
        const resourceCategory = category || item.name.toLowerCase();
        
        const endpoint = {
          name: item.name,
          method,
          path: pathname || '/',
          description: request.description || item.name,
          params: params,
          auth: request.auth ? 'required' : 'none',
          body: request.body || null
        };

        if (!apiSpec.endpoints[resourceCategory]) {
          apiSpec.endpoints[resourceCategory] = [];
        }
        
        apiSpec.endpoints[resourceCategory].push(endpoint);
      }
    });
  }

  extractEndpoints(postmanData.item);
  
  return apiSpec;
}

/**
 * Main function
 */
function main() {
  const postmanPath = path.join(__dirname, 'trello.postman.txt');
  
  if (!fs.existsSync(postmanPath)) {
    console.error('❌ Error: trello.postman.txt not found');
    process.exit(1);
  }

  console.log('📖 Parsing Postman collection...\n');
  
  const apiSpec = parsePostmanCollection(postmanPath);
  
  // Save the standardized API spec
  const apiSpecPath = path.join(__dirname, 'trello-api-spec.json');
  fs.writeFileSync(apiSpecPath, JSON.stringify(apiSpec, null, 2));
  console.log(`✅ API Spec saved: ${apiSpecPath}\n`);

  // Generate test files
  const testsDir = path.join(__dirname, 'tests', 'generated', 'trello');
  if (!fs.existsSync(testsDir)) {
    fs.mkdirSync(testsDir, { recursive: true });
  }

  console.log('📝 Generating test specifications...\n');
  
  let totalTests = 0;
  for (const [resource, endpoints] of Object.entries(apiSpec.endpoints)) {
    if (!Array.isArray(endpoints) || endpoints.length === 0) continue;
    
    const { fileName, content } = generateTestSpecFromSpec(apiSpec, resource, endpoints);
    const filePath = path.join(testsDir, fileName);
    
    fs.writeFileSync(filePath, content);
    totalTests += endpoints.length;
    console.log(`  ✅ ${resource.toUpperCase()}: ${endpoints.length} endpoints → ${fileName}`);
  }

  console.log(`\n✨ Generated ${totalTests} test cases!\n`);
  
  // Create environment template
  const envTemplate = `# Trello API Configuration
TRELLO_KEY=your_api_key_here
TRELLO_TOKEN=your_api_token_here

# Test Configuration
TEST_TIMEOUT=30000
HEADLESS=true
`;

  const envPath = path.join(__dirname, '.env.example');
  fs.writeFileSync(envPath, envTemplate);
  console.log(`📋 Environment template: ${envPath}`);
  
  console.log('\n🚀 Next steps:');
  console.log('  1. Copy .env.example to .env');
  console.log('  2. Add your Trello API key and token to .env');
  console.log('  3. Update test paths with real IDs');
  console.log('  4. Run: npm test -- tests/generated/trello/\n');
}

if (require.main === module) {
  main();
}

module.exports = { parsePostmanCollection, generateTestSpecFromSpec };
