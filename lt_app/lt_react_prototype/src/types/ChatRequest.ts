import { ConceptMap } from "./LLMResponses";

export default interface ChatEntryDTO {
    userId: string;
    entryDateTimeStamp: string;
    isSystemMessage: boolean;
    description: string;
    conceptMaps?: ConceptMap[];
}

export interface ChatHistoryDTO {
    isSystemMessage: boolean,
    description: string,
    conceptMaps?: ConceptMap[]
}