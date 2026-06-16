import { test as setup } from '@playwright/test';
import * as fs from 'fs';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * Global Setup: API Authentication
 * 
 * This setup authenticates directly via API calls (not UI automation).
 * It follows Playwright best practices for API testing:
 * - No browser-based login required
 * - Direct credential submission to API endpoints
 * - Proper error handling and token management
 * - Reliable for CI/CD pipelines
 * - Complies with API testing standards
 */
setup('Authenticate via API', async ({ request }) => {
    const baseUrl = process.env.BASE_API_URL || 'https://hrms-admin.senecaglobal.in';
    const existingToken = process.env.AUTH_TOKEN;

    console.log('🔐 Starting API Authentication...');

    try {
        let token: string;

        // If AUTH_TOKEN already exists in .env, use it directly
        if (existingToken && existingToken.trim().length > 0) {
            console.log('✅ Using existing AUTH_TOKEN from .env');
            token = existingToken.trim();
        } else {
            // Fallback: Try to authenticate via API
            const username = process.env.API_USERNAME || process.env.USER_EMAIL;
            const password = process.env.API_PASSWORD || process.env.USER_PASSWORD;

            if (!username || !password) {
                throw new Error('❌ FAILED: Missing credentials. Set AUTH_TOKEN or API_USERNAME/API_PASSWORD in .env');
            }

            console.log('📡 AUTH_TOKEN not found. Attempting API authentication...');
            
            // Try common authentication endpoints
            const authEndpoints = [
                '/admin/api/v1/auth/login',
                '/auth/login',
                '/api/auth/login',
                '/login',
            ];

            let response;
            let lastError;

            for (const endpoint of authEndpoints) {
                try {
                    const url = baseUrl + endpoint;
                    console.log(`📍 Trying endpoint: ${url}`);
                    
                    response = await request.post(url, {
                        data: {
                            username: username,
                            password: password,
                        },
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                        },
                    });

                    if (response.ok()) {
                        console.log(`✅ Successfully authenticated via ${endpoint}`);
                        break;
                    } else {
                        lastError = `Status ${response.status()}`;
                    }
                } catch (err) {
                    lastError = err instanceof Error ? err.message : String(err);
                }
            }

            if (!response || !response.ok()) {
                throw new Error(
                    `❌ All authentication endpoints failed. Last error: ${lastError}`
                );
            }

            // Extract token from response
            const responseBody = await response.json();
            token = responseBody.token || 
                    responseBody.accessToken || 
                    responseBody.access_token ||
                    responseBody.data?.token ||
                    responseBody.data?.accessToken;

            if (!token) {
                throw new Error('❌ No token found in authentication response.');
            }
        }

        // Validate token format
        if (typeof token !== 'string' || token.trim().length === 0) {
            throw new Error('❌ Invalid token format received.');
        }

        // Clean token (remove quotes if present)
        const cleanToken = token.replace(/^"|"$/g, '').trim();

        // Save token to file for use in playwright.config.ts
        fs.writeFileSync('.token', cleanToken);
        console.log('✅ SUCCESS! API token saved to .token');
        console.log(`✅ Token length: ${cleanToken.length} characters`);
        
    } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.error(`🚨 Authentication Error: ${errorMsg}`);
        throw error;
    }
});