<script setup lang="ts">
import * as vNG from 'v-network-graph';
import { ForceLayout, type ForceNodeDatum, type ForceEdgeDatum } from 'v-network-graph/lib/force-layout'
import topicParser from '@/parsers/topicParser';
import { Input, Button } from 'ant-design-vue';
import { reactive, ref } from 'vue';
import { VNetworkGraph } from 'v-network-graph';
import { v4 as uuidv4 } from 'uuid';

const topic = ref('atoms');
const field = ref('physics');
const activeNode = ref<string|null>(null);

async function explore() {
  if (!initialized()) {
    addCentralNode();
    setActiveNode('root');
  }
  const response = await fetch('/gpt/topics/stream', {
    method: "POST",
    body: JSON.stringify({
    "input": {
      "topic": topic.value,
      "field": field.value
    }})
  })

  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader()

  for await (const topic of topicParser(reader)) {
    const topics: any[] = topic.topics;
    console.log(topics.map(t => {
      return {[uuidv4()]: t}
    }))
  }
  
  reader.releaseLock();
  console.log('Lock released...')
}

function initialized() {
  return Object.keys(nodes.value).includes('root');
}

function addCentralNode() {
  nodes.value['root'] = { name: topic.value }
}

function setActiveNode(nodeKey: string) {
  activeNode.value = nodeKey;
}

const nodes = ref<vNG.Nodes>({
  node1: { name: "Node 1" },
  node2: { name: "Node 2" },
  node3: { name: "Node 3" },
  node4: { name: "Node 4" },
})

const edges = ref({
  edge1: { source: "node1", target: "node2" },
  edge2: { source: "node2", target: "node3" },
  edge3: { source: "node3", target: "node4" },
})

const graphConfig = reactive(vNG.defineConfigs({
  view: {
    layoutHandler: new ForceLayout({
      positionFixedByDrag: false,
      positionFixedByClickWithAltKey: true,
      createSimulation: (d3, nodes, edges) => {
        const forceLink = d3.forceLink<ForceNodeDatum, ForceEdgeDatum>(edges).id((d: any) => d.id);
        return d3
          .forceSimulation(nodes)
          .force("edge", forceLink.distance(40).strength(0.5))
          .force("charge", d3.forceManyBody().strength(-800))
          .force("center", d3.forceCenter().strength(0.05))
          .alphaMin(0.001);
      }
    })
  }
}))
</script>

<template>
    <div class="mx-4 flex flex-col justify-between gap-2">
        <div class="flex gap-2 px-72">
            <Input v-model:value="topic" placeholder="Topic"/>
            <Input v-model:value="field" placeholder="Field"/>
            <Button type="primary" @click="explore" :disabled="initialized()">Explore</Button>
        </div>
        <VNetworkGraph
          class="border-2 w-[800px] h-[600px] rounded-md"
          :nodes="nodes"
          :edges="edges"
          :configs="graphConfig"
        />
    </div>
</template>