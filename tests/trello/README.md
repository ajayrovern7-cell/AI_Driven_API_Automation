# Trello API Test Suite

Comprehensive test coverage for Trello REST API generated from official Postman collection.

## Overview

This folder contains **256 automated test cases** covering all Trello API endpoints:

| Resource | Tests | Files |
|----------|-------|-------|
| Actions | 16 | `trello-actions-*.spec.ts` |
| Boards | 36 | `trello-boards-*.spec.ts` |
| Cards | 42 | `trello-cards-*.spec.ts` |
| Checklists | 12 | `trello-checklists-*.spec.ts` |
| Custom Fields | 8 | `trello-customfields-*.spec.ts` |
| Emoji | 1 | `trello-emoji-*.spec.ts` |
| Enterprises | 21 | `trello-enterprises-*.spec.ts` |
| Labels | 5 | `trello-labels-*.spec.ts` |
| Lists | 11 | `trello-lists-*.spec.ts` |
| Members | 45 | `trello-members-*.spec.ts` |
| Notifications | 11 | `trello-notifications-*.spec.ts` |
| Organizations | 26 | `trello-organizations-*.spec.ts` |
| Plugins | 5 | `trello-plugins-*.spec.ts` |
| Search | 2 | `trello-search-*.spec.ts` |
| Tokens | 8 | `trello-tokens-*.spec.ts` |
| Webhooks | 5 | `trello-webhooks-*.spec.ts` |
| Batch | 1 | `trello-batch-*.spec.ts` |
| Applications | 1 | `trello-applications-*.spec.ts` |

## Setup

### 1. Get Trello API Credentials

1. Go to https://trello.com/app-key
2. Copy your **API Key**
3. Generate a new **Token** (or copy existing one)

### 2. Configure Environment

```bash
# Copy template
cp .env.example ../.env

# Edit and add credentials
export TRELLO_KEY=your_api_key_here
export TRELLO_TOKEN=your_api_token_here
```

### 3. Update Test IDs

Each test file contains placeholders for resource IDs. Update them with real values:

**Boards Tests:**
```typescript
// Replace `:id` with actual board ID
const boardId = 'abc123def456ghi789';
await apiCall('GET', `/boards/${boardId}`);
```

**Common ID Placeholders:**
- `:id` - Resource ID
- `:boardId` - Board identifier
- `:cardId` - Card identifier
- `:listId` - List identifier
- `:memberId` - Member identifier
- `:labelId` - Label identifier

## Running Tests

### Run All Tests
```bash
npm test -- tests/trello/
```

### Run Specific Resource
```bash
npm test -- tests/trello/trello-boards-2026-06-12.spec.ts
npm test -- tests/trello/trello-cards-2026-06-12.spec.ts
npm test -- tests/trello/trello-lists-2026-06-12.spec.ts
```

### Run with Options
```bash
# Headed mode
npm test -- tests/trello/ -- --headed

# Debug mode
npm test -- tests/trello/ -- --debug

# Specific test
npm test -- tests/trello/ -- -g "Create a Board"

# With reporter
npm test -- tests/trello/ -- --reporter=html
```

## Test Structure

Each test file follows this pattern:

```typescript
test('GET Get a Board', async () => {
  // Description: Request a single board
  // Path: 1/boards/:id
  // Params: id (required)
  
  try {
    const response = await apiCall('GET', '1/boards/:id', undefined, {
      // Add required parameters here
    });
    
    expect(response.status).toBeLessThan(400);
    expect(response.error).toBeUndefined();
    console.log('[GET] Get a Board:', response.data);
    
  } catch (error) {
    console.error('[GET] Get a Board failed:', error);
    throw error;
  }
});
```

### API Call Helper

All tests use the `apiCall()` helper which handles:
- Query string building with API key & token
- Authentication
- Error handling
- Response parsing

```typescript
async function apiCall(
  method: string,      // 'GET', 'POST', 'PUT', 'DELETE'
  path: string,        // '/boards/:id'
  data?: any,          // Request body (POST/PUT)
  params?: Record<string, any>  // Query parameters
): Promise<ApiResponse>
```

## Common Workflows

### 1. Create Board → Create List → Create Card

```typescript
// 1. Create board
const boardResp = await apiCall('POST', '/boards', undefined, {
  name: 'My Board'
});
const boardId = boardResp.data.id;

// 2. Create list
const listResp = await apiCall('POST', '/lists', undefined, {
  idBoard: boardId,
  name: 'My List'
});
const listId = listResp.data.id;

// 3. Create card
const cardResp = await apiCall('POST', '/cards', undefined, {
  idList: listId,
  name: 'My Card'
});
```

### 2. Get Current User

```typescript
const resp = await apiCall('GET', '/members/me');
const userId = resp.data.id;
console.log('User:', resp.data.fullName);
```

### 3. Add Member to Board

```typescript
await apiCall('PUT', `/boards/${boardId}/members/${memberId}`, undefined, {
  type: 'normal' // or 'admin', 'observer'
});
```

## API Specification

Full endpoint definitions available in: **../../docs/trello-api-spec.json**

```json
{
  "baseUrl": "https://api.trello.com/1",
  "endpoints": {
    "boards": [
      {
        "name": "Create a Board",
        "method": "POST",
        "path": "/boards",
        "params": {
          "name": "Board name (required)",
          "defaultLists": "Add default lists"
        }
      }
      // ...more endpoints
    ]
  }
}
```

## Error Handling

Tests include error handling and reporting:

```typescript
{
  status: 200,           // HTTP status code
  data: { /* response */ },
  error: undefined      // Error message if failed
}
```

## Expected Status Codes

| Status | Meaning |
|--------|---------|
| 200 | Success |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized (invalid key/token) |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 429 | Rate Limited |
| 500 | Server Error |

## Debugging

### Enable Verbose Logging
```bash
# In test file
console.log('[DEBUG]', response);
```

### Check Request URLs
```typescript
// Helper logs full URL with auth
function buildUrl(path: string, params: Record<string, any> = {}): string {
  // ... builds complete URL
  console.log('Request URL:', url);
  return url;
}
```

### Validate Credentials
```bash
# Test API key
curl "https://api.trello.com/1/members/me?key=YOUR_KEY&token=YOUR_TOKEN"
```

## File Structure

```
tests/trello/
├── .env.example                    # Credentials template
├── trello-api-spec.json            # Full API definition
├── README.md                        # This file
│
├── trello-actions-*.spec.ts        # 16 action tests
├── trello-boards-*.spec.ts         # 36 board tests
├── trello-cards-*.spec.ts          # 42 card tests
├── trello-checklists-*.spec.ts     # 12 checklist tests
├── trello-customfields-*.spec.ts   # 8 custom field tests
├── trello-emoji-*.spec.ts          # 1 emoji test
├── trello-enterprises-*.spec.ts    # 21 enterprise tests
├── trello-labels-*.spec.ts         # 5 label tests
├── trello-lists-*.spec.ts          # 11 list tests
├── trello-members-*.spec.ts        # 45 member tests
├── trello-notifications-*.spec.ts  # 11 notification tests
├── trello-organizations-*.spec.ts  # 26 organization tests
├── trello-plugins-*.spec.ts        # 5 plugin tests
├── trello-search-*.spec.ts         # 2 search tests
├── trello-tokens-*.spec.ts         # 8 token tests
├── trello-webhooks-*.spec.ts       # 5 webhook tests
├── trello-batch-*.spec.ts          # 1 batch test
├── trello-applications-*.spec.ts   # 1 application test
│
├── test-*.spec.ts                  # Legacy parametrized tests
```

## Parameterization

For advanced parameterization, each test can be modified to use data tables:

```typescript
test.describe.each([
  { name: 'Board A', description: 'First board' },
  { name: 'Board B', description: 'Second board' }
])('Create Board: $name', ({ name, description }) => {
  test('should create successfully', async () => {
    const resp = await apiCall('POST', '/boards', undefined, { name, description });
    expect(resp.status).toBe(200);
  });
});
```

## Continuous Integration

### GitHub Actions Example
```yaml
- name: Run Trello API Tests
  run: npm test -- tests/trello/
  env:
    TRELLO_KEY: ${{ secrets.TRELLO_KEY }}
    TRELLO_TOKEN: ${{ secrets.TRELLO_TOKEN }}
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `401 Unauthorized` | Check API key and token in `.env` |
| `404 Not Found` | Verify resource IDs exist and aren't expired |
| `429 Too Many Requests` | Add delays between requests (rate limit) |
| `Path not found` | Replace `:id` placeholders with real values |
| `ECONNREFUSED` | Check API endpoint URL and network |

## Resources

- **Trello API Docs:** https://developer.atlassian.com/cloud/trello/rest/
- **API Key:** https://trello.com/app-key
- **Authentication:** https://developer.atlassian.com/cloud/trello/guides/rest-api/authentication/

## Contributing

To add new tests:

1. Update the Postman collection
2. Run: `node ../../parse-postman-collection.js`
3. Copy new test files to this folder
4. Update IDs and assertions

## License

Generated from official Trello Postman collection.
