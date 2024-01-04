import { useEffect, useState } from "react"
import { v4 as uuidv4 } from 'uuid';
import { stringArrayParser } from "./parsers/topicParser";
import { ForceGraph2D } from "react-force-graph";

// @ts-expect-error This is a javascript library without a typescript definition file
import hashes from 'jshashes'
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import useStore from "./store";

interface NodeShape {
  id: string,
  [props: string]: unknown
}

interface LinkShape {
  source: string | number,
  target: string | number
}

interface GraphShape {
  width: number,
  height: number,
}

function App() {

  const bears = useStore(state => state.bears);

  const sha256 = new hashes.SHA256;
  console.log(sha256.hex('learntree'))

  const [topic, setTopic] = useState('atoms');
  const [field, setField] = useState('physics');
  const [graphVisible, setGraphVisible] = useState(false);
  const [graphShape, setGraphShape] = useState<GraphShape>({ width: 0, height: 0 });

  const [activeNode, setActiveNode] = useState<NodeShape | null>(null);
  const [nodes, setNodes] = useState<NodeShape[]>([]);
  const [links, setLinks] = useState<LinkShape[]>([]);

  function canvasCustomizer(node: NodeShape, ctx: CanvasRenderingContext2D, scale: number) {
  
    ctx.imageSmoothingQuality = "high";
  
    // Circle
    const circle = new Path2D();
    const radius = (2.5)/(Math.sqrt(scale));
    
    (node as NodeShape).radius = radius;
  
    circle.arc(node.x as number, node.y as number, radius, 0, 2*Math.PI, false);
    ctx.fillStyle = "#f03d3d"
    ctx.fill(circle);
    
    // Text
    ctx.fillStyle = `rgba(0,0,0,${1 - (0.4/(Math.pow(scale,2)))})`;
    const fontSize = 8;
    ctx.font = `${fontSize/(1.2*Math.sqrt(scale))}px Sans-Serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "ideographic";
    ctx.fillText(`${(node as NodeShape).name}`, node.x as number, node.y as number - 2);
  }

  async function getTopics(topic: string, field: string, _activeNode: NodeShape|null) {

    console.log(`Current active node is: ${_activeNode?.name}`)

    if (nodes.length === 0) {
      _activeNode = addRootNode(topic);
      setActiveNode(_activeNode);
    }
    
    const response = await fetch('/gpt/topics/stream', {
      method: "POST",
      body: JSON.stringify({
      "input": {
        "topic": topic,
        "field": field
      }})
    })
  
    const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader()
  
    for await (const topic of stringArrayParser(reader)) {
      const node = {id: uuidv4(), name: topic};
      console.log(node)
      addNodes(node)
      addLink(node.id, _activeNode!.id)
    }
    
    reader.releaseLock();
    console.log('Lock released...')
  }

  function addRootNode(name: string) {
    const rootNode = {id: 'root', name: name};
    setNodes(n => [...n, rootNode])
    return rootNode;
  }

  function addNodes(node: NodeShape) {
    setNodes(n => [...n, node])
  }

  function addLink(target: string, activeNodeId: string) {
    setLinks(l => [...l, { source: activeNodeId, target: target}])
  }

  function nodeClickHandler(node: NodeShape) {
    setActiveNode(node);
    getTopics(node.name as string, field, node);
  }

  function viewState() {
    console.log(nodes)
    console.log(links)
    console.log(activeNode)
  }

  console.log('rendered...')

  useEffect(() => {
    function panelResizeHandler(payload: any) {
      if (!graphVisible) {
        setGraphVisible(true);
        setGraphShape({
          width: payload.detail.width,
          height: payload.detail.height,
        })
      } else setGraphShape({
        width: payload.detail.width,
        height: payload.detail.height,
      })
    }

    function deviceResizeHandler(payload: any) {
      if (graphVisible) {
        setGraphShape({
          width: payload.detail.width,
          height: payload.detail.height,
        })
      }
    }

    document.addEventListener('graphContainerRendered', panelResizeHandler);
    document.addEventListener("graphContainerDeviceResize", deviceResizeHandler);

    return () => {
      document.removeEventListener('graphContainerRendered', panelResizeHandler);
      document.removeEventListener("graphContainerDeviceResize", deviceResizeHandler);
    }
  })

  return (
    <div id="viewRoot" className="border-2 p-2 flex flex-col h-screen">
      <div className="flex gap-2">
        <input value={topic} onChange={e => setTopic(e.target.value)} className="border-2 h-7 rounded-md" placeholder="topic"/>
        <input value={field} onChange={e => setField(e.target.value)} className="border-2 h-7 rounded-md" placeholder="field"/>
        <button className="px-4 py-2 rounded-md" onClick={() => getTopics(topic, field, { id: 'root', name: topic })}>Go</button>
        <button className="px-4 py-2 rounded-md" onClick={viewState}>View State</button>
        <button className="px-4 py-2 rounded-md" onClick={useStore((state) => state.increasePopulation)}>Increase Bear Count</button>
        <button className="px-4 py-2 rounded-md" onClick={useStore((state) => state.removeAllBears)}>Reset Bear Count</button>
        <div className="text-lg font-semibold">Bears: {bears}</div>
      </div>
      <PanelGroup direction="horizontal" className="flex-1">
        <Panel id="graphContainer" className="__graphContainer bg-slate-500">
          { graphVisible &&
            <ForceGraph2D 
              width={graphShape.width} 
              height={graphShape.height}
              backgroundColor="#e5e7eb" 
              onNodeClick={ nodeClickHandler } 
              nodeCanvasObject={ canvasCustomizer }
              graphData={{ nodes: nodes, links: links }}/>}
        </Panel>
        <PanelResizeHandle className="w-[5px] bg-slate-200"/>
        <Panel minSize={30} defaultSize={30}>
          <div className="bg-slate-500"></div>
        </Panel>
      </PanelGroup>
    </div>
  )
}

export default App
