const fs = require('fs');
const path = require('path');

/**
 * Swagger/OpenAPI Ingestion Script
 *
 * This script reads a Swagger/OpenAPI specification file (or a Postman-like collection),
 * parses its endpoints, and transforms them into the `discovered-apis.json` format
 * that our test generator (`generate-tests-fast.js`) can understand.
 *
 * This automates the API discovery process, replacing the manual `spy.js` workflow.
 */
function ingestSwagger(inputFile) {
    console.log('🚀 Starting API Ingestion from Swagger/OpenAPI spec...');

    if (!inputFile) {
        console.error('❌ Error: Please provide the path to the Swagger/OpenAPI JSON file.');
        console.log('Usage: node scripts/ingest-swagger.js <path-to-swagger.json>');
        process.exit(1);
    }

    const inputPath = path.resolve(inputFile);
    if (!fs.existsSync(inputPath)) {
        console.error(`❌ Error: Input file not found at ${inputPath}`);
        process.exit(1);
    }

    const spec = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
    const discoveredApis = [];
    let endpointCount = 0;

    const baseUrl = spec.baseUrl || spec.servers?.[0]?.url || 'https://api.example.com';

    if (spec.endpoints && typeof spec.endpoints === 'object') {
        for (const resourceGroup of Object.values(spec.endpoints)) {
            if (Array.isArray(resourceGroup)) {
                for (const endpoint of resourceGroup) {
                    const apiData = {
                        name: endpoint.name || `Test ${endpoint.method} ${endpoint.path}`,
                        type: "api",
                        method: endpoint.method.toUpperCase(),
                        service: extractServiceFromPath(endpoint.path),
                        baseUrl: baseUrl.replace(/\/$/, ''),
                        endpoint: `/${endpoint.path}`,
                        queryParams: endpoint.params || {},
                        headers: { "accept": "application/json, text/plain, */*", "content-type": "application/json" },
                        body: generateDummyBody(endpoint.body),
                        description: endpoint.description || `Generated from spec for ${endpoint.name}`
                    };
                    discoveredApis.push(apiData);
                    endpointCount++;
                }
            }
        }
    } else {
        console.error('❌ Error: The provided spec file does not have the expected `endpoints` structure.');
        process.exit(1);
    }

    const dataDir = path.join(__dirname, '../data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

    const outputFileName = `discovered-apis.${path.basename(inputFile, '.json')}.json`;
    const outputPath = path.join(dataDir, outputFileName);
    fs.writeFileSync(outputPath, JSON.stringify(discoveredApis, null, 2));

    console.log(`\n✅ Ingestion Complete!`);
    console.log(`   - Parsed ${endpointCount} endpoints from ${path.basename(inputFile)}.`);
    console.log(`   - Saved to: ${outputPath}`);
    console.log(`\n🚀 Next Step: Generate tests from this new file:`);
    console.log(`   npm run generate -- ${outputPath}`);
}

function generateDummyBody(bodySchema) {
    if (!bodySchema || bodySchema.mode !== 'raw') return null;
    return { "example_field": "example_value" };
}

function extractServiceFromPath(apiPath) {
    if (!apiPath) return 'general';
    const parts = apiPath.split('/');
    return parts.length > 1 ? (parts[0].match(/^v?\d+$/) ? parts[1] : parts[0]) : 'general';
}

const inputFile = process.argv[2];
ingestSwagger(inputFile);