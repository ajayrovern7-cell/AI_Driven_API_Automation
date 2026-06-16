const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const OUTPUT_FILE = path.join(dataDir, 'discovered-apis.json');
let discoveredApis = [];
let apiStats = {
  totalRequests: 0,
  successfulRequests: 0,
  failedRequests: 0,
  byService: {},
  byMethod: {}
};

/**
 * Enhanced Network Spy for API Discovery and Recording
 * 
 * This tool records API requests with:
 * - Full endpoint paths
 * - Request/response details
 * - Headers (sanitized)
 * - Query parameters
 * - Request body
 * - Response status and time
 * - Service categorization
 */

(async () => {
    console.log('🕵️  Starting the Enhanced Network Spy...');
    console.log('📊 Recording API calls with full details for test generation\n');

    // Launch a visible browser so you can interact with the site
    const browser = await chromium.launch({ headless: false });
    
    // Check if we have an old auth session to speed things up
    let contextOptions = {};
    if (fs.existsSync('auth.json')) {
        contextOptions.storageState = 'auth.json';
        console.log('✅ Loaded existing login session from auth.json\n');
    }

    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();

    /**
     * RESPONSE INTERCEPTOR: Capture response details
     */
    page.on('response', response => {
        const url = response.url();
        const method = response.request().method();

        // Only track API responses
        if (!url.includes('/api/') || url.includes('microsoft') || method === 'OPTIONS') {
            return;
        }

        try {
            const status = response.status();
            const statusOk = response.ok();
            apiStats.totalRequests++;

            if (statusOk) {
                apiStats.successfulRequests++;
            } else {
                apiStats.failedRequests++;
                console.log(`⚠️  API Error: ${method} ${new URL(url).pathname} - Status: ${status}`);
            }

        } catch (err) {
            // Ignore parsing errors
        }
    });

    /**
     * REQUEST INTERCEPTOR: Capture full request details
     */
    page.on('request', request => {
        const url = request.url();
        const method = request.method();
        const startTime = Date.now();

        // 1. FILTER: Only catch API requests, ignore Microsoft auth and static files
        if (!url.includes('/api/') || url.includes('microsoft') || method === 'OPTIONS') {
            return;
        }

        try {
            const parsedUrl = new URL(url);
            const serviceName = extractServiceName(parsedUrl.hostname, parsedUrl.pathname);

            // Update statistics
            if (!apiStats.byService[serviceName]) {
                apiStats.byService[serviceName] = 0;
            }
            apiStats.byService[serviceName]++;

            if (!apiStats.byMethod[method]) {
                apiStats.byMethod[method] = 0;
            }
            apiStats.byMethod[method]++;

            // 2. HEADERS: Grab them but strip out security tokens
            const headers = request.headers();
            const cleanHeaders = extractCleanHeaders(headers);

            // 3. QUERY PARAMS
            const queryParams = {};
            parsedUrl.searchParams.forEach((value, key) => {
                queryParams[key] = value;
            });

            // 4. PAYLOAD / BODY
            let body = null;
            const postData = request.postData();
            if (postData) {
                try {
                    body = JSON.parse(postData);
                } catch (e) {
                    body = postData; // Fallback if it is raw text
                }
            }

            // 5. COMPREHENSIVE API RECORD
            const apiData = {
                name: `Test ${method} ${parsedUrl.pathname}`,
                type: "api",
                method: method,
                service: serviceName,
                baseUrl: parsedUrl.origin,
                endpoint: parsedUrl.pathname,
                fullUrl: url,
                queryParams: queryParams,
                headers: cleanHeaders,
                body: body,
                timestamp: new Date().toISOString(),
                description: generateDescription(method, parsedUrl.pathname, serviceName)
            };

            // Prevent duplicates - check by method + endpoint + service
            const isDuplicate = discoveredApis.some(api => 
                api.method === apiData.method && 
                api.endpoint === apiData.endpoint &&
                api.service === apiData.service
            );

            if (!isDuplicate) {
                discoveredApis.push(apiData);
                
                // Clear formatting for readability
                console.log(`\n✅ Captured API [${serviceName.toUpperCase()}]`);
                console.log(`   Method: ${method}`);
                console.log(`   Path: ${parsedUrl.pathname}`);
                if (Object.keys(queryParams).length > 0) {
                    console.log(`   Query: ${JSON.stringify(queryParams)}`);
                }
                if (body) {
                    console.log(`   Body: ${JSON.stringify(body).substring(0, 100)}${JSON.stringify(body).length > 100 ? '...' : ''}`);
                }
                
                // Save to file
                fs.writeFileSync(OUTPUT_FILE, JSON.stringify(discoveredApis, null, 2));
                
                // Also save stats
                const statsFile = path.join(dataDir, 'api-discovery-stats.json');
                fs.writeFileSync(statsFile, JSON.stringify({
                    discoveredCount: discoveredApis.length,
                    ...apiStats,
                    discoveredApis: discoveredApis.map(api => ({
                        method: api.method,
                        service: api.service,
                        endpoint: api.endpoint
                    }))
                }, null, 2));
            } else {
                console.log(`⏭️  Skipped duplicate: ${method} ${parsedUrl.pathname}`);
            }

        } catch (err) {
            // Ignore parsing errors for malformed URLs
        }
    });

    // Go to the starting URL
    await page.goto('https://rms.senecaglobal.in');
    console.log('\n🌐 Browser ready. Please log in (if needed) and click around the app to record APIs!');
    console.log('💡 Tip: Interact with different features to capture all API endpoints');
    console.log('🛑 Close the browser manually when you are done.\n');

    // Keep script running until you close the browser
    browser.on('disconnected', () => {
        console.log(`\n${'='.repeat(60)}`);
        console.log(`✅ Spy finished. Discovered ${discoveredApis.length} unique APIs`);
        console.log(`${'='.repeat(60)}`);
        console.log(`\n📊 API Discovery Statistics:`);
        console.log(`   Total Requests: ${apiStats.totalRequests}`);
        console.log(`   Successful: ${apiStats.successfulRequests}`);
        console.log(`   Failed: ${apiStats.failedRequests}`);
        console.log(`\n🔧 APIs by Service:`);
        Object.entries(apiStats.byService).forEach(([service, count]) => {
            console.log(`   ${service}: ${count}`);
        });
        console.log(`\n📋 APIs by Method:`);
        Object.entries(apiStats.byMethod).forEach(([method, count]) => {
            console.log(`   ${method}: ${count}`);
        });
        console.log(`\n💾 Saved to:`);
        console.log(`   - ${OUTPUT_FILE}`);
        console.log(`   - api-discovery-stats.json\n`);
        process.exit(0);
    });

})();

/**
 * Helper Functions
 */

/**
 * Extract service name from hostname and pathname
 * Identifies: admin, employee, project, or generic service
 */
function extractServiceName(hostname, pathname) {
    if (hostname.includes('admin')) return 'admin';
    if (hostname.includes('employee')) return 'employee';
    if (hostname.includes('project')) return 'project';
    
    // Fallback: detect from pathname
    if (pathname.includes('/admin/')) return 'admin';
    if (pathname.includes('/employee/')) return 'employee';
    if (pathname.includes('/project/')) return 'project';
    
    return 'generic';
}

/**
 * Extract and clean headers - remove sensitive info
 */
function extractCleanHeaders(headers) {
    const cleanHeaders = {};
    const blockedHeaders = [
        'authorization', 'authtoken', 'cookie', 'user-agent', 
        'sec-ch-', 'referer', 'origin', 'sec-', 'proxy-',
        'connection', 'host', 'cache-control', 'pragma',
        'accept-encoding', 'upgrade-insecure-requests'
    ];

    for (const [key, value] of Object.entries(headers)) {
        const lowerKey = key.toLowerCase();
        const isBlocked = blockedHeaders.some(blocked => lowerKey.startsWith(blocked));
        
        if (!isBlocked) {
            cleanHeaders[lowerKey] = value;
        }
    }

    return cleanHeaders;
}

/**
 * Generate human-readable description for API
 */
function generateDescription(method, pathname, service) {
    // Extract action from pathname
    const pathParts = pathname.split('/').filter(p => p);
    const resource = pathParts[pathParts.length - 1] || 'Resource';
    
    const actionMap = {
        'GET': 'Retrieve',
        'POST': 'Create/Submit',
        'PUT': 'Update',
        'PATCH': 'Modify',
        'DELETE': 'Remove'
    };

    const action = actionMap[method] || method;
    return `${action} ${resource} from ${service} service`;
}