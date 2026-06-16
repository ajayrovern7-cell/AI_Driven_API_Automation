import { test, expect } from '@playwright/test';
import { testConfig } from '../../test-config';

test.describe('Petstore API - Consolidated Suite', () => {
  const apiKey = testConfig?.users?.validUser || 'special-key';
  const baseUrl = testConfig.petstore?.baseUrl || 'https://petstore.swagger.io';

  test.use({ baseURL: baseUrl });

  // ==========================================
  // PET OPERATIONS
  // ==========================================
  test.describe('Pet Operations', () => {
    let createdPetId: number;

    test.beforeAll(async ({ request }) => {
      // Setup: Create a temporary pet to ensure tests have data to act upon
      const response = await request.post('/v2/pet', {
        data: {
          id: Math.floor(Math.random() * 100000) + 1,
          name: "automation-test-doggie",
          status: "available"
        }
      });
      const pet = await response.json();
      createdPetId = pet.id;
    });

    test.afterAll(async ({ request }) => {
      // Teardown: Clean up the pet
      if (createdPetId) {
        await request.delete(`/v2/pet/${createdPetId}`, { headers: { api_key: apiKey } });
      }
    });

    test('TC01: [NEGATIVE] POST /v2/pet - Missing Body @Create', async ({ request }) => {
      // Completely omit the data payload to strictly trigger a "Missing Body" scenario
      const response = await request.post('/v2/pet');
      // Petstore typically returns 405 or 415. Asserting >= 400 makes the negative test robust.
      expect(response.status()).toBeGreaterThanOrEqual(400);
    });

    test('TC02: [POSITIVE] POST /v2/pet/{petId}/uploadImage @Create', async ({ playwright }) => {
      // Create an isolated request context to bypass the global 'Content-Type: application/json' header.
      // This guarantees Playwright can auto-generate the correct multipart boundary.
      const isolatedRequest = await playwright.request.newContext({
        baseURL: baseUrl,
        extraHTTPHeaders: {
          'Accept': 'application/json',
          'api_key': apiKey
        }
      });

      // Use a valid 1x1 PNG image buffer instead of dummy text, to pass server-side magic byte validation
      const validPngBuffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');

      const response = await isolatedRequest.post(`/v2/pet/${createdPetId}/uploadImage`, {
        multipart: {
          additionalMetadata: 'Playwright test image upload',
          file: {
            name: 'test-image.png',
            mimeType: 'image/png',
            buffer: validPngBuffer
          }
        }
      });
      expect(response.status()).toBe(200);
      expect(response.ok()).toBeTruthy();
      
      await isolatedRequest.dispose();
    });

    test('TC03: [POSITIVE] PUT /v2/pet @Update', async ({ request }) => {
      const response = await request.put('/v2/pet', {
        // The Petstore API expects application/json for PUT /v2/pet
        data: { id: createdPetId, name: "automation-test-doggie-updated", status: "sold" }
      });
      expect(response.status()).toBe(200);
    });

    test('TC04: [NEGATIVE] GET /v2/pet/{petId} - Invalid ID @Read', async ({ request }) => {
      const response = await request.get(`/v2/pet/9999999999999999`);
      expect(response.status()).toBe(404);
    });

    test('TC05: [POSITIVE] GET /v2/pet/findByStatus @Read', async ({ request }) => {
      const response = await request.get('/v2/pet/findByStatus', { params: { status: 'available' } });
      expect(response.status()).toBe(200);
      expect(Array.isArray(await response.json())).toBeTruthy();
    });

    test('TC06: [POSITIVE] GET /v2/pet/findByTags @Read', async ({ request }) => {
      const response = await request.get('/v2/pet/findByTags', { params: { tags: 'tag1' } });
      expect(response.status()).toBe(200);
    });

    test('TC07: [POSITIVE] POST /v2/pet/{petId} - Form Data Update @Update', async ({ request }) => {
      const response = await request.post(`/v2/pet/${createdPetId}`, {
        headers: {
          // Override the global application/json header specifically for URL-encoded form data
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        form: { name: 'form-updated-name', status: 'pending' }
      });
      expect(response.status()).toBe(200);
    });

    test('TC08: [POSITIVE] DELETE /v2/pet/{petId} @Delete', async ({ request }) => {
      // Create an isolated pet just for deletion to keep state clean for afterAll hook
      const setupResp = await request.post('/v2/pet', {
        data: { id: Math.floor(Math.random() * 100000) + 1, name: "delete-me-pet", status: "available" }
      });
      const petToDelete = await setupResp.json();

      const response = await request.delete(`/v2/pet/${petToDelete.id}`, { headers: { api_key: apiKey } });
      expect(response.status()).toBe(200);
    });
  });

  // ==========================================
  // STORE OPERATIONS
  // ==========================================
  test.describe('Store Operations', () => {
    let createdOrderId: number;

    test('TC09: [POSITIVE] GET /v2/store/inventory @Read', async ({ request }) => {
      const response = await request.get('/v2/store/inventory');
      expect(response.status()).toBe(200);
      expect(typeof await response.json()).toBe('object');
    });

    test('TC10: [POSITIVE] POST /v2/store/order @Create', async ({ request }) => {
      const response = await request.post('/v2/store/order', {
        data: {
          id: Math.floor(Math.random() * 10000) + 1,
          petId: 10,
          quantity: 1,
          shipDate: new Date().toISOString(),
          status: "placed",
          complete: false
        }
      });
      expect(response.status()).toBe(200);
      const body = await response.json();
      createdOrderId = body.id;
    });

    test('TC11: [POSITIVE] GET /v2/store/order/{orderId} @Read', async ({ request }) => {
      expect(createdOrderId).toBeDefined(); // Ensure order was actually created
      const response = await request.get(`/v2/store/order/${createdOrderId}`);
      expect(response.status()).toBe(200);
    });

    test('TC12: [POSITIVE] DELETE /v2/store/order/{orderId} @Delete', async ({ request }) => {
      expect(createdOrderId).toBeDefined(); // Ensure order was actually created
      const response = await request.delete(`/v2/store/order/${createdOrderId}`);
      expect(response.status()).toBe(200);
    });
  });

  // ==========================================
  // USER OPERATIONS
  // ==========================================
  test.describe('User Operations', () => {
    const testUsername = `testuser_${Date.now()}`;

    test('TC13: [POSITIVE] POST /v2/user @Create', async ({ request }) => {
      const response = await request.post('/v2/user', {
        data: {
          id: 0,
          username: testUsername,
          firstName: "John",
          lastName: "Doe",
          email: "john.doe@example.com",
          password: "password123",
          phone: "123-456-7890",
          userStatus: 0
        }
      });
      expect(response.status()).toBe(200);
    });

    test('TC14: [POSITIVE] POST /v2/user/createWithArray @Create', async ({ request }) => {
      const response = await request.post('/v2/user/createWithArray', {
        data: [{ id: 100, username: "testuser_array1", firstName: "Array", userStatus: 1 }]
      });
      expect(response.status()).toBe(200);
    });

    test('TC15: [POSITIVE] POST /v2/user/createWithList @Create', async ({ request }) => {
      const response = await request.post('/v2/user/createWithList', {
        data: [{ id: 101, username: "testuser_list1", firstName: "List", userStatus: 1 }]
      });
      expect(response.status()).toBe(200);
    });

    test('TC16: [POSITIVE] GET /v2/user/{username} @Read', async ({ request }) => {
      const response = await request.get(`/v2/user/${testUsername}`);
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.username).toBe(testUsername);
    });

    test('TC17: [POSITIVE] PUT /v2/user/{username} @Update', async ({ request }) => {
      const response = await request.put(`/v2/user/${testUsername}`, {
        data: {
          id: 10,
          username: testUsername,
          firstName: "Updated",
          lastName: "Doe",
          email: "updated.doe@example.com",
          password: "newpassword123",
          phone: "123-456-7890",
          userStatus: 1
        }
      });
      expect(response.status()).toBe(200);
    });

    test('TC18: [POSITIVE] DELETE /v2/user/{username} @Delete', async ({ request }) => {
      const response = await request.delete(`/v2/user/${testUsername}`);
      expect(response.status()).toBe(200);
    });
  });
});