'use client'
/* eslint-disable @next/next/no-img-element */
import PrompterFactory from "@/app/[[...slug]]/PrompterFactory";
import ImageGrid from "@/components/ImageGrid";
import ImageWFb from "@/components/ImageWFb";
import { nanoId } from "@/components/lib/utils";
import { ExplainNodeDTO } from "@/dtos/request/explainnode";
import GenAIModel from "@/enums/genAIModels";
import { fetchDocumentsEvent, nodeExplainEvent, setActiveTopicEvent, setGraphBusyEvent } from "@/events/customEvents";
import { getFunction } from "@/events/functionStore";
import { createCustomEvent, publishEvent, subscribe } from "@/events/PubSub";
import { neoFetchClient } from "@/helpers/clientUtils";
import { explanationParser, explanationType } from "@/parsers/explanationParser";
import { cacheDocFragment, clearDocuments, evictDocCache, getChatState } from "@/state/chatState";
import { addToNodesToBeUpdatedCache, getGraphState, resetActiveNode } from "@/state/graphState";
import { GlobeIcon, XIcon } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

const dummyExplanation = [
    {
        "passage": "Conservation laws are fundamental principles in classical mechanics, which is a branch of physics that deals with the motion of bodies under the influence of forces. These laws assert that certain physical quantities remain constant throughout the evolution of a system, provided specific conditions are met. The primary conservation laws in classical mechanics include the conservation of energy, linear momentum, and angular momentum. These laws are not merely mathematical constructs but essential tools for solving a wide range of physical problems by simplifying the analysis and reducing the number of variables and equations needed to describe a system's behavior.",
        "citation_id": 1
    },
    {
        "passage": "In classical mechanics, conservation laws are crucial for elucidating the dynamics of systems. They are particularly useful in isolated many-body systems, where they often conserve linear momentum, angular momentum, and mass/energy. While mass and energy are coupled in the Theory of Relativity, in non-relativistic mechanics, they are treated separately. Conservation laws simplify calculations in classical dynamics by combining with first integrals for linear momentum, angular momentum, and work-energy, which are derived from Newton's laws of motion. These laws are fundamental and apply beyond the scope of Newtonian mechanics.",
        "citation_id": 2
    },
    {
        "passage": "A conservation law in physics states that a measurable quantity does not change over time within an isolated system. In classical physics, these laws govern energy, momentum, angular momentum, mass, and electric charge. The conservation of energy implies that energy cannot be created or destroyed, only transformed from one form to another. Except in nuclear reactions, the conversion of rest mass into other forms of mass-energy is negligible, allowing rest mass to be considered conserved. The laws of conservation of mass and energy can be unified into the conservation of mass-energy.",
        "citation_id": 3
    },
    {
        "passage": "Conservation laws are powerful because they are independent of the details of the trajectory or the specific forces involved. They can be applied even when the force is unknown, making them versatile tools in physics. These laws are often linked to symmetries in nature, with each conservation law corresponding to a particular symmetry. For instance, the conservation of linear momentum is associated with translational symmetry, while angular momentum conservation is linked to rotational symmetry. This connection to symmetries highlights the fundamental nature of conservation laws in physics.",
        "citation_id": 8
    }
];
const dummyTitle = "Conservation Laws";
const dummyCitations = {
    "citation_map": {
        "1": {
            "source": "Socratica",
            "url": "https://learn.socratica.com/en/topic/physics/classical-mechanics/conservation-laws",
            "favicon": "https://imgs.search.brave.com/sNqdr2MutMTufizu-Ujb6oVdfYJKvPG4VbImRvWef6w/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNjQ4ZjcwNWJj/NDdkOWI3YTA2Nzkw/ZmM0ZjdjNjg5NGRm/Y2ViNjVkZDI5ZWE3/MTVkMjUwOTU1MGZi/YTM5NGU5Yi9sZWFy/bi5zb2NyYXRpY2Eu/Y29tLw"
        },
        "2": {
            "source": "Physics LibreTexts",
            "url": "https://phys.libretexts.org/Bookshelves/Classical_Mechanics/Variational_Principles_in_Classical_Mechanics_(Cline)/02:_Review_of_Newtonian_Mechanics/2.05:_Conservation_Laws_in_Classical_Mechanics",
            "favicon": "https://imgs.search.brave.com/WcSdzSIut9s60iMVsCY0ujroWf4YALM68zvokNvgGwY/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvYjgxOTk1NmU3/MWNmMjI0NDQwYmFk/ZTY4ZTJmYjg1NzYy/Mjg1ZDRlMzZhM2Q0/ZmVmNTc3YWQwNWZm/ZmM0ZDdmNi9waHlz/LmxpYnJldGV4dHMu/b3JnLw"
        },
        "3": {
            "source": "Britannica",
            "url": "https://www.britannica.com/science/conservation-law",
            "favicon": "https://imgs.search.brave.com/jMDHLEzOKBVbwQ7-d4wBSobNay75CY4fiZkxDsHYBkA/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNzJmYzgxOWRk/Y2FhNWI2MzQzMjQ4/MWVhZDZhNGY3ZjY0/MDgxZTM3YWU5MzYz/NGU2MzM3Y2Y2YTYz/M2IyM2Y0NC93d3cu/YnJpdGFubmljYS5j/b20v"
        },
        "4": {
            "source": "Physics LibreTexts",
            "url": "https://phys.libretexts.org/Bookshelves/Classical_Mechanics/Essential_Graduate_Physics_-_Classical_Mechanics_(Likharev)/01:_Review_of_Fundamentals/1.04:_Conservation_Laws",
            "favicon": "https://imgs.search.brave.com/WcSdzSIut9s60iMVsCY0ujroWf4YALM68zvokNvgGwY/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvYjgxOTk1NmU3/MWNmMjI0NDQwYmFk/ZTY4ZTJmYjg1NzYy/Mjg1ZDRlMzZhM2Q0/ZmVmNTc3YWQwNWZm/ZmM0ZDdmNi9waHlz/LmxpYnJldGV4dHMu/b3JnLw"
        },
        "5": {
            "source": "YouTube",
            "url": "https://www.youtube.com/watch?v=Rfmser-Xb5s",
            "favicon": "https://imgs.search.brave.com/Wg4wjE5SHAargkzePU3eSLmWgVz84BEZk1SjSglJK_U/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvOTkyZTZiMWU3/YzU3Nzc5YjExYzUy/N2VhZTIxOWNlYjM5/ZGVjN2MyZDY4Nzdh/ZDYzMTYxNmI5N2Rk/Y2Q3N2FkNy93d3cu/eW91dHViZS5jb20v"
        },
        "6": {
            "source": "Academia",
            "url": "https://www.academia.edu/28285491/Symmetry_and_conservation_laws_in_classical_mechanics",
            "favicon": "https://imgs.search.brave.com/7J9uPNH9ZFuUX6lmeZqLEl2mtfTqhnxMHQ8jWKVmHJQ/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNzkyYTA0Zjdi/YjJkMzgzMjI4ZTUz/OTg3ODAwZjllOGZl/ZjIyOTdlY2U0YTcz/N2ZiMWJlZmEwNzFi/ZjgwZWEwMC93d3cu/YWNhZGVtaWEuZWR1/Lw"
        },
        "7": {
            "source": "Wikipedia",
            "url": "https://en.wikipedia.org/wiki/Conservation_law",
            "favicon": "https://imgs.search.brave.com/m6XxME4ek8DGIUcEPCqjRoDjf2e54EwL9pQzyzogLYk/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNjQwNGZhZWY0/ZTQ1YWUzYzQ3MDUw/MmMzMGY3NTQ0ZjNj/NDUwMDk5ZTI3MWRk/NWYyNTM4N2UwOTE0/NTI3ZDQzNy9lbi53/aWtpcGVkaWEub3Jn/Lw"
        },
        "8": {
            "source": "Cambridge Core",
            "url": "https://www.cambridge.org/core/books/abs/fundamentals-of-mechanics/conservation-laws/FE2AFB609C26A58A6E9B1DCC714F8712",
            "favicon": "https://imgs.search.brave.com/_MHdEwhE0gBUdv_Xa6tvqg-4VRHW2kaUDbHvmkfOqJk/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvMjI3N2ExZWQ3/NDZmYjM1OTAyNjQ5/OGFlM2ExZjc0NDkw/NmQzYzBhYTU5YWYy/NDZlZTQ2M2ZmMWVj/MzVlZmQzYy93d3cu/Y2FtYnJpZGdlLm9y/Zy8"
        },
        "9": {
            "source": "Gsu",
            "url": "http://hyperphysics.phy-astr.gsu.edu/hbase/conser.html",
            "favicon": "https://imgs.search.brave.com/UA5-iA-GcDvYhG-cTIK7K915sJSDbLtRjPTz1TvfeMM/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvZjNlODg2Mjgy/NjllOGZmMTcwYTdk/MWY0YjUyNjFmYzk2/ZmMyNzAxOWEyZmMw/Y2IxOGY3NWM4NDVi/ZDM0NmM3NC9oeXBl/cnBoeXNpY3MucGh5/LWFzdHIuZ3N1LmVk/dS8"
        },
        "10": {
            "source": "Quora",
            "url": "https://www.quora.com/Can-you-write-about-the-importance-of-conservation-laws-in-classical-mechanics",
            "favicon": "https://imgs.search.brave.com/jGre8FRmkjFxQij3rGpjeFOF-u1NLnEoE4FiyrJhNLI/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvYjg3ZTk4MDVm/ZTE3YzUxZTc4Yjc3/YTE2MGI3MGVhNmQ2/MGE0Yjc4NzRhMmM1/ODMxYTIwNzI1ZjI0/NDkyZDI2Yy93d3cu/cXVvcmEuY29tLw"
        }
    }
};
const useMockData = false;

export default function GraphChat() {
    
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

    const [activeTopic, setActiveTopic] = useState<string | null>(useMockData ? dummyTitle : null);
    const [citationMap, setCitationMap] = useState<object | null>(useMockData ? dummyCitations : null);
    const [infobox, setInfobox] = useState<any[]>([]);
    const [conversations, setConversations] = useState<any[]>(useMockData ? dummyExplanation : []);
    const [statusMessage, setStatusMessage] = useState<{icon: JSX.Element, text: string}|null>(messages[0]);
    const cancellationTokens = useRef<AbortController[]>([]);

    const infoBoxRef = useRef<HTMLDivElement>(null);
    const [initialized, setInitialized] = useState(false);

    async function saveDocuments() {
        const documents = getChatState().documents;
        const response = await neoFetchClient(`/graph/${getGraphState().cmapId}/document`, {
            body: JSON.stringify(documents),
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        const fin = await response.json();
        console.log(fin);
    }

    async function readDocuments() {
        const { cmapId, selectedNode } = getGraphState();
        if (selectedNode != null) {
            const pathVariable = `${cmapId}_${selectedNode.id}`;
            const response = await neoFetchClient(`/graph/${pathVariable}/document`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            const payload = await response.json();
            const firstDocument = payload[0];
            console.log(firstDocument);
            if (firstDocument.document_type === 'explanation') {
                setCitationMap({"citation_map": firstDocument.data.citations});
                setInfobox(firstDocument.data.info_box);
                setConversations(firstDocument.data.explanation);
            }
        } else throw new Error('No selected node');
    }

    useLayoutEffect(() => {
        if (initialized) return;
        const initialMaxHeight = infoBoxRef.current?.clientHeight;
        if (initialMaxHeight) {
            infoBoxRef.current.style.maxHeight = initialMaxHeight + 'px';
            setInitialized(true);
        }
    }, [initialized]);

    // subscriptions
    useEffect(() => {
        
        function explanationReducer(payload: any, type: explanationType) {
            if (type === 'citation_map') {
                setCitationMap({"citation_map": payload.citation_map});
                cacheDocFragment('citation_map', payload.citation_map);
            }

            if (type === 'infobox') {
                setInfobox(payload.infobox);
                cacheDocFragment('infobox', payload.infobox);
            }
    
            if (type === 'explanation') {
                setConversations(payload.explanation);
                cacheDocFragment('explanation', payload.explanation);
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
                    const { cmapId, activeNode } = getGraphState();
                    const nodeId = `${cmapId}_${activeNode?.id}`;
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

        const activeTopicSub = subscribe(setActiveTopicEvent, (event: CustomEvent<string>) => {
            setActiveTopic(event.detail);
        });

        const explainSub = subscribe(nodeExplainEvent, (event: CustomEvent<object>) => {
            const { main_topic, topic, field, concept_hierarchy } = event.detail as any;
            setActiveTopic(topic);
            setConversations([]);
            setCitationMap(null);
            setInfobox([]);

            streamExplanation({ main_topic, topic, field, concept_hierarchy}, cancellationTokens.current).then((done) => {
                if (done) {
                    evictDocCache();
                    
                    // persist documents
                    saveDocuments().then(() => {
                        clearDocuments();
                        
                        const { activeNode } = getGraphState();
                        console.log('activeNode', activeNode);
                        if (activeNode && Object.hasOwn(activeNode, 'data')) {
                            console.log('modding node...');
                            activeNode['data']['explained'] = true;
                            addToNodesToBeUpdatedCache(activeNode);
                        }

                        const updateFn = getFunction('updateNodes');
                        if (updateFn) {
                            updateFn();
                        }

                        resetActiveNode();
                        console.log('Documents saved');
                    }).catch((error) => {
                        console.error('Error saving documents:', error);
                    });

                    setStatusMessage(messages[0]);
                    publishEvent(createCustomEvent(setGraphBusyEvent, false));
                }
            });
        });

        const fetchSub = subscribe(fetchDocumentsEvent, () => {
            const { selectedNode } = getGraphState();
            if (selectedNode && Object.hasOwn(selectedNode, 'data')) {
                readDocuments().then(() => {
                    console.log('Documents fetched');
                }).catch((error) => {
                    console.error('Error fetching documents:', error);
                });
            }
        });
        
        return () => {
            console.log('InfoPanel unmounted');
            activeTopicSub.unsubscribe();
            explainSub.unsubscribe();
            fetchSub.unsubscribe();
        }
    }, [messages]);

    useEffect(() => {
        if (statusMessage != messages[3] && statusMessage != messages[0] && conversations.length > 0) {
            console.log('setting status message')
            setStatusMessage(messages[3]);
        }
    }, [conversations, messages, statusMessage]);

    // Utils
    const getUniqueKey = (obj: any, primaryKey: string, fallbackKey: string) => {
        if (!obj) return null;
        return obj[primaryKey] !== undefined ? obj[primaryKey] : obj[fallbackKey];
    };
    const readProperty = (obj: any, key: string) => obj && obj[key] !== undefined ? obj[key] : null;

    // Transforms
    const filteredImages = infobox.flatMap(ib => ib.images)
        .filter((img) => img != undefined)
        .filter((img, index, arr) => arr.findIndex(i => getUniqueKey(i, 'original', 'src') === getUniqueKey(img, 'original', 'src')) === index);
    
    const citationDict = useMemo(() => citationMap ? (citationMap as any)['citation_map'] : null, [citationMap]);

    return <div className="px-8 h-full">
        {/*Head*/}
        <div className="px-4 mb-2 sticky top-0 bg-white z-10">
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
                <div className="flex px-2 py-0.5 gap-2 items-center bg-slate-100 w-fit rounded-sm">
                    {statusMessage.icon}
                    <div className="text-sm animate-pulse text-slate-700">{statusMessage.text}</div>
                    <button onClick={() => {
                        setStatusMessage(null);
                        cancellationTokens.current.forEach((controller) => controller.abort());
                    }} className="text-slate-700 hover:text-red-500 hover:cursor-pointer">
                        <XIcon size={16} />
                    </button>
                </div>
            }
            {
                !statusMessage && conversations.length > 0 && citationMap &&
                <div className="flex px-2 py-0.5 items-center bg-slate-100 w-fit rounded-sm">
                    {
                        conversations.flatMap(c => c.citation_id)
                            .filter((num, index, arr) => arr.indexOf(num) === index)
                            .map((cid) => {
                                return <div key={`${nanoId(5)}_${cid}`} title={readProperty(citationDict[cid], 'source')} className="-ml-1 first:ml-0 hover:z-30">
                                    <ImageWFb key={`${nanoId(5)}_${cid}`} className="w-[16px] h-[16px] ring-1 ring-slate-400 bg-white rounded-full" src={readProperty(citationDict[cid], 'favicon')} alt={readProperty(citationDict[cid], 'source')} />
                                </div>
                            })
                    }
                    <span className="ml-2 text-sm text-slate-700">{conversations.flatMap(c => c.citation_id)
                            .filter((num, index, arr) => arr.indexOf(num) === index).length} sources</span>
                </div>
            }
            </div>
        </div>
        {/*Explanations*/}
        <div className="flex flex-col flex-1 mb-2 px-4">
            {
                infobox && infobox.length > 0 && Object.hasOwn(infobox[0], 'images') && infobox[0].images.length > 0 &&
                <div className="flex flex-wrap justify-center gap-2 bg-gray-100 p-2 rounded-sm">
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
                    <div className="flex flex-col w-[420px] h-fit gap-1 bg-white px-2 py-2.5 rounded-sm shadow-md">
                        <div>
                            <div className="text-sm font-medium">{infobox[0].title}</div>
                            <div className="text-xs font-medium">{infobox[0].description}</div>
                        </div>
                        <p className="text-xs">{infobox[0].long_desc}</p>
                    </div>
                </div>
            }
            {
                conversations &&
                <div id="explanation-block" className="flex flex-col gap-2 text-sm mt-2">
                    {
                        conversations.map((ex, index) => {
                            return <div key={`${nanoId(5)}_passage_${index}`}>
                                {ex.passage}
                                {
                                    ex.citation_id && citationMap &&
                                    (ex.citation_id as number[]).map((cid) => {
                                        return <a target="_blank" href={readProperty(citationDict[cid], 'url')} key={`${nanoId(5)}_citation_${index}`} className="inline-flex align-sub ml-1 text-xs w-fit gap-1 rounded-sm bg-slate-200 px-1 py-0.5">
                                            <ImageWFb key={nanoId(5)} className="w-[16px] h-[16px]" src={readProperty(citationDict[cid], 'favicon')} alt={readProperty(citationDict[cid], 'source')} />
                                            <p key={nanoId(5)} className="font-semibold">{readProperty(citationDict[cid], 'source')}</p>
                                        </a>
                                    })
                                }
                            </div>
                        })
                    }
                </div>
            }
        </div>
    </div>
}

const longDummyText = `Conservation laws are fundamental principles in classical mechanics, which is a branch of physics that deals with the motion of bodies under the influence of forces. These laws assert that certain physical quantities remain constant throughout the evolution of a system, provided specific conditions are met. The primary conservation laws in classical mechanics include the conservation of energy, linear momentum, and angular momentum. These laws are not merely mathematical constructs but essential tools for solving a wide range of physical problems by simplifying the analysis and reducing the number of variables and equations needed to describe a system's behavior.`
function Explanations() {
    return <>
    <div className="sticky top-0 bg-white z-10">
        <div className="flex flex-col px-6 pb-4">
            <div className="text-lg font-bold">This is an explanation...</div>
            <div className="flex mt-2 items-center">
                {[
                    "https://www.google.com",
                    "https://www.github.com",
                    "https://www.microsoft.com",
                    "https://www.stackoverflow.com",
                ].map((url, index) => (
                    <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center border border-gray-300"
                        style={{
                            marginLeft: index === 0 ? 0 : '-8px', // Overlap the icons slightly
                        }}
                    >
                        <img
                            src={`https://www.google.com/s2/favicons?sz=64&domain_url=${url}`}
                            alt="favicon"
                            className="w-full h-full bg-white"
                        />
                    </a>
                ))}
                <span className="ml-[0.75rem] text-sm text-gray-600">
                    {`4 sources`}
                </span>
            </div>
        </div>
    </div>
    <div className="px-6 pb-6 text-sm">
        {longDummyText}
    </div>
    </>
}