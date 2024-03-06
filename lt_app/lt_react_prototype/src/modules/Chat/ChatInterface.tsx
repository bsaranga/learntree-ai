import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ConceptMapLink from "../../components/UtilComponents/ConceptMapLink";
import Prompter from "../../components/UtilComponents/Prompter";
import ResponseCard from "../../components/UtilComponents/ResponseCard";
import { publishEvent, subscribe } from "../../events/PubSub";
import { getConceptMaps, getShortDef } from "../Explore/services/LLMCalls";
import { ConceptMap } from "../../types/LLMResponses";
import { IChatEntry } from "../../types/ChatInterface";
import { Link } from "react-router-dom";
import useStore from "../../stores/store";
import validateInput, { showSafetyToast } from "../Explore/utilities/Validator";
import GraphSubject from "../../events/GraphSubject";
import { ClearChatHistory, GetChatHistory, PostChatEntry } from "./services/ChatService";
import useAuthStore from "../../stores/authStore";
import { ChevronLeftIcon, ChevronRightIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { ImperativePanelHandle, Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { MarkConceptMapAsExplored } from "../Explore/services/ConceptMapService";
import ConceptMapHistory from "./sub_components/ConceptMapHistory";
import Button from "../../components/UtilComponents/Button";
import { reloadHistoryEvent } from "../../events/TypedEvents";

export default function ChatInterface() {
    document.title = 'LearnTree | Chat';
    const [messageContainerHeight, setMessageContainerHeight] = useState<number>(0);
    
    const setTopic = useStore(({ setTopic }) => setTopic);
	const setField = useStore(({ setField }) => setField);

    useLayoutEffect(() => {
        const header = document.getElementById('header');
        const chatInterface = document.getElementById('chatInterface');
        const promptArea = document.getElementById('promptArea');

        if (header != null && chatInterface != null && promptArea != null) {
            const messageContainerHeight = chatInterface.clientHeight - header.clientHeight - promptArea.clientHeight;
            setMessageContainerHeight(messageContainerHeight);
        }
    })

    const defaultResponse = <>
    LearnTree focuses on visually exploring knowledge through the use of <strong>concept maps</strong>, 
    which share similarities with mind maps but excel in depicting intricate relationships.
    </>

    const disclaimer = <>
    LearnTree is an experimental product. While we take good measures to ensure the quality of the content
    by grounding the information against web resources, we cannot guarantee its accuracy. The application works
     best for exploring academic fields of study, it may not perform well for news and current events.
    </>

    const [panelCollapsed, setPanelCollapsed] = useState<boolean>(false);
    const [responseCache, cacheResponse] = useState<string>('');
    const [conceptMapCache, cacheConceptMaps] = useState<ConceptMap[]>([]);
    const [chatHistory, setChatHistory] = useState<IChatEntry[]>([{ id: '', fromUser: false, streaming: false, text: defaultResponse }]);
    const [streamingState, setStreamingState] = useState<{cmapStreamingComplete: boolean, descStreamingComplete: boolean}>({cmapStreamingComplete: false, descStreamingComplete: false});
    const [hoverState, setHoverState] = useState<string | null>(null);
    const [userMessageGuid, setUserMessageGuid] = useState<string | null>(null);

    function refreshCache() {
        cacheConceptMaps([]);
        cacheResponse('');
        setStreamingState({cmapStreamingComplete: false, descStreamingComplete: false});
    }

    function getChatHistory() {
        console.log('loading chat history...');

        GetChatHistory().then(res => {
            const chatHistories: IChatEntry[] = res
                .map(c => ({
                    id: c.id,
                    userMsgRef: c.userMessageRef,
                    fromUser: !c.isSystemMessage,
                    streaming: false,
                    text: c.description,
                    conceptMaps: c.conceptMaps
                }))

            if (chatHistories.length > 0)
                setChatHistory(chatHistories);
            else
                setChatHistory([{ id: '', fromUser: false, streaming: false, text: defaultResponse }])
        })
    }

    useEffect(() => {
        const explorSubscriber = subscribe('explore', ({detail}) => {
            
            PostChatEntry({
                userId: useAuthStore.getState().userIdentity?.userId ?? "",
                description: detail.prompt,
                conceptMaps: [],
                entryDateTimeStamp: new Date().toISOString(),
                isSystemMessage: false,
            }).then(res => {
                if (res.status != 200)
                    throw new Error("Failed to post chat entry");
                else {
                    res.text().then(guid => {
                        console.log(guid);
                        setUserMessageGuid(guid);
                    })
                }
            })
            
            refreshCache();
            setChatHistory(prev => [...prev, { id: '', fromUser: true, streaming: false, text: detail.prompt }])
            setChatHistory(prev => [...prev, { id: '', fromUser: false, streaming: true, text: '' }])
            getShortDef(detail.prompt, cacheResponse).then(res => setStreamingState(state => ({...state, descStreamingComplete: res})));
            const to = setTimeout(() => {
                getConceptMaps(detail.prompt, cacheConceptMaps).then(res => setStreamingState(state => ({...state, cmapStreamingComplete: res})));
                clearTimeout(to);
            }, 1250);
        });

        const reloadHistorySubscriber = subscribe(reloadHistoryEvent.type, getChatHistory);

        getChatHistory();

        return () => {
            explorSubscriber.unsubscribe();
            reloadHistorySubscriber.unsubscribe();
        }
    }, [])

    useEffect(() => {
        if (conceptMapCache.length > 0) {
            const chatHistoryCopy = [...chatHistory];
            chatHistoryCopy.filter(c => c.streaming)[0].conceptMaps = conceptMapCache;
            setChatHistory(chatHistoryCopy);
        }
    }, [conceptMapCache])

    useEffect(() => {
        if (responseCache != '') {
            const chatHistoryCopy = [...chatHistory];
            chatHistoryCopy.filter(c => c.streaming)[0].text = responseCache;
            setChatHistory(chatHistoryCopy);
        }
    }, [responseCache])

    useEffect(() => {
        if (streamingState.cmapStreamingComplete && streamingState.descStreamingComplete) {
            const chatHistoryCopy = [...chatHistory];
            chatHistoryCopy.filter(c => c.streaming)[0].streaming = false;
            setChatHistory(chatHistoryCopy);

            PostChatEntry({
                userId: useAuthStore.getState().userIdentity?.userId ?? "",
                conceptMaps: conceptMapCache,
                description: responseCache,
                entryDateTimeStamp: new Date().toISOString(),
                isSystemMessage: true,
                userMessageRef: userMessageGuid
            }).then(res => {
                if (res.status == 200) {
                    publishEvent(reloadHistoryEvent);
                }
            })
        }
    }, [streamingState])

    async function handleExplore(topic: string, field: string) {
		showSafetyToast();

		await validateInput(topic, field, async () => {
			await GraphSubject.notify();
		});
	}

    async function goToGraph(topic: string, field: string, isExplored: boolean, conceptMapId: string) {
        setTopic(topic);
        setField(field);
        if (!isExplored) {
            await handleExplore(topic, field)
            MarkConceptMapAsExplored(conceptMapId);
        }
    }

    const panelHandleRef = useRef<ImperativePanelHandle>(null);

    function collapseHandler() {
		const panel = panelHandleRef.current;
		if (panel?.isCollapsed()) 
            panel.expand();
		else panel?.collapse();
	}

    function getSystemMessageGuid(userChatGuid: string): string | null {
        return chatHistory.filter(c => c.userMsgRef != null && c.userMsgRef == userChatGuid)[0]?.id ?? null;
    }

    function clearChatHistoryHandler() {
        ClearChatHistory().then(res => {
            if (res) {
                setChatHistory([{ id: '', fromUser: false, streaming: false, text: defaultResponse }]);
            }
        })
    }

    return (
    <>
        <PanelGroup direction="horizontal" className="flex-1">
            <Panel defaultSize={22} maxSize={28} minSize={18} ref={panelHandleRef} collapsible={true} onCollapse={() => setPanelCollapsed(true)} onExpand={() => setPanelCollapsed(false)}>
                <ConceptMapHistory visible={!panelCollapsed} goToGraph={goToGraph} />
            </Panel>
            <PanelResizeHandle className="relative w-[12.5px] bg-slate-100 border-r-2 border-slate-200">
                <button onClick={collapseHandler} className="absolute top-[50%] left-[0] w-[14px] bg-white rounded-sm h-8 ring-[2.5px] ring-slate-200 flex justify-center items-center">
                    {   
                        !panelCollapsed ?
                        <ChevronLeftIcon className="text-slate-700" width={16}/> :
                        <ChevronRightIcon className="text-slate-700" width={16}/>
                    }
                </button>
            </PanelResizeHandle>
            <Panel>
                <div id="chatInterface" className="h-full flex flex-col justify-end items-center relative">
                    {
                        chatHistory.length > 1 &&
                        <div className="absolute top-2 right-2">
                            <Button onClick={clearChatHistoryHandler} type="text" icon={<XCircleIcon/>}>Clear Chat</Button>
                        </div>
                    }
                    <div style={{ maxHeight: messageContainerHeight }} className="overflow-auto rounded-md w-[750px] px-6 pb-4">
                        {
                            chatHistory.map((entry, i, arr) => (
                                <ResponseCard 
                                    key={i} 
                                    id={entry.id} 
                                    hovered={ entry.id == hoverState || (hoverState != null && entry.userMsgRef == hoverState) } 
                                    lastCard={i === arr.length - 1} 
                                    busy={entry.streaming} 
                                    userQuestion={entry.fromUser} 
                                    response={entry.text} 
                                    hoverStateFn={ setHoverState }
                                    systemMessageGuid={getSystemMessageGuid(entry.id)}
                                >
                                {
                                    entry.conceptMaps?.map(({conceptMapId, topic, field, explored}, i) => <Link onClick={() => goToGraph(topic, field, explored, conceptMapId)} state={{ isExplored: explored }} key={i} to={`/explore/${conceptMapId}`}><ConceptMapLink key={i} explored={explored} topic={topic} field={field}/></Link>)
                                }
                                </ResponseCard>)
                            )
                        }
                    </div>
                    <div id="promptArea" className="mb-8 flex flex-col items-center">
                        <Prompter/>
                        <div className="w-[900px] text-sm px-12 mt-4 text-slate-400 text-center">{disclaimer}</div>
                    </div>
                </div>
            </Panel>
        </PanelGroup>
    </>)
}