import { TabState } from "@/app/graph/[id]/InfoPanel";

const setActiveTopicEvent = 'setActiveTopic';
const nodeExplainEvent = 'nodeExplain';
const fetchDocumentsEvent = 'fetchDocuments';

export { 
    setActiveTopicEvent,
    nodeExplainEvent,
    fetchDocumentsEvent
};

type NodeExplainEventPayload = {
    main_topic: string;
    topic: string;
    field: string;
    concept_hierarchy: string[];
}

// the payload arguments for the events are written in the form of a tuple
// for example, the payload for the event 'changeTab' is a tuple with one element of type TabState
export type SupportedEvents = {
    changeTab: [tab: TabState];
    setActiveTopic: [topic: string];
    setGraphBusy: [busy: boolean];
    nodeExplain: [payload: NodeExplainEventPayload];
    globalBlur: [];
    fetchDocuments: [];
};