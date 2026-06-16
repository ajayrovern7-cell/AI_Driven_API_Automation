import { test, expect, APIRequestContext } from '@playwright/test';
import * as dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const TRELLO_API_KEY = process.env.TRELLO_KEY || '';
const TRELLO_API_TOKEN = process.env.TRELLO_TOKEN || '';

/**
 * Helper function to create a Trello board.
 * This encapsulates the board creation logic, making tests cleaner.
 * @param request - The Playwright APIRequestContext object.
 * @param name - The name of the board to create.
 * @returns The ID of the newly created board.
 */
async function createBoard(request: APIRequestContext, name: string): Promise<string> {
    const response = await request.post('/boards/', {
        params: {
            name: name,
            key: TRELLO_API_KEY,
            token: TRELLO_API_TOKEN,
        },
    });
    expect(response.ok(), `Failed to create board. Status: ${response.status()}`).toBeTruthy();
    const responseBody = await response.json();
    console.log(`- Created board with ID: ${responseBody.id}`);
    return responseBody.id;
}

/**
 * Helper function to delete a Trello board.
 * This is used for cleanup to ensure tests are atomic.
 * @param request - The Playwright APIRequestContext object.
 * @param boardId - The ID of the board to delete.
 */
async function deleteBoard(request: APIRequestContext, boardId: string) {
    const response = await request.delete(`/boards/${boardId}`, {
        params: {
            key: TRELLO_API_KEY,
            token: TRELLO_API_TOKEN,
        },
    });
    expect(response.ok(), `Failed to delete board. Status: ${response.status()}`).toBeTruthy();
    console.log(`- Cleaned up board with ID: ${boardId}`);
}

test.describe('Trello Board - Isolated Data Lifecycle', () => {

    /**
     * This test demonstrates the best practice for an UPDATE operation.
     * 1. It creates its own test data (a new board) at the start.
     * 2. It performs the update action on that new data.
     * 3. It uses a `finally` block to guarantee cleanup (deletion) of the test data,
     *    ensuring the test is atomic and leaves no residue.
     */
    test('should create, update, and then delete a board', async ({ request }) => {
        const boardName = `Board for Update Test - ${Date.now()}`;
        const updatedDesc = `This is an updated description.`;
        let boardId: string | null = null;

        try {
            // ARRANGE: Create the required test data during execution
            boardId = await createBoard(request, boardName);
            expect(boardId).toBeDefined();

            // ACT: Perform the update operation
            const updateResponse = await request.put(`/boards/${boardId}`, {
                params: {
                    key: TRELLO_API_KEY,
                    token: TRELLO_API_TOKEN,
                    desc: updatedDesc,
                },
            });

            // ASSERT: Verify the update was successful
            expect(updateResponse.ok()).toBeTruthy();
            const updatedBoard = await updateResponse.json();
            expect(updatedBoard.desc).toBe(updatedDesc);

        } finally {
            // CLEANUP: Delete the created data to ensure test independence
            if (boardId) {
                await deleteBoard(request, boardId);
            }
        }
    });

    /**
     * This test demonstrates the best practice for a DELETE operation.
     * 1. It creates fresh test data (a new board) specifically for this test.
     * 2. It performs the delete action.
     * 3. It verifies that the resource was actually deleted by expecting a 404 on a subsequent GET.
     * This ensures the delete functionality works correctly and the test is self-contained.
     */
    test('should create and then delete a board', async ({ request }) => {
        // ARRANGE: Create the required test data during execution
        const boardName = `Board for Delete Test - ${Date.now()}`;
        const boardId = await createBoard(request, boardName);
        expect(boardId).toBeDefined();

        // ACT: Perform the delete operation
        await deleteBoard(request, boardId);

        // ASSERT: Verify the data is truly deleted
        const getResponse = await request.get(`/boards/${boardId}`, {
            params: {
                key: TRELLO_API_KEY,
                token: TRELLO_API_TOKEN,
            },
        });
        expect(getResponse.status()).toBe(404);
    });
});