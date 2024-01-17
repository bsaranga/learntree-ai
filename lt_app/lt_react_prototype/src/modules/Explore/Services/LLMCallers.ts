import { stringParser } from "../../../parsers/stringParser";

async function getLinkRelationship(
    field: string,
    source: string,
    target: string,
    linkCardDescriptionSetter: (description: string) => void,
) {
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
}


export { getLinkRelationship }