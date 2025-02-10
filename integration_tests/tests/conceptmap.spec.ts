import fs from 'fs';
import path from "path";
import test, { expect } from "@playwright/test";

const baseUrl = "http://localhost:8000"
const authFile = path.join(__dirname, '../playwright/.auth');
const authData = JSON.parse(fs.readFileSync(authFile, 'utf-8'));

const cookie_name = authData["cookies"][0]['name'];
const cookie_value = authData["cookies"][0]['value'];

test.describe('concept maps', () => {
    test.use({ storageState: authFile });

    test('create concept map 1st layer', async () => {
        
        const cmap_payload = {
            "prompt": "I want to know how the world war 2 broke out and the parties involved in it",
            "initial_num_concepts": 7,
            "documents": [],
            "webPages": []
        }

        const response = await fetch(`${baseUrl}/cmap/init`, {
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

        const cmap_first_layer = {
            root_concept: "",
            related_concepts: [] as string[],
            metadata: {} as Record<string, any>
        }

        while (true) {
            const { done, value } = await reader!.read();
            if (done) {
                break;
            }

            let decoded = JSON.parse(new TextDecoder().decode(value));
            
            if (Object.keys(cmap_first_layer.metadata).length === 0) {
                cmap_first_layer.metadata = decoded['metadata'];
            }

            received_data += decoded['content']
            split_buffer = received_data.split('⊕');

            if (split_buffer.length > prev_count) {
                if (cmap_first_layer.root_concept === "") {
                    cmap_first_layer.root_concept = split_buffer[split_buffer.length - 2]
                } else {
                    cmap_first_layer.related_concepts.push(split_buffer[split_buffer.length - 2])
                }
            }
            
            prev_count = split_buffer.length;
        }

        cmap_first_layer.related_concepts.push(split_buffer[split_buffer.length - 1]);
        
        expect(cmap_first_layer.root_concept).not.toBe("");
        expect(cmap_first_layer.related_concepts.length).toBe(cmap_payload.initial_num_concepts);
        console.log(cmap_first_layer);
    });
});