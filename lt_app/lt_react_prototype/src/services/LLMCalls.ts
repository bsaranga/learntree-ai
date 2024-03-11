import { Dispatch, SetStateAction } from "react";
import { conceptMapPairParser, stringParser } from "../parsers/stringParsers";
import { ConceptMap } from "../types/LLMResponses";
import { transformer } from "../parsers/transformers";
import useKnowledgeStore from "../stores/knowledgeStore";
//import useStore from "../stores/store";

async function getLinkRelationship(
    field: string,
    source: string,
    target: string,
    linkCardDescriptionSetter: (description: string) => void,
    setGraphBusyState: (busy: boolean) => void
): Promise<string> {
    setGraphBusyState(true);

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
        linkCardDescriptionSetter(description);
    }

    reader.releaseLock();
    console.log("Lock released...");
    return new Promise((resolve) => {
        resolve(description);
        setGraphBusyState(false);
    });
}

async function getNodeDefinition(
    field: string,
    subtopic: string,
    parentTopic: string,
    relatedTopics: string | null,
    nodeCardDescriptionSetter: (description: string) => void,
    setGraphBusyState: (busy: boolean) => void,
    abortSignal: AbortSignal
): Promise<string> {
    setGraphBusyState(true);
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
        nodeCardDescriptionSetter(description);
    }

    reader.releaseLock();
    console.log("Lock released...");
    
    return new Promise((resolve) => {
        resolve(description);
        setGraphBusyState(false);
    });
}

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

async function getExplanation(
	field: string,
	topic: string,
	parentTopic: string,
	setExplanation: (desc: string) => void,
	abortSignal: AbortSignal
): Promise<string> {
	let description = "";
    
    const knowledgeState = useKnowledgeStore.getState();
    knowledgeState.resetExplanationSections();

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
			description += result.value;
            setExplanation(description);

            if (currentType !== result.type) {
                if (result.type === 'newline') {
                    knowledgeState.setNewExplanationSection('br');
                    currentType = 'newline';
                }

                if (result.type === 'plaintext') {
                    knowledgeState.setNewExplanationSection('div');
                    currentType = 'plaintext';
                }
            }

            // TODO: PASS THIS FROM THE PARENT COMPONENT
            knowledgeState.setExplanationSection(result);
		}

		reader.releaseLock();
	} catch (error: any) {
		console.error("Error in executing asynchronous operation: ", error);
	}

	return new Promise((resolve) => {
		resolve(description);
	});
}


async function asyncOperationWrapper(
    operation: (...args: any[]) => Promise<any>
) {
    //const state = useStore.getState();
    try {
        //state.setStreaming(true);
        //state.setGraphBusyState(true);

        console.log(operation.arguments)
    } catch (error) {
        console.error("Error in executing asynchronous operation: ", error);
    } finally {
        //state.setStreaming(false);
        //state.setGraphBusyState(false);
    }
}


export { getLinkRelationship, getNodeDefinition, getShortDef, getConceptMaps, getExplanation, asyncOperationWrapper }