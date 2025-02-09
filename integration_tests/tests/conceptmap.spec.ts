import test, { expect } from "@playwright/test";
import path from "path";
import fs from 'fs';

const authFile = path.join(__dirname, '../playwright/.auth');
const authData = JSON.parse(fs.readFileSync(authFile, 'utf-8'));
const cookie_name = authData["cookies"][0]['name'];
const cookie_value = authData["cookies"][0]['value'];
const baseUrl = "http://localhost:8000"

test.describe('concept maps', () => {
    test.use({ storageState: authFile });
    const cmap_payload = {
        "prompt": "I want to know how the world war 2 broke out and the parties involved in it...",
        "documents": [],
        "webPages": []
    }
    test('create concept map', async () => {

        const response = await fetch(`${baseUrl}/cmap`, {
            body: JSON.stringify(cmap_payload),
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'GenAIModel': 'gpt-4o',
                'Cookie': `${cookie_name}=${cookie_value}`
            }
        });

        const reader = response.body?.getReader();
        let received_data = '';
        let split_buffer;
        let prev_count = 1;

        while (true) {
            const { done, value } = await reader!.read();
            if (done) {
                break;
            }

            received_data += new TextDecoder().decode(value);
            split_buffer = received_data.split('⊕');

            if (split_buffer.length > prev_count) {
                console.log(split_buffer[split_buffer.length - 2]);
            }
            
            prev_count = split_buffer.length;
        }

        console.log('--last--')
        console.log(split_buffer[split_buffer.length - 1]);

        
    });
}); 