import { ConceptMap } from "./LLMResponses";

interface IChatEntry {
    id: string,
    userMsgRef?: string,
    fromUser: boolean;
    text: string | JSX.Element;
    streaming: boolean;
    conceptMaps?: ConceptMap[];
}

export type { IChatEntry }