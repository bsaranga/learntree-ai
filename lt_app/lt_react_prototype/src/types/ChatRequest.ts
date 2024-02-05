interface ConceptMap {
    topic: string;
    field: string;
}

export default interface ChatEntryRequest {
    userId: string;
    entryDateTimeStamp: Date;
    isSystemMessage: boolean;
    description: string;
    conceptMaps: ConceptMap[];
}