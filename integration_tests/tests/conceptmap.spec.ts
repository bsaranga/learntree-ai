import fs from 'fs';
import path from "path";
import test, { expect } from "@playwright/test";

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

type cmapInitPayloads = 'root_concept' | 'related_concepts' | 'metadata';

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

async function cmapInitializationStreamParser(
    reader: ReadableStreamDefaultReader<Uint8Array<ArrayBufferLike>>,
    reducer: (payload: string, type: cmapInitPayloads) => void
) {
    let received_data = '';
    let split_buffer;
    let prev_count = 1;
    let metadata_set = false;
    let root_set = false;

    while (true) {
        const { done, value } = await reader.read();
        if (done) {
            break;
        }

        let decoded = JSON.parse(new TextDecoder().decode(value));
        
        if (!metadata_set) {
            reducer(decoded['metadata'], 'metadata');
            metadata_set = true;
        }

        received_data += decoded['content']
        split_buffer = received_data.split('⊕');

        if (split_buffer.length > prev_count) {
            if (!root_set) {
                reducer(split_buffer[split_buffer.length - 2], 'root_concept');
                root_set = true;
            } else {
                reducer(split_buffer[split_buffer.length - 2], 'related_concepts');
            }
        }
        
        prev_count = split_buffer.length;
    }

    // final entry
    reducer(split_buffer[split_buffer.length - 1], 'related_concepts');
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