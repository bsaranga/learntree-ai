import fs from 'fs';
import path from "path";
import test, { expect } from "@playwright/test";
import cmapInitializationStreamParser, { cmapInitPayloads } from "../../web/src/parsers/conceptMapInitParser";

const baseUrl = "http://localhost:8000"
const authFile = path.join(__dirname, '../playwright/.auth');
const authData = JSON.parse(fs.readFileSync(authFile, 'utf-8'));

const cookie_name = authData["cookies"][0]['name'];
const cookie_value = authData["cookies"][0]['value'];
const global_state = {
    "root_concept": "",
    "related_concepts": [] as string[],
    "metadata": {} as Record<string, any>
}

function mock_cmapInitReducer(payload: any, type: cmapInitPayloads) {
    if (type == 'root_concept') {
        global_state.root_concept = payload;
    }

    if (type == 'related_concepts') {
        global_state.related_concepts.push(payload);
    }

    if (type == 'metadata') {
        global_state.metadata = payload;
    }
}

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
        await cmapInitializationStreamParser(reader!, mock_cmapInitReducer);
        
        expect(global_state.root_concept).not.toBe("");
        expect(global_state.related_concepts.length).toBe(cmap_payload.initial_num_concepts);
        console.log(global_state);
    });
});