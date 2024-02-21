import { ConceptMap } from "./LLMResponses";

export default interface ChatEntryDTO {
    userId: string;
    entryDateTimeStamp: string;
    isSystemMessage: boolean;
    description: string;
    conceptMaps?: ConceptMap[];
    userMessageRef?: string | null;
}

export interface ChatHistoryDTO {
    id: string,
    userMessageRef?: string,
    isSystemMessage: boolean,
    description: string,
    conceptMaps?: ConceptMap[]
}

export interface ChatEntryDeleteDTO {
    userMessageGuid: string,
    systemMessageGuid: string
}