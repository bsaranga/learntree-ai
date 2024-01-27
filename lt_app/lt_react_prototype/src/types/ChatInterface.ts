import { TopicFieldPair } from "./LLMResponses";

interface IChatEntry {
    fromUser: boolean;
    text: string | JSX.Element;
    conceptMaps?: TopicFieldPair[];
}

export type { IChatEntry }