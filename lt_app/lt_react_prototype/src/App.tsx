import { useState } from "react"
import { v4 as uuidv4 } from 'uuid';
import { stringArrayParser } from "./parsers/topicParser";
import { ForceGraph2D } from "react-force-graph";

interface NodeShape {
  id: string,
  [props: string]: unknown
}

interface LinkShape {
  source: string | number,
  target: string | number
}

function App() {
  const [topic, setTopic] = useState('atoms');
  const [field, setField] = useState('physics');

  const [activeNode, setActiveNode] = useState<NodeShape | null>(null);
  const [nodes, setNodes] = useState<NodeShape[]>([]);
  const [links, setLinks] = useState<LinkShape[]>([]);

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

  return (
    <div className="border-2 h-screen p-2">
      <div className="flex gap-2">
        <input value={topic} onChange={e => setTopic(e.target.value)} className="border-2 h-7 rounded-md" placeholder="topic"/>
        <input value={field} onChange={e => setField(e.target.value)} className="border-2 h-7 rounded-md" placeholder="field"/>
        <button className="px-4 py-2 rounded-md" onClick={() => getTopics(topic, field, { id: 'root', name: topic })}>Go</button>
      </div>
      <ForceGraph2D width={800} height={600} onNodeClick={nodeClickHandler} graphData={{nodes: nodes, links: links}}/>
      <button className="px-4 py-2 rounded-md" onClick={viewState}>View State</button>
    </div>
  )
}

export default App
