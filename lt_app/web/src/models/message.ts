import { EventType, MessageType } from "./enumerations"

export type Message = {
    id: EventType;
    type: MessageType;
    payload: any;
    timestamp: string;
}