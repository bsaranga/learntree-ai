import fs, { read } from 'fs';
import path from "path";
import test, { expect } from "@playwright/test";

const baseUrl = "http://localhost:8000"
const authFile = path.join(__dirname, '../playwright/.auth');
const authData = JSON.parse(fs.readFileSync(authFile, 'utf-8'));

const cookie_name = authData["cookies"][0]['name'];
const cookie_value = authData["cookies"][0]['value'];

type explanationType = 'explanation' | 'citation_map';

async function explanationParser(
    reader: ReadableStreamDefaultReader<Uint8Array<ArrayBufferLike>>,
    reducer: (payload: string, type: explanationType) => void
){
    while (true) {
        if (reader) {
            const { done, value } = await reader.read();
        
            if (done) {
                break;
            }
    
            const decoded = new TextDecoder().decode(value);
            try {
                const parsed = JSON.parse(decoded);
                
                if (parsed.hasOwnProperty('citation_map')) {
                    reducer(parsed, 'citation_map');
                }
    
                if (parsed.hasOwnProperty('explanation')) {
                    reducer(parsed, 'explanation');
                }
                
            } catch (error) {
                console.log('\x1b[31m%s\x1b[0m', 'ERROR');
                console.log(decoded);
            }
        }
    }
}

test.describe('explanations', () => {
    test.use({ storageState: authFile });

    test('generated explanations with citations', async () => {
        
        const explanation_payload = {
            "field_of_study": "physics",
            "topic": "atomic structure"
        };

        const response = await fetch(`${baseUrl}/inf/test`, {
            body: JSON.stringify(explanation_payload),
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'GenAIModel': 'gpt-4o',
                'Cookie': `${cookie_name}=${cookie_value}`
            },
        });

        const reader = response.body?.getReader();

        if (reader) {
            await explanationParser(reader, (payload) => { console.log(payload) });
        }
    });
});