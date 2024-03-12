import { Dispatch, SetStateAction } from "react";
import { conceptMapPairParser, stringParser } from "../parsers/stringParsers";
import { ConceptMap } from "../types/LLMResponses";
import { transformer } from "../parsers/transformers";
import useKnowledgeStore from "../stores/knowledgeStore";
import useStore from "../stores/store";

// Get's node to node relationship
async function getLinkRelationship(
    field: string,
    source: string,
    target: string
): Promise<string> {
    
    const store = useStore.getState();
    store.setGraphBusyState(true);
    store.setStreaming(true);

    const headers = new Headers();
    headers.set("Content-Type", "text/event-stream");

    const path: string = "/gpt/relationship/stream";

    const bodyStr: string = JSON.stringify({
        input: {
            source: source,
            field: field,
            target: target,
        },
    });

    const response = await fetch(path, {
        method: "POST",
        headers: headers,
        body: bodyStr,
    });

    const reader = response
        .body!.pipeThrough(new TextDecoderStream())
        .getReader();

    let description = "";
    for await (const result of stringParser(reader)) {
        description += result;
        store.setLinkCardDescription(description);
    }

    reader.releaseLock();
    store.setGraphBusyState(false);
    store.setStreaming(false);

    return new Promise((resolve) => {
        resolve(description);        
    });
}

// Get's the peek definition of a node
async function getNodeDefinition(
    field: string,
    subtopic: string,
    parentTopic: string,
    relatedTopics: string | null,
    abortSignal: AbortSignal
): Promise<string> {
    const store = useStore.getState();
    store.setGraphBusyState(true);
    store.setStreaming(true);

    const headers = new Headers();
    headers.set("Content-Type", "text/event-stream");

    const path: string = relatedTopics == null ? "/gpt/definition/stream" : "/gpt/aligned-definition/stream";

    const bodyStr: string = relatedTopics == null ? 
    JSON.stringify({
        input: {
            parentTopic: parentTopic,
            field: field,
            subtopic: subtopic,
        },
    }) :
    JSON.stringify({
        input: {
            relatedTopics: relatedTopics,
            field: field,
            subtopic: subtopic,
        },
    })

    const response = await fetch(path, {
        method: "POST",
        headers: headers,
        body: bodyStr,
        signal: abortSignal,
    });

    const reader = response
        .body!.pipeThrough(new TextDecoderStream())
        .getReader();

    let description = "";
    for await (const result of stringParser(reader)) {
        description += result;
        store.setNodeCardDescription(description);
    }

    reader.releaseLock();
    store.setGraphBusyState(false);
    store.setStreaming(false);

    return new Promise((resolve) => {
        resolve(description);
    });
}

// Get's a list of concept maps
async function getConceptMaps(
    prompt: string, stateSetter: Dispatch<SetStateAction<ConceptMap[]>>
): Promise<boolean> {
    const headers = new Headers();
    headers.set("Content-Type", "text/event-stream");

    const path: string = "/gpt/from-prompt/stream";

    const bodyStr: string = JSON.stringify({
        input: {
            prompt: prompt
        },
    })

    const response = await fetch(path, {
        method: "POST",
        headers: headers,
        body: bodyStr,
    });

    const reader = response
        .body!.pipeThrough(new TextDecoderStream())
        .getReader();

    for await (const result of conceptMapPairParser(reader)) {
        console.log(result);
        stateSetter(state => [...state, result]);
    }

    reader.releaseLock();
    console.log("Lock released...");
    return new Promise((resolve) => {
        resolve(true);
    });
}

// Generates a short definition of a topic for the chat interface
async function getShortDef(
    prompt: string, stateSetter: Dispatch<SetStateAction<string>>
): Promise<boolean> {
    const headers = new Headers();
    headers.set("Content-Type", "text/event-stream");

    const path: string = "/gpt/short-def/stream";

    const bodyStr: string = JSON.stringify({
        input: {
            prompt: prompt
        },
    })

    const response = await fetch(path, {
        method: "POST",
        headers: headers,
        body: bodyStr,
    });

    const reader = response
        .body!.pipeThrough(new TextDecoderStream())
        .getReader();

    for await (const result of stringParser(reader)) {
        stateSetter(state => state + result);
    }

    reader.releaseLock();
    console.log("Lock released...");
    return new Promise((resolve) => {
        resolve(true);
    });
}

// Generates the explanation of a selected topic
async function getExplanation(
	field: string,
	topic: string,
	parentTopic: string,
	abortSignal: AbortSignal
): Promise<boolean> {
    const store = useStore.getState();
    const knowledgeStore = useKnowledgeStore.getState();

    store.setStreaming(true);
    store.setGraphBusyState(true);
	try {
		const headers = new Headers();
		headers.set("Content-Type", "text/event-stream");

		const path: string = "/gpt/rag/stream";

		const bodyStr: string = JSON.stringify({
			input: {
				parentTopic: parentTopic,
				field: field,
				topic: topic,
			},
		});

		const response = await fetch(path, {
			method: "POST",
			headers: headers,
			body: bodyStr,
			signal: abortSignal,
		});

		const reader = response
			.body!.pipeThrough(new TextDecoderStream())
			.getReader();

        let currentType = 'plaintext';
		
        for await (const result of transformer(stringParser(reader))) {
            if (currentType !== result.type) {
                if (result.type === 'newline') {
                    knowledgeStore.setNewExplanationSection('br');
                    currentType = 'newline';
                }

                if (result.type === 'plaintext') {
                    knowledgeStore.setNewExplanationSection('div');
                    currentType = 'plaintext';
                }

                if (result.type === 'math') {
                    knowledgeStore.setNewExplanationSection('math');
                    currentType = 'math';
                }
            }

            knowledgeStore.setExplanationSection(result);
		}

		reader.releaseLock();
        store.setStreaming(false);
        store.setGraphBusyState(false);
	} catch (error: any) {
		console.error("Error in executing asynchronous operation: ", error);
	}

	return new Promise((resolve) => {
		resolve(true);
	});
}


export { getLinkRelationship, getNodeDefinition, getShortDef, getConceptMaps, getExplanation }