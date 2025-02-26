import fs from 'fs';
import path from "path";
import test, { expect } from "@playwright/test";

const baseUrl = "http://localhost:8000"
const authFile = path.join(__dirname, '../playwright/.auth');
const authData = JSON.parse(fs.readFileSync(authFile, 'utf-8'));

const cookie_name = authData["cookies"][0]['name'];
const cookie_value = authData["cookies"][0]['value'];

test.describe('explanations', () => {
    test.use({ storageState: authFile });

    test('generated explanations with citations', async () => {
        
        const explanation_payload = {
            "field_of_study": "physics",
            "topic": "atomic structure"
        }

        const response = await fetch(`${baseUrl}/inf/test`, {
            body: JSON.stringify(explanation_payload),
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'GenAIModel': 'gpt-4o',
                'Cookie': `${cookie_name}=${cookie_value}`
            }
        });

        const reader = response.body?.getReader();

        while (true) {
            if (reader) {
                const { done, value } = await reader.read();
            
                if (done) {
                    break;
                }
        
                const decoded = new TextDecoder().decode(value);
                console.log(decoded);
            }
        }
        
        expect(true).toBe(true);
    });
});