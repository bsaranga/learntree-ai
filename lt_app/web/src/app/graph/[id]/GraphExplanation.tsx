'use client'
/* eslint-disable @next/next/no-img-element */
import ImageGrid from "@/components/ImageGrid";
import ImageWFb from "@/components/ImageWFb";
import { nanoId } from "@/components/lib/utils";
import { ExplainNodeDTO } from "@/dtos/request/explainnode";
import GenAIModel from "@/enums/genAIModels";
import { neoFetchClient } from "@/helpers/clientUtils";
import { explanationParser, explanationType } from "@/parsers/explanationParser";
import { cacheDocFragment, clearDocuments, evictDocCache, getChatState } from "@/state/chatState";
import { addToNodesToBeUpdatedCache, getGraphState, resetActiveNode, updateGraphState } from "@/state/graphState";
import { useLTStore } from "@/state/provider";
import { GlobeIcon, XIcon } from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useRef, useState, type JSX } from "react";
import PubSub from "@/events/ModuleScopedPubSub";

// Utils
const getUniqueKey = (obj: any, primaryKey: string, fallbackKey: string) => {
    if (!obj) return null;
    return obj[primaryKey] !== undefined ? obj[primaryKey] : obj[fallbackKey];
};
const readProperty = (obj: any, key: string) => obj && obj[key] !== undefined ? obj[key] : null;

type Citation = { source: string; url: string; favicon: string }
type CitationDict = { [key: number]: Citation }
type ExplanationType = {
    passage: string;
    citation_id: number[];
}

export default function GraphExplanation() {
    
    const messages = useMemo(() => {
        return [
            null,
            {
                icon: <GlobeIcon key="icon1" size={18} className="text-slate-700"/>,
                text: 'Searching the web...'
            },
            {
                icon: <GlobeIcon key="icon2" size={18} className="text-slate-700"/>,
                text: 'Citing sources...'
            },
            {
                icon: <GlobeIcon key="icon3" size={18} className="text-slate-700"/>,
                text: 'Generating explanation...'
            }
        ]
    }, []);

    const { cmapMetadata, setLastExplainedNode } = useLTStore(state => state);

    const [activeTopic, setActiveTopic] = useState<string | null>(null);
    const [citationDict, setCitationDict] = useState<CitationDict | null>(null);
    const [infobox, setInfobox] = useState<any[]>([]);
    const [explanations, setExplanations] = useState<ExplanationType[]>([]);
    const [statusMessage, setStatusMessage] = useState<{icon: JSX.Element, text: string}|null>(messages[0]);
    const cancellationTokens = useRef<AbortController[]>([]);

    const explanationBlockRef = useRef<HTMLDivElement>(null);

    const saveDocuments = useCallback(async () => {
        const documents = getChatState().documents;
        console.log('saving documents', documents);
        const response = await neoFetchClient(`/graph/${cmapMetadata?.id}/document`, {
            body: JSON.stringify(documents),
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        const fin = await response.json();
        console.log(fin);
    }, [cmapMetadata]);

    const readDocuments = useCallback(async () => {
        const { selectedNode } = getGraphState();

        if (selectedNode != null && cmapMetadata?.id) {
            const pathVariable = `${cmapMetadata?.id}_${selectedNode.id}`;
            const response = await neoFetchClient(`/graph/${pathVariable}/document`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            
            const payload = await response.json();
            const firstDocument = payload[0];

            if (firstDocument.document_type === 'explanation') {
                setCitationDict(firstDocument.data.citations);
                setInfobox(firstDocument.data.info_box);
                setExplanations(firstDocument.data.explanation);
            }
        } else throw new Error('No selected node or Cmap Id not passed in properly...');
    }, [cmapMetadata]);

    // subscriptions
    useEffect(() => {
        
        function explanationReducer(payload: any, type: explanationType) {
            if (type === 'citation_map') {
                setCitationDict(payload.citation_map);
                cacheDocFragment('citation_map', payload.citation_map);
            }

            if (type === 'infobox') {
                setInfobox(payload.infobox);
                cacheDocFragment('infobox', payload.infobox);
            }
    
            if (type === 'explanation') {
                setExplanations(payload.explanation);
                cacheDocFragment('explanation', payload.explanation);
                if (explanationBlockRef.current) {
                    explanationBlockRef.current.scrollTo({
                        top: explanationBlockRef.current.scrollHeight + 10,
                        behavior: 'smooth'
                    })
                    //explanationBlockRef.current.scrollIntoView({ behavior: 'instant', block: 'end' });
                }
            }
        }

        async function streamExplanation(explainNodeDTO: ExplainNodeDTO, cancellationTokens: any[] = []) {

            try {
                setStatusMessage(messages[1]);
    
                if (cancellationTokens.length > 0) {
                    cancellationTokens.forEach((controller) => controller.abort());
                }
    
                cancellationTokens.push(new AbortController());
                const controller: AbortController = cancellationTokens[cancellationTokens.length - 1];
    
                const response = await neoFetchClient('/inf/exp', {
                    body: JSON.stringify(explainNodeDTO),
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'GenAIModel': GenAIModel.GPT4oMini,
                    },
                    signal: controller.signal
                });
    
                const reader = response.body?.getReader();
    
                if (reader) {
                    setStatusMessage(messages[2]);
                    cacheDocFragment('doc_type', "explanation");
                    const { activeNode } = getGraphState();
                    const nodeId = `${cmapMetadata?.id}_${activeNode?.id}`;
                    cacheDocFragment('node_id', nodeId);
                    const { done } = await explanationParser(reader, explanationReducer);
                    if (done) {
                        reader.releaseLock();
                    }
                }

                controller.abort();
                cancellationTokens = [];

                return true;
    
            } catch (error: any) {
                if (error.name === 'AbortError') {
                    console.log('Fetch aborted');
                } else {
                    console.log('Error fetching explanation', error);
                    setStatusMessage(messages[0]);
                }
            }
        }

        const unsubscribeActiveTopic = PubSub.subscribe('setActiveTopic', (topic) => {
            setActiveTopic(topic);
        })

        const unsubscribeNodeExplain = PubSub.subscribe('nodeExplain', (payload) => {
            const { main_topic, topic, field, concept_hierarchy } = payload;
            setActiveTopic(topic);
            setExplanations([]);
            setCitationDict(null);
            setInfobox([]);

            streamExplanation({ main_topic, topic, field, concept_hierarchy}, cancellationTokens.current).then((done) => {
                if (done) {
                    evictDocCache();
                    
                    // persist documents
                    saveDocuments().then(() => {
                        clearDocuments();
                        
                        const { activeNode } = getGraphState();

                        if (activeNode && Object.hasOwn(activeNode, 'data')) {
                            activeNode['data']['explained'] = true;
                            addToNodesToBeUpdatedCache(activeNode);
                            PubSub.publish('triggerNodeUpdate')
                            setLastExplainedNode(activeNode);
                        }

                        resetActiveNode();
                    }).catch((error) => {
                        console.error('Error saving documents:', error);
                    });

                    setStatusMessage(messages[0]);
                    PubSub.publish('setGraphBusy', false);
                }
            });
        });

        const unsubscribeFetchDocuments = PubSub.subscribe('fetchDocuments', () => {
            const { selectedNode } = getGraphState();
            if (selectedNode && Object.hasOwn(selectedNode, 'data')) {
                readDocuments().then(() => {
                    console.log('Documents fetched');
                    setLastExplainedNode(selectedNode);
                }).catch((error) => {
                    console.error('Error fetching documents:', error);
                });
            }
        })
        
        return () => {
            unsubscribeActiveTopic();
            unsubscribeNodeExplain();
            unsubscribeFetchDocuments();
        }
    }, [cmapMetadata, messages, readDocuments, saveDocuments, setLastExplainedNode]);

    useEffect(() => {
        if (statusMessage != messages[3] && statusMessage != messages[0] && explanations.length > 0) {
            console.log('setting status message')
            setStatusMessage(messages[3]);
        }
    }, [explanations, messages, statusMessage]);

    // Transforms
    const filteredImages = infobox.flatMap(ib => ib.images)
        .filter((img) => img != undefined)
        .filter((img, index, arr) => arr.findIndex(i => getUniqueKey(i, 'original', 'src') === getUniqueKey(img, 'original', 'src')) === index);

    return <div className="px-8 h-full">
        {/*Head*/}
        <div className="px-4 mb-2 sticky top-0 bg-white dark:bg-slate-900 z-10 pb-2">
            {/*Title*/}
            <div>
                {
                    activeTopic &&
                    <div className="text-2xl font-medium">{activeTopic}</div>
                }
            </div>
            {/*Status Beacon*/}
            <div className="h-6">
            {
                statusMessage &&
                <div className="flex py-1 gap-2 items-center w-fit">
                    {statusMessage.icon}
                    <div className="animate-gradient bg-size-up bg-[linear-gradient(to_right,#444547,#e0e7ff,#444547)] bg-clip-text text-transparent text-sm">{statusMessage.text}</div>
                    <button onClick={() => {
                        setStatusMessage(null);
                        cancellationTokens.current.forEach((controller) => controller.abort());
                    }} className="text-slate-700 hover:text-red-500 hover:cursor-pointer">
                        <XIcon size={16} />
                    </button>
                </div>
            }
            {
                !statusMessage && explanations.length > 0 && citationDict != null &&
                <div className="flex py-0.5 items-center w-fit">
                    {
                        explanations.flatMap(c => c.citation_id)
                            .filter((num, index, arr) => arr.indexOf(num) === index)
                            .map((cid) => {
                                return <div key={`${nanoId(5)}_${cid}`} title={readProperty(citationDict[cid], 'source')} className="-ml-1 first:ml-0 hover:z-30">
                                    <ImageWFb key={`${nanoId(5)}_${cid}`} className="w-[16px] h-[16px] bg-white rounded-full" src={readProperty(citationDict[cid], 'favicon')} alt={readProperty(citationDict[cid], 'source')} />
                                </div>
                            })
                    }
                    <span className="ml-2 text-sm text-slate-700 dark:text-slate-200">{explanations.flatMap(c => c.citation_id)
                            .filter((num, index, arr) => arr.indexOf(num) === index).length} sources</span>
                </div>
            }
            </div>
        </div>
        {/*Explanations*/}
        <div className="flex flex-col flex-1 mb-2 px-4">
            <Summary infobox={infobox} filteredImages={filteredImages} />
            {infobox.length > 0 && <div className="h-4"></div>}
            <Explanations explanations={explanations} citationDict={citationDict} explanationBlockRef={explanationBlockRef}/>
        </div>
    </div>
}

// TODO: improve this component to show different types of infoboxes,
// including discussions, answers from the web, etc.
function Summary({infobox, filteredImages}: {infobox: any[], filteredImages: any[]}) {
    return infobox && infobox.length > 0 &&
    <div className="rounded-md shadow-md dark:bg-slate-200 dark:shadow-slate-700 px-1 py-3">
        <div className="flex justify-end py-1">
            <div className="text-xs mr-2 mb-1 font-medium text-slate-600">Summary</div>
        </div>
        {
            Object.hasOwn(infobox[0], 'images') && infobox[0].images.length > 0 &&
            <div className="flex flex-wrap justify-center mb-2.5">
                <ImageGrid images={filteredImages.map(i => ({src: getUniqueKey(i, 'original', 'src'), alt: i.alt}))} options={{
                    spacing: 10,
                    containerWidth: ((numImages: number) => {
                        switch (numImages) {
                            case 1:
                                return 350;
                            default:
                                return 420;
                        }
                    })(filteredImages.length),
                    idealElementHeight: 150
                }} />
            </div>
        }
        <div className="flex flex-col h-fit gap-1 px-2">
            <div>
                <div className="text-sm font-medium dark:text-slate-800">{infobox[0].title}</div>
                <div className="text-xs font-medium dark:text-slate-800">{infobox[0].description}</div>
            </div>
            <p className="text-xs dark:text-slate-800">{infobox[0].long_desc}</p>
        </div>
    </div>
}


function Explanation({index, explanation, citationDict}: {index: number, explanation: ExplanationType, citationDict: CitationDict}) {
    return <div key={`passage_${index}`}>
        {explanation.passage}
        {
            explanation.citation_id && citationDict &&
            explanation.citation_id.map((cid) => {
                return <a target="_blank" href={citationDict[cid].url} key={`${nanoId(5)}_citation_${index}`} className="inline-flex align-sub ml-1 text-xs w-fit gap-1 rounded-sm bg-slate-200 dark:bg-slate-700 px-1 py-0.5">
                    <ImageWFb key={nanoId(5)} className="w-[16px] h-[16px]" src={citationDict[cid].favicon} alt={citationDict[cid].source} />
                    <p key={nanoId(5)} className="font-semibold">{citationDict[cid].source}</p>
                </a>
            })
        }
    </div>
}

// Memoized Explanation component
const MemoizedExplanation = memo(Explanation, (prevProps, nextProps) => {
    // Check if the explanation or citationDict has changed
    const prevExplanation = prevProps.explanation;
    const nextExplanation = nextProps.explanation;

    const prevCitationDict = prevProps.citationDict;
    const nextCitationDict = nextProps.citationDict;

    return (
        prevExplanation.passage === nextExplanation.passage &&
        ((prevExplanation != null && Object.hasOwn(prevExplanation, 'citation_id')) && prevExplanation.citation_id.length === nextExplanation.citation_id.length) &&
        prevCitationDict === nextCitationDict
    );
});
  

function Explanations({explanations, citationDict, explanationBlockRef}: {explanations: ExplanationType[], citationDict: CitationDict | null, explanationBlockRef: React.RefObject<HTMLDivElement | null>}) {
    return <div ref={explanationBlockRef} id="explanation-block" className="flex flex-col gap-2 text-sm mt-2 mb-8">
        {
            explanations && citationDict &&
            explanations.map((ex, index) => {
                return <MemoizedExplanation key={`explanation_${index}`} index={index} explanation={ex} citationDict={citationDict} />
            })
        }
    </div>
}