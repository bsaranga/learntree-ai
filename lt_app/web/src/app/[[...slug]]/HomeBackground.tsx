'use client'
import React, { useEffect, useRef, useState } from "react";
import { ForceGraph2D } from "react-force-graph"

const dataset = {
  "nodes": [
    { "id": 1 }, { "id": 2 }, { "id": 3 }, { "id": 4 }, { "id": 5 },
    { "id": 6 }, { "id": 7 }, { "id": 8 }, { "id": 9 }, { "id": 10 },
    { "id": 11 }, { "id": 12 }, { "id": 13 }, { "id": 14 }, { "id": 15 },
    { "id": 16 }, { "id": 17 }, { "id": 18 }, { "id": 19 }, { "id": 20 },
    { "id": 21 }, { "id": 22 }, { "id": 23 }, { "id": 24 }, { "id": 25 },
    { "id": 26 }, { "id": 27 }, { "id": 28 }, { "id": 29 }, { "id": 30 },
    { "id": 31 }, { "id": 32 }, { "id": 33 }, { "id": 34 }, { "id": 35 },
    { "id": 36 }, { "id": 37 }, { "id": 38 }, { "id": 39 }, { "id": 40 },
    { "id": 41 }, { "id": 42 }, { "id": 43 }, { "id": 44 }, { "id": 45 },
    { "id": 46 }, { "id": 47 }, { "id": 48 }, { "id": 49 }, { "id": 50 },
    { "id": 51 }, { "id": 52 }, { "id": 53 }, { "id": 54 }, { "id": 55 },
    { "id": 56 }, { "id": 57 }, { "id": 58 }, { "id": 59 }, { "id": 60 },
    { "id": 61 }, { "id": 62 }, { "id": 63 }, { "id": 64 }, { "id": 65 },
    { "id": 66 }, { "id": 67 }, { "id": 68 }, { "id": 69 }, { "id": 70 },
    { "id": 71 }, { "id": 72 }, { "id": 73 }, { "id": 74 }, { "id": 75 },
    { "id": 76 }, { "id": 77 }, { "id": 78 }, { "id": 79 }, { "id": 80 },
    { "id": 81 }, { "id": 82 }, { "id": 83 }, { "id": 84 }, { "id": 85 },
    { "id": 86 }, { "id": 87 }, { "id": 88 }, { "id": 89 }, { "id": 90 },
    { "id": 91 }, { "id": 92 }, { "id": 93 }, { "id": 94 }, { "id": 95 },
    { "id": 96 }, { "id": 97 }, { "id": 98 }, { "id": 99 }, { "id": 100 }
  ]
}

function generateRandomLinks(dataset: any, numLinks: number) {
  const nodes = dataset.nodes.map(node => node.id);
  const links = new Set();

  while (links.size < numLinks) {
    const source = nodes[Math.floor(Math.random() * nodes.length)];
    const target = nodes[Math.floor(Math.random() * nodes.length)];
    
    if (source !== target) {
      const link = { source, target };
      const reverseLink = { source: target, target: source };

      // Ensure no duplicate or reverse links
      if (![...links].some(l => (l.source === link.source && l.target === link.target) ||
                                (l.source === link.target && l.target === link.source))) {
        links.add(link);
      }
    }
  }

  return [...links];
}

export default function HomeBackground() {
  const graphRef = useRef<any>(null);
  const [dims, setDims] = useState({ width: 0, height: 0 });
  
  useEffect(() => {
    const rect = document.getElementById('reduced_container')?.getBoundingClientRect();
    const width = rect!.width;
    const height = rect!.height;
    setDims({ width, height });
    graphRef.current.d3Force('charge').strength(-95);
  }, []);

  return <div className="opacity-20">
    <ForceGraph2D width={dims.width} height={dims.height} ref={graphRef} graphData={
      {
        nodes: dataset.nodes,
        links: generateRandomLinks(dataset, 100)
      }
    } />
  </div>
}