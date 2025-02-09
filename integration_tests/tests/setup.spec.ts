import path from 'path';
import {test, expect} from '@playwright/test';

const authFile = path.join(__dirname, '../playwright/.auth');
const x_api_key: string = process.env['LT_API_KEY'] as string;
const test_user_email: string = process.env['TEST_USER_EMAIL'] as string;

const baseUrl = "http://localhost:8000"

test.describe('preliminaries group', () => {
    test.beforeAll(async ({ request }) => {
        await request.post(`${baseUrl}/token`, {
            headers: {
                'X-API-Key': x_api_key
            },
            params: {
                email: test_user_email,
                json: false
            }
        });
    
        await request.storageState({ path: authFile });
    });
    
    test.use({ storageState: authFile });
    
    test('health check', async ({ request }) => {
        const response = await request.get(`${baseUrl}/health`);
        
        expect(response.status()).toBe(200);
        expect(await response.json()).toEqual({ status: "OK" });
    });
});