<script setup lang="ts">
import * as vNG from 'v-network-graph';
import { ForceLayout, type ForceNodeDatum, type ForceEdgeDatum } from 'v-network-graph/lib/force-layout'
import { stringArrayParser } from '@/parsers/topicParser';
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
  
  getTopics(topic.value, field.value);
}

async function getTopics(topic: string, field: string) {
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
    console.log(topic)
    const key = uuidv4();
    nodes[key] = { name: topic }
    edges[`edge_${key}`] = { source: activeNode.value!, target: key}
  }
  
  reader.releaseLock();
  console.log('Lock released...')
}

function initialized() {
  return Object.keys(nodes).includes('root');
}

function addCentralNode() {
  nodes['root'] = { name: topic.value }
}

function setActiveNode(nodeKey: string) {
  activeNode.value = nodeKey;
}

const nodes = reactive<vNG.Nodes>({})

const edges = reactive<vNG.Edges>({})

const eventHandlers: vNG.EventHandlers = {
  "node:click": ({node}) => {
    const topic = nodes[node].name;
    setActiveNode(node);
    if (topic != null) {
      getTopics(topic, field.value)
    } else throw new Error("Topic is null.")
  }
}

const graphConfig = reactive(vNG.defineConfigs({
  view: {
    scalingObjects: true,
    layoutHandler: new ForceLayout({
      positionFixedByDrag: false,
      positionFixedByClickWithAltKey: true,
      createSimulation: (d3, nodes, edges) => {
        const forceLink = d3.forceLink<ForceNodeDatum, ForceEdgeDatum>(edges).id((d: any) => d.id);
        return d3
          .forceSimulation(nodes)
          .alphaDecay(0.03)
          .force("edge", forceLink.distance(40).strength(0.5))
          .force("charge", d3.forceManyBody().strength(-1000))
          //.force("center", d3.forceCenter().strength(0.01))
          .alphaMin(0.0001);
      },
    })
  },
  node: {
    normal: {
      radius: 7
    }
  }
}))

function getNodeCount() {
  const count = Object.keys(nodes).length;
  console.log(`Node count: ${count}`);
}

function getEdgeCount() {
  const count = Object.keys(edges).length;
  console.log(`Edge count: ${count}`);
}
</script>

<template>
    <div class="mx-4 flex flex-col justify-between gap-2">
        <div class="flex gap-2 px-72">
            <Input v-model:value="topic" placeholder="Topic"/>
            <Input v-model:value="field" placeholder="Field"/>
            <Button type="primary" @click="explore" :disabled="initialized()">Explore</Button>
        </div>
        <VNetworkGraph
          class="border-2 w-full h-[600px] rounded-md"
          :nodes="nodes"
          :edges="edges"
          :configs="graphConfig"
          :event-handlers="eventHandlers"
        />
        <Button type="primary" @click="getNodeCount">Get Node Count</Button>
        <Button type="primary" @click="getEdgeCount">Get Edge Count</Button>
    </div>
</template>