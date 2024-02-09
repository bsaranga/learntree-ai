import { ConceptMap } from "./LLMResponses";

interface IChatEntry {
    fromUser: boolean;
    text: string | JSX.Element;
    streaming: boolean;
    conceptMaps?: ConceptMap[];
}

export type { IChatEntry }