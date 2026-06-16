# 🚀 Quick Start - Trello Test Suite

## What You Have

✅ **256 automated test cases** for Trello REST API  
✅ **30 test files** organized by resource  
✅ **Generated from** official Postman collection  
✅ **Ready to run** with minimal setup  

## 1️⃣ Setup (2 minutes)

```bash
# Copy credentials template
cp tests/trello/.env.example ../.env

# Edit .env and add your credentials
# Get from: https://trello.com/app-key
export TRELLO_KEY=your_api_key
export TRELLO_TOKEN=your_api_token
```

## 2️⃣ Update Test IDs (10 minutes)

Each test needs real resource IDs. Find and replace:

**Boards Tests:**
```typescript
// OLD: await apiCall('GET', '1/boards/:id', ...)
// NEW: await apiCall('GET', '1/boards/abc123def456', ...)
```

**Get Your IDs:**
```bash
# Fetch user profile to get memberId
curl "https://api.trello.com/1/members/me?key=YOUR_KEY&token=YOUR_TOKEN"

# Get user's boards
curl "https://api.trello.com/1/members/me/boards?key=YOUR_KEY&token=YOUR_TOKEN"
```

## 3️⃣ Run Tests

```bash
# All tests
npm test -- tests/trello/

# Specific resource
npm test -- tests/trello/trello-boards-2026-06-12.spec.ts

# Single test
npm test -- tests/trello/ -g "Create a Board"

# With options
npm test -- tests/trello/ -- --headed --debug
```

## 📚 Documentation

| File | Purpose |
|------|---------|
| [README.md](README.md) | Complete guide with all examples |
| [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) | What was created |
| [trello-api-spec.json](trello-api-spec.json) | Full API specification |

## 📝 Test Files by Resource

```
Boards (36 tests)           → trello-boards-2026-06-12.spec.ts
Cards (42 tests)            → trello-cards-2026-06-12.spec.ts
Members (45 tests)          → trello-members-2026-06-12.spec.ts
Organizations (26 tests)    → trello-organizations-2026-06-12.spec.ts
Enterprises (21 tests)      → trello-enterprises-2026-06-12.spec.ts
Actions (16 tests)          → trello-actions-2026-06-12.spec.ts
Checklists (12 tests)       → trello-checklists-2026-06-12.spec.ts
Notifications (11 tests)    → trello-notifications-2026-06-12.spec.ts
Lists (11 tests)            → trello-lists-2026-06-12.spec.ts
+ 9 more categories...
```

## 🔧 Common API Calls

```typescript
// Get current user
const user = await apiCall('GET', '/members/me');
console.log(user.data.fullName);

// Create board
const board = await apiCall('POST', '/boards', undefined, { 
  name: 'My Board' 
});

// Get board lists
const lists = await apiCall('GET', `/boards/${boardId}/lists`);

// Create card
const card = await apiCall('POST', '/cards', undefined, {
  idList: listId,
  name: 'My Card'
});

// Add member to board
await apiCall('PUT', `/boards/${boardId}/members/${memberId}`, undefined, {
  type: 'normal'
});
```

## ⚡ API Test Helper

All tests use the `apiCall()` function:

```typescript
async function apiCall(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: string,           // e.g., '/boards/123'
  data?: any,             // Request body
  params?: Record<string, any>  // Query params
): Promise<{ 
  status: number, 
  data: any, 
  error?: string 
}>
```

## 🆘 Troubleshooting

| Problem | Solution |
|---------|----------|
| `401 Unauthorized` | Check TRELLO_KEY and TRELLO_TOKEN |
| `404 Not Found` | Replace `:id` with real resource IDs |
| `429 Rate Limited` | Add delays between requests |
| Tests won't run | Verify Node.js installed: `node -v` |

## 📊 File Locations

```
/Users/ajaynallabothula/playwright-ai-project/
├── tests/trello/              ← ALL TESTS HERE
│   ├── README.md              ← Full guide
│   ├── .env.example           ← Config template
│   ├── trello-*.spec.ts       ← 18 resource files (256 tests)
│   └── test-*.spec.ts         ← 12 legacy tests
│
├── parse-postman-collection.js  ← Parser script
└── .env                         ← Your credentials
```

## 🔄 Regenerate Tests

If you update the Postman collection:

```bash
# Update the source file
cp new_collection.json trello.postman.txt

# Regenerate tests
node parse-postman-collection.js

# Copy to tests folder
cp tests/generated/trello/*.spec.ts tests/trello/
```

## ✨ What's Included

✅ Full CRUD tests for all Trello resources  
✅ Authentication handling  
✅ Error handling & validation  
✅ Helper functions for common operations  
✅ Comprehensive documentation  
✅ Ready for CI/CD integration  

## 🚀 Next Steps

1. Add `.env` with your credentials
2. Update test IDs with real values
3. Run: `npm test -- tests/trello/`
4. Check [README.md](README.md) for advanced usage

---

**Need help?** See [README.md](README.md) for detailed documentation.
