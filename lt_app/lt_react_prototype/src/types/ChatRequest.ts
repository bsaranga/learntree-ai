import { TopicFieldPair } from "./LLMResponses";

export default interface ChatEntryDTO {
    userId: string;
    entryDateTimeStamp: string;
    isSystemMessage: boolean;
    description: string;
    conceptMaps?: TopicFieldPair[];
}

export interface ChatHistoryDTO {
    isSystemMessage: boolean,
    description: string,
    conceptMaps?: TopicFieldPair[]
}