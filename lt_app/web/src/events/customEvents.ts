import { TabState } from "@/app/graph/[id]/InfoPanel";

const setActiveTopicEvent = 'setActiveTopic';
const setGraphBusyEvent = 'setGraphBusy';
const nodeExplainEvent = 'nodeExplain';
const zoomToNodeEvent = 'zoomToNode'
const globalBlurEvent = 'globalBlur';
const fetchDocumentsEvent = 'fetchDocuments';

export { 
    setActiveTopicEvent,
    setGraphBusyEvent,
    nodeExplainEvent,
    zoomToNodeEvent,
    globalBlurEvent,
    fetchDocumentsEvent
};

export type SupportedEvents = {
    changeTab: [tab: TabState];
};