import { TopicFieldPair } from "./LLMResponses";

interface IChatEntry {
    fromUser: boolean;
    text: string | JSX.Element;
    streaming: boolean;
    conceptMaps?: TopicFieldPair[];
}

export type { IChatEntry }