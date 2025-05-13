import { TabState } from "@/app/graph/[id]/InfoPanel";
import { ChatInitDTO } from "@/dtos/request/chatinit";
import { INode } from "@/interfaces/graph";

type NodeExplainEventPayload = {
    main_topic: string;
    topic: string;
    field: string;
    concept_hierarchy: string[];
}

// the payload arguments for the events are written in the form of a tuple
// for example, the payload for the event 'changeTab' is a tuple with one element of type TabState
export type Events = {
    changeTab: [tab: TabState];
    setActiveTopic: [topic: string];
    setGraphBusy: [busy: boolean];
    nodeExplain: [payload: NodeExplainEventPayload];
    globalBlur: [];
    fetchDocuments: [];
    triggerNodeUpdate: [];
    triggerNodeSelection: [node: INode];
    nodeLinkClick: [node_name: string];
    chatInitiate: [chat_init_payload: ChatInitDTO];
    nodeExpand: [];
};