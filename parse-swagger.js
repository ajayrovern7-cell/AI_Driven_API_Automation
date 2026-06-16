const fs = require('fs');

const swaggerData = JSON.parse(fs.readFileSync('petstore-swagger.json', 'utf8'));
const basePath = swaggerData.basePath || '';
const host = swaggerData.host || '';
const schemes = swaggerData.schemes || ['https'];
const protocol = schemes.includes('https') ? 'https' : schemes[0];
const baseUrl = host ? `${protocol}://${host}` : '';

const apis = [];

for (const [path, methods] of Object.entries(swaggerData.paths)) {
  for (const [method, details] of Object.entries(methods)) {
    const methodUpper = method.toUpperCase();
    const endpoint = `${basePath}${path}`.replace(/\/+/g, '/'); // Normalize slashes
    
    // Build query params
    const queryParams = {};
    const parameters = details.parameters || [];
    parameters.filter(p => p.in === 'query').forEach(p => {
      // Provide a default value based on type, or leave empty string
      queryParams[p.name] = p.type === 'integer' ? 1 : (p.type === 'boolean' ? true : "");
    });

    // Build default body if present
    let body = null;
    const bodyParam = parameters.find(p => p.in === 'body');
    if (bodyParam) {
        body = {}; // A simplified body placeholder
    }

    const apiObj = {
      name: `Test ${methodUpper} ${endpoint}`,
      type: "api",
      method: methodUpper,
      service: details.tags && details.tags.length > 0 ? details.tags[0] : "petstore",
      baseUrl: baseUrl,
      endpoint: endpoint,
      fullUrl: `${baseUrl}${endpoint}`,
      queryParams: queryParams,
      headers: {
        "accept": "application/json"
      },
      body: body,
      timestamp: new Date().toISOString(),
      description: details.summary || `Execute ${methodUpper} on ${endpoint}`
    };

    apis.push(apiObj);
  }
}

fs.writeFileSync('discovered-apis.petstore.json', JSON.stringify(apis, null, 2));
console.log(`Successfully parsed ${apis.length} API endpoints into discovered-apis.petstore.json`);
