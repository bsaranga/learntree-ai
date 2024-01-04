import { useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from 'uuid';
import { ForceGraph2D } from "react-force-graph";
import { GraphShape, LinkShape, NodeShape } from "../../types/GraphTypes";
import { stringArrayParser } from "../../parsers/topicParser";
import useStore from "../../store";
import GraphSubject from "../../GraphSubject";

export default function Graph() {

    const ref = useRef<any|null>(null);

    GraphSubject.subscribe(() => getTopics(topic, field, { id: 'root', name: topic }));

    const topic = useStore(state => state.topic);
    const field = useStore(state => state.field);

    const [graphVisible, setGraphVisible] = useState(false);
    const [graphShape, setGraphShape] = useState<GraphShape>({ width: 0, height: 0 });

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
        getTopics(node.name as string, field, node);
    }

    useEffect(() => {
    function panelResizeHandler(payload: Event) {
        if (!graphVisible) {
        setGraphVisible(true);
        setGraphShape({
            width: ((payload as CustomEvent).detail as GraphShape).width,
            height: ((payload as CustomEvent).detail as GraphShape).height,
        })
        } else setGraphShape({
        width: ((payload as CustomEvent).detail as GraphShape).width,
        height: ((payload as CustomEvent).detail as GraphShape).height,
        })
    }

    function deviceResizeHandler(payload: Event) {
        if (graphVisible) {
        setGraphShape({
            width: ((payload as CustomEvent).detail as GraphShape).width,
            height: ((payload as CustomEvent).detail as GraphShape).height,
        })
        }
    }

    document.addEventListener('graphContainerResize', panelResizeHandler);
    document.addEventListener("graphContainerDeviceResize", deviceResizeHandler);

    return () => {
        document.removeEventListener('graphContainerResize', panelResizeHandler);
        document.removeEventListener("graphContainerDeviceResize", deviceResizeHandler);
    }
    })
    console.log('graph rendered')
    return(
        <>
        { graphVisible &&
            <ForceGraph2D
              ref={ref}
              width={graphShape.width} 
              height={graphShape.height}
              backgroundColor="#e5e7eb" 
              onNodeClick={ nodeClickHandler } 
              nodeCanvasObject={ canvasCustomizer }
              graphData={{ nodes: nodes, links: links }}/> }
        </>
    )
}