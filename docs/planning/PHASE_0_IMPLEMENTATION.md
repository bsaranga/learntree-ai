# Phase 0: Foundation Implementation Guide

> Technical specifications for completing the critical pending features before new development.

---

## Overview

These four features must be completed to deliver the core value proposition. They are listed in dependency order.

| # | Feature | Dependencies | Estimated Complexity |
|---|---------|--------------|----------------------|
| 1 | Chain-of-thought graph seeding | None | Medium |
| 2 | Per-graph RAG | Node embeddings | Medium |
| 3 | Chat with graph | Per-graph RAG | Medium |
| 4 | Web grounding for peek | Search API | Medium |

---

## Feature 1: Chain-of-Thought Graph Seeding

### Problem

Current `InitializeSubGraph` seeds only 5 root nodes. Users must manually expand each node multiple times to get a useful graph. This creates friction and delays the "aha moment."

### Goal

Seed 20-30 nodes automatically on graph creation with:
- Foundational concepts (roots)
- Strategic sub-concept expansion (not all roots, only relevant ones)
- Focused depth on the most query-relevant branch
- Cross-connections between seemingly unrelated concepts

User sees a usable, explorable, interconnected graph immediately.

### Current Flow

```
User prompt → ExtractKnowledgeGraphMetadata → InitializeSubGraph (5 roots) → Done
```

### Proposed Flow: Multi-Pass Reasoning Chain

A sequential, spaced, step-by-step approach where each pass builds on the previous with explicit LLM reasoning:

```
┌─────────────────────────────────────────────────────────────────────┐
│ PASS 1: Foundation                                                  │
│ Input: user_query, domain                                           │
│ Output: 5 root concepts                                             │
│ Prompt: "What are the foundational concepts someone must            │
│          understand to learn about {query} in {domain}?"            │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│ PASS 2: Strategic Expansion                                         │
│ Input: roots[], user_query                                          │
│ Output: expansion_plan { root: string, sub_concepts: string[] }[]   │
│ Prompt: "Given these foundational concepts, which 2-3 roots are     │
│          most critical for understanding {query}? For each chosen   │
│          root, what 3-4 sub-concepts should be added?"              │
│                                                                     │
│ Key: LLM selects WHICH roots to expand, not all                     │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│ PASS 3: Depth Focus                                                 │
│ Input: graph_summary, user_query                                    │
│ Output: depth_target + deeper_concepts[]                            │
│ Prompt: "Looking at this knowledge graph, which single concept      │
│          would benefit most from deeper exploration to help         │
│          answer {query}? Expand it with 3-5 deeper concepts."       │
│                                                                     │
│ Key: Prioritizes depth where it matters most for the user's query   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│ PASS 4: Cross-Connections                                           │
│ Input: graph_summary, user_query                                    │
│ Output: connections[] { source, target, relationship }              │
│ Prompt: "Examine this graph. Identify 2-4 non-obvious connections   │
│          between concepts that aren't directly linked but share     │
│          meaningful relationships. Explain each connection."        │
│                                                                     │
│ Key: Creates lateral links that make graph RAG powerful             │
└─────────────────────────────────────────────────────────────────────┘
```

### Why This Approach

| Advantage | Why It Matters |
|-----------|----------------|
| **Query-aligned growth** | Pass 3 explicitly asks "what best answers the user's query" - graph grows toward relevance |
| **Selective expansion** | "Not all roots" means LLM chooses which branches are worth exploring |
| **Cross-connections early** | Most graphs are trees; this creates lateral links from day one |
| **Explainable structure** | Each decision is reasoned - can surface to users ("I'm exploring X because...") |
| **Context accumulates** | Each pass has more information, making subsequent decisions better informed |
| **Mirrors pedagogy** | This is how good teachers work: foundations → identify what matters → show connections |

### Example Output

For query: **"How do neural networks learn?"**

```
Pass 1 (Roots):
  • Neural Networks
  • Machine Learning
  • Gradient Descent
  • Backpropagation
  • Loss Functions

Pass 2 (Strategic Expansion - chooses 2-3 roots):
  • Neural Networks → [Neurons, Layers, Activation Functions, Weights]
  • Backpropagation → [Chain Rule, Error Signal, Weight Updates]
  (Skips: Machine Learning, Gradient Descent, Loss Functions - less critical for "how they learn")

Pass 3 (Depth Focus):
  • Chosen: "Backpropagation" (most directly answers "how do they learn")
  • Deeper: [Forward Pass, Backward Pass, Vanishing Gradients, Learning Rate]

Pass 4 (Cross-Connections):
  • Activation Functions ↔ Vanishing Gradients
    "Certain activation functions like sigmoid cause vanishing gradients in deep networks"
  • Loss Functions ↔ Error Signal
    "The loss function defines what 'error' means for the network to learn from"
  • Learning Rate ↔ Gradient Descent
    "Learning rate controls the step size when descending the loss landscape"

Final graph: ~22 nodes, meaningful structure, cross-linked
```

### BAML Implementation

Create new file: `/llm_service/baml_src/graph_seeding.baml`

```baml
// ============================================================================
// PASS 1: Generate Foundational Concepts
// ============================================================================

function GenerateFoundationalConcepts(
    user_query: string,
    domain: string
) -> string[] {
    client GPTOSS20b
    prompt #"
        A user wants to learn: "{{ user_query }}"
        Domain: {{ domain }}

        What are the 5 foundational concepts someone must understand
        to truly grasp this topic? These should be the essential
        building blocks - not too specific, not too broad.

        Return exactly 5 concept names as a JSON array of strings.
    "#
}

// ============================================================================
// PASS 2: Plan Strategic Expansion
// ============================================================================

function PlanStrategicExpansion(
    roots: string[],
    user_query: string
) -> ExpansionPlan[] {
    client GPTOSS20b
    prompt #"
        Foundational concepts: {{ roots }}
        User's learning goal: "{{ user_query }}"

        Which 2-3 of these roots are MOST critical for the user's
        specific learning goal? For each chosen root, list 3-4
        sub-concepts that should be explored.

        Think strategically:
        - Not every root needs expansion
        - Focus on what serves the user's query best
        - Sub-concepts should be specific and actionable

        Return as JSON array: [{ "root": "concept name", "sub_concepts": ["a", "b", "c"] }]
    "#
}

class ExpansionPlan {
    root: string
    sub_concepts: string[]
}

// ============================================================================
// PASS 3: Identify Depth Target
// ============================================================================

function IdentifyDepthTarget(
    graph_summary: string,
    user_query: string
) -> DepthExpansion {
    client GPTOSS20b
    prompt #"
        Current knowledge graph:
        {{ graph_summary }}

        User's learning goal: "{{ user_query }}"

        Looking at this graph, which single concept would benefit most
        from deeper exploration to help answer the user's question?

        Choose the concept that:
        - Most directly addresses the user's query
        - Would unlock deeper understanding
        - Has room for meaningful sub-concepts

        Provide 3-5 deeper sub-concepts for that chosen concept.

        Return as JSON:
        {
            "target_concept": "the concept to expand",
            "deeper_concepts": ["sub1", "sub2", "sub3"],
            "reasoning": "brief explanation of why this concept was chosen"
        }
    "#
}

class DepthExpansion {
    target_concept: string
    deeper_concepts: string[]
    reasoning: string
}

// ============================================================================
// PASS 4: Identify Cross-Connections
// ============================================================================

function IdentifyCrossConnections(
    graph_summary: string,
    user_query: string
) -> CrossConnection[] {
    client GPTOSS20b
    prompt #"
        Knowledge graph:
        {{ graph_summary }}

        User's learning goal: "{{ user_query }}"

        Identify 2-4 meaningful connections between concepts that
        aren't already directly linked (not parent-child relationships).

        Look for:
        - Cause-effect relationships
        - Shared underlying principles
        - Complementary ideas that illuminate each other
        - Common misconceptions that link concepts
        - Practical applications that bridge concepts

        Return as JSON array:
        [
            {
                "source": "concept A",
                "target": "concept B",
                "relationship": "1-2 sentence explanation of how they connect"
            }
        ]
    "#
}

class CrossConnection {
    source: string
    target: string
    relationship: string  // This becomes edge metadata for RAG and display
}
```

### Python Service Implementation

Modify `/llm_service/app/services/knowledge_graph_service.py`:

```python
from baml_client import b
from typing import AsyncGenerator

class KnowledgeGraphService:
    """Service for knowledge graph operations."""

    async def initialize_knowledge_graph_deep(
        self,
        kg_id: str,
        user_query: str,
        domain: str,
        field_tags: list[str]
    ) -> AsyncGenerator[SeedingProgressChunk, None]:
        """
        Multi-pass chain-of-thought graph seeding.

        Yields progress updates and graph chunks for real-time streaming.
        """
        graph_state = GraphBuildState(kg_id=kg_id)

        # ================================================================
        # PASS 1: Generate foundational concepts
        # ================================================================
        yield SeedingProgressChunk(
            pass_number=1,
            pass_name="Foundation",
            status="in_progress",
            message="Identifying foundational concepts..."
        )

        roots = await b.GenerateFoundationalConcepts(
            user_query=user_query,
            domain=domain
        )

        # Create root nodes
        for concept_name in roots:
            node = self._create_node(concept_name, node_type="root")
            graph_state.add_node(node)
            yield SeedingProgressChunk(
                pass_number=1,
                pass_name="Foundation",
                status="in_progress",
                node=node,
                message=f"Added root: {concept_name}"
            )

        yield SeedingProgressChunk(
            pass_number=1,
            pass_name="Foundation",
            status="complete",
            message=f"Created {len(roots)} foundational concepts"
        )

        # ================================================================
        # PASS 2: Strategic expansion
        # ================================================================
        yield SeedingProgressChunk(
            pass_number=2,
            pass_name="Strategic Expansion",
            status="in_progress",
            message="Determining which concepts to expand..."
        )

        expansion_plans = await b.PlanStrategicExpansion(
            roots=roots,
            user_query=user_query
        )

        for plan in expansion_plans:
            parent_node = graph_state.get_node_by_name(plan.root)
            if not parent_node:
                continue

            # Update parent type to hub
            parent_node.data.type = "hub"

            for sub_concept in plan.sub_concepts:
                child_node = self._create_node(sub_concept, node_type="leaf")
                edge = self._create_edge(parent_node.id, child_node.id)

                graph_state.add_node(child_node)
                graph_state.add_edge(edge)

                yield SeedingProgressChunk(
                    pass_number=2,
                    pass_name="Strategic Expansion",
                    status="in_progress",
                    node=child_node,
                    edge=edge,
                    message=f"Expanding {plan.root} → {sub_concept}"
                )

        yield SeedingProgressChunk(
            pass_number=2,
            pass_name="Strategic Expansion",
            status="complete",
            message=f"Expanded {len(expansion_plans)} key concepts"
        )

        # ================================================================
        # PASS 3: Depth focus
        # ================================================================
        yield SeedingProgressChunk(
            pass_number=3,
            pass_name="Depth Focus",
            status="in_progress",
            message="Identifying where to go deeper..."
        )

        graph_summary = self._summarize_graph_for_llm(graph_state)

        depth_expansion = await b.IdentifyDepthTarget(
            graph_summary=graph_summary,
            user_query=user_query
        )

        target_node = graph_state.get_node_by_name(depth_expansion.target_concept)
        if target_node:
            target_node.data.type = "hub"

            for deeper_concept in depth_expansion.deeper_concepts:
                child_node = self._create_node(deeper_concept, node_type="leaf")
                edge = self._create_edge(target_node.id, child_node.id)

                graph_state.add_node(child_node)
                graph_state.add_edge(edge)

                yield SeedingProgressChunk(
                    pass_number=3,
                    pass_name="Depth Focus",
                    status="in_progress",
                    node=child_node,
                    edge=edge,
                    message=f"Going deeper: {depth_expansion.target_concept} → {deeper_concept}"
                )

        yield SeedingProgressChunk(
            pass_number=3,
            pass_name="Depth Focus",
            status="complete",
            message=f"Added depth to {depth_expansion.target_concept}: {depth_expansion.reasoning}"
        )

        # ================================================================
        # PASS 4: Cross-connections
        # ================================================================
        yield SeedingProgressChunk(
            pass_number=4,
            pass_name="Cross-Connections",
            status="in_progress",
            message="Discovering hidden connections..."
        )

        graph_summary = self._summarize_graph_for_llm(graph_state)

        connections = await b.IdentifyCrossConnections(
            graph_summary=graph_summary,
            user_query=user_query
        )

        for conn in connections:
            source_node = graph_state.get_node_by_name(conn.source)
            target_node = graph_state.get_node_by_name(conn.target)

            if source_node and target_node:
                # Create edge with relationship metadata
                edge = self._create_edge(
                    source_node.id,
                    target_node.id,
                    edge_data={"relationship": conn.relationship}
                )

                # Avoid duplicate edges
                if not graph_state.has_edge(source_node.id, target_node.id):
                    graph_state.add_edge(edge)

                    yield SeedingProgressChunk(
                        pass_number=4,
                        pass_name="Cross-Connections",
                        status="in_progress",
                        edge=edge,
                        message=f"Connected: {conn.source} ↔ {conn.target}"
                    )

        yield SeedingProgressChunk(
            pass_number=4,
            pass_name="Cross-Connections",
            status="complete",
            message=f"Added {len(connections)} cross-connections"
        )

        # ================================================================
        # Persist to database
        # ================================================================
        await self._persist_graph_state(kg_id, graph_state)

        yield SeedingProgressChunk(
            pass_number=4,
            pass_name="Complete",
            status="complete",
            message=f"Knowledge graph ready: {len(graph_state.nodes)} concepts, {len(graph_state.edges)} connections"
        )

    def _summarize_graph_for_llm(self, graph_state: GraphBuildState) -> str:
        """Create a concise, readable summary for LLM context."""
        lines = [f"Current graph has {len(graph_state.nodes)} concepts:"]
        lines.append("")

        # Group by parent-child relationships
        for node in graph_state.nodes:
            children = graph_state.get_children(node.id)
            if children:
                child_names = [c.name for c in children]
                lines.append(f"• {node.name} → [{', '.join(child_names)}]")
            else:
                # Only show leaf nodes that aren't children of other nodes
                if not graph_state.has_parent(node.id):
                    lines.append(f"• {node.name}")

        return "\n".join(lines)


class GraphBuildState:
    """In-memory state during graph building."""

    def __init__(self, kg_id: str):
        self.kg_id = kg_id
        self.nodes: list[ConceptNode] = []
        self.edges: list[ConceptEdge] = []
        self._node_index: dict[str, ConceptNode] = {}  # id -> node
        self._name_index: dict[str, ConceptNode] = {}  # lowercase name -> node
        self._edge_set: set[tuple[str, str]] = set()   # (source_id, target_id)

    def add_node(self, node: ConceptNode):
        self.nodes.append(node)
        self._node_index[node.id] = node
        self._name_index[node.name.lower()] = node

    def add_edge(self, edge: ConceptEdge):
        self.edges.append(edge)
        self._edge_set.add((edge.source, edge.target))

    def get_node_by_name(self, name: str) -> Optional[ConceptNode]:
        return self._name_index.get(name.lower())

    def has_edge(self, source_id: str, target_id: str) -> bool:
        return (source_id, target_id) in self._edge_set

    def get_children(self, node_id: str) -> list[ConceptNode]:
        child_ids = [e.target for e in self.edges if e.source == node_id]
        return [self._node_index[cid] for cid in child_ids if cid in self._node_index]

    def has_parent(self, node_id: str) -> bool:
        return any(e.target == node_id for e in self.edges)


class SeedingProgressChunk(BaseModel):
    """Progress update during graph seeding."""
    pass_number: int
    pass_name: str
    status: str  # "in_progress" | "complete"
    message: str
    node: Optional[ConceptNode] = None
    edge: Optional[ConceptEdge] = None
```

### API Endpoint

```python
# /llm_service/app/routes/knowledge_graph_routes.py

@router.get("/initialize-deep/{kg_id}")
async def initialize_knowledge_graph_deep(
    kg_id: str,
    user_query: str = Query(...),
    domain: str = Query(...)
):
    """
    Multi-pass chain-of-thought graph seeding.

    Streams progress updates and graph chunks in real-time.
    """
    async def stream():
        async for chunk in kg_service.initialize_knowledge_graph_deep(
            kg_id=kg_id,
            user_query=user_query,
            domain=domain,
            field_tags=[]  # Can be populated from metadata
        ):
            yield chunk.model_dump_json() + "\n"

    return StreamingResponse(
        stream(),
        media_type="application/x-ndjson"
    )
```

### Frontend Streaming UX

Show users what's happening at each pass:

```typescript
// Component for showing seeding progress
interface SeedingProgressProps {
  chunks: SeedingProgressChunk[]
}

function SeedingProgress({ chunks }: SeedingProgressProps) {
  const passes = [
    { number: 1, name: "Foundation", description: "Identifying core concepts" },
    { number: 2, name: "Strategic Expansion", description: "Expanding key areas" },
    { number: 3, name: "Depth Focus", description: "Going deeper where it matters" },
    { number: 4, name: "Cross-Connections", description: "Discovering hidden links" }
  ]

  const currentPass = chunks[chunks.length - 1]?.pass_number || 0
  const currentStatus = chunks[chunks.length - 1]?.status || "pending"

  return (
    <div className="seeding-progress">
      <h3>Building your knowledge graph...</h3>

      {passes.map(pass => {
        const isComplete = currentPass > pass.number ||
          (currentPass === pass.number && currentStatus === "complete")
        const isActive = currentPass === pass.number && currentStatus === "in_progress"

        return (
          <div key={pass.number} className={`pass ${isComplete ? 'complete' : ''} ${isActive ? 'active' : ''}`}>
            <span className="icon">
              {isComplete ? '✓' : isActive ? '◐' : '○'}
            </span>
            <div className="pass-info">
              <span className="name">{pass.name}</span>
              <span className="description">{pass.description}</span>
              {isActive && (
                <span className="current-action">
                  {chunks[chunks.length - 1]?.message}
                </span>
              )}
            </div>
          </div>
        )
      })}

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${(currentPass / 4) * 100}%` }}
        />
      </div>
    </div>
  )
}
```

### Edge Metadata for Cross-Connections

Cross-connection edges include relationship metadata that's valuable for:

1. **Edge Peek**: Display relationship without additional LLM call
2. **RAG Context**: Include relationship explanations when traversing graph
3. **Visualization**: Show relationship on hover

```typescript
interface EdgeData {
  timestamp: string
  relationship?: string  // Present for cross-connections
}

// In visualization, show relationship on hover
function EdgeTooltip({ edge }: { edge: ConceptEdge }) {
  if (edge.data.relationship) {
    return (
      <div className="edge-tooltip">
        <strong>{getNodeName(edge.source)} ↔ {getNodeName(edge.target)}</strong>
        <p>{edge.data.relationship}</p>
      </div>
    )
  }
  return null
}
```

### Testing

```python
import pytest

@pytest.mark.asyncio
async def test_deep_seeding_produces_structured_graph():
    """Test that multi-pass seeding creates a well-structured graph."""
    chunks = []
    async for chunk in kg_service.initialize_knowledge_graph_deep(
        kg_id="test-123",
        user_query="How do neural networks learn?",
        domain="Machine Learning",
        field_tags=["AI", "Deep Learning"]
    ):
        chunks.append(chunk)

    # Verify all 4 passes completed
    completed_passes = [c for c in chunks if c.status == "complete"]
    assert len(completed_passes) == 4

    # Verify node count (20-30 expected)
    nodes = [c for c in chunks if c.node]
    assert 20 <= len(nodes) <= 35

    # Verify cross-connections exist
    cross_edges = [c for c in chunks if c.edge and c.edge.data.get("relationship")]
    assert len(cross_edges) >= 2

@pytest.mark.asyncio
async def test_selective_expansion():
    """Test that Pass 2 expands only 2-3 roots, not all."""
    chunks = []
    async for chunk in kg_service.initialize_knowledge_graph_deep(
        kg_id="test-456",
        user_query="What is photosynthesis?",
        domain="Biology",
        field_tags=["Science"]
    ):
        chunks.append(chunk)

    # Count roots that were expanded (became hubs)
    pass_2_chunks = [c for c in chunks if c.pass_number == 2 and c.node]
    expanded_roots = set()
    for chunk in pass_2_chunks:
        if chunk.edge:
            expanded_roots.add(chunk.edge.source)

    # Should be 2-3, not all 5
    assert 2 <= len(expanded_roots) <= 3

@pytest.mark.asyncio
async def test_depth_focus_reasoning():
    """Test that Pass 3 provides reasoning for depth target."""
    chunks = []
    async for chunk in kg_service.initialize_knowledge_graph_deep(...):
        chunks.append(chunk)

    pass_3_complete = next(
        c for c in chunks
        if c.pass_number == 3 and c.status == "complete"
    )

    # Reasoning should be included in the completion message
    assert "because" in pass_3_complete.message.lower() or len(pass_3_complete.message) > 50
```

### Performance Considerations

| Concern | Mitigation |
|---------|------------|
| **4 sequential LLM calls** | Stream each pass so user sees progress; total ~15-25s is acceptable |
| **Token cost** | Graph summary is compact (~500 tokens); use cheaper model for Pass 1-2 if needed |
| **Context limits** | At seed time graph is small (~30 nodes); summary stays under 1K tokens |
| **Failure recovery** | If any pass fails, persist partial state and allow retry from that pass |

### Configuration

```python
# /llm_service/app/core/config.py

class SeedingConfig(BaseSettings):
    # Pass 1: Foundation
    num_root_concepts: int = 5

    # Pass 2: Strategic Expansion
    max_roots_to_expand: int = 3
    sub_concepts_per_root: int = 4

    # Pass 3: Depth Focus
    deeper_concepts_count: int = 4

    # Pass 4: Cross-Connections
    min_cross_connections: int = 2
    max_cross_connections: int = 4
```

---

## Feature 2: Per-Graph RAG Implementation

### Problem

Users cannot query their knowledge graph. The chat panel exists but has no backend intelligence.

### Goal

Enable natural language queries against a specific graph. Return contextually relevant answers using the graph's concepts as retrieval context.

### Architecture

```
User Query: "What is the relationship between neurons and learning?"
    ↓
Generate query embedding
    ↓
Vector search across graph's node embeddings
    ↓
Retrieve top-k relevant nodes (k=5-10)
    ↓
Build context from nodes + their neighbors
    ↓
LLM generates answer with context
    ↓
Return answer + cited nodes
```

### Implementation Steps

#### Step 1: Add Embedding Generation

Add to node creation flow in `/llm_service/app/services/knowledge_graph_service.py`:

```python
from openai import AsyncOpenAI

class KnowledgeGraphService:
    def __init__(self):
        self.openai = AsyncOpenAI()

    async def generate_embedding(self, text: str) -> list[float]:
        """Generate embedding for a concept."""
        response = await self.openai.embeddings.create(
            model="text-embedding-3-small",
            input=text
        )
        return response.data[0].embedding
```

Modify node creation to include embedding:

```python
async def _create_node(self, concept_name: str, ...) -> ConceptNode:
    # Generate embedding for the concept
    embedding_text = f"{concept_name}"  # Can include description later
    embedding = await self.generate_embedding(embedding_text)

    node = ConceptNode(
        id=self._hash_concept(concept_name),
        name=concept_name,
        data=NodeData(
            name=concept_name,
            embedding=embedding,  # NEW FIELD
            ...
        )
    )
    return node
```

#### Step 2: Add Vector Storage

**Option A: PostgreSQL pgvector (Recommended)**

Add pgvector extension to existing PostgreSQL:

```sql
-- Migration
CREATE EXTENSION IF NOT EXISTS vector;

ALTER TABLE "KnowledgeGraphSubGraphNodeIndex"
ADD COLUMN "Embedding" vector(1536);  -- text-embedding-3-small dimension

CREATE INDEX idx_node_embedding
ON "KnowledgeGraphSubGraphNodeIndex"
USING ivfflat ("Embedding" vector_cosine_ops);
```

**Option B: In-Memory for MVP**

Store embeddings in the existing JSONB `NodeData` and compute similarity in Python:

```python
import numpy as np

def cosine_similarity(a: list[float], b: list[float]) -> float:
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))

async def search_nodes(
    self,
    query_embedding: list[float],
    nodes: list[ConceptNode],
    top_k: int = 5
) -> list[ConceptNode]:
    scored = [
        (node, cosine_similarity(query_embedding, node.data.embedding))
        for node in nodes
        if node.data.embedding
    ]
    scored.sort(key=lambda x: x[1], reverse=True)
    return [node for node, score in scored[:top_k]]
```

#### Step 3: Create RAG Service

New file: `/llm_service/app/services/rag_service.py`

```python
from baml_client import b

class RAGService:
    def __init__(
        self,
        kg_service: KnowledgeGraphService,
        kg_repository: KnowledgeGraphRepository
    ):
        self.kg_service = kg_service
        self.kg_repository = kg_repository

    async def query_graph(
        self,
        kg_id: str,
        user_query: str,
        top_k: int = 5
    ) -> AsyncGenerator[str, None]:
        """
        RAG query against a specific knowledge graph.
        """
        # 1. Get query embedding
        query_embedding = await self.kg_service.generate_embedding(user_query)

        # 2. Load graph nodes
        nodes = await self.kg_repository.get_all_nodes(kg_id)

        # 3. Vector search for relevant nodes
        relevant_nodes = await self._search_nodes(
            query_embedding,
            nodes,
            top_k
        )

        # 4. Expand context with neighbors
        context_nodes = await self._expand_context(kg_id, relevant_nodes)

        # 5. Build context string
        context = self._build_context_string(context_nodes)

        # 6. Generate answer with BAML
        async for chunk in b.stream.AnswerWithContext(
            query=user_query,
            context=context,
            graph_title=await self._get_graph_title(kg_id)
        ):
            yield chunk

    async def _expand_context(
        self,
        kg_id: str,
        nodes: list[ConceptNode]
    ) -> list[ConceptNode]:
        """Add 1-hop neighbors to provide relational context."""
        expanded = set(n.id for n in nodes)
        result = list(nodes)

        for node in nodes:
            neighbors = await self.kg_repository.get_neighbors(kg_id, node.id)
            for neighbor in neighbors:
                if neighbor.id not in expanded:
                    expanded.add(neighbor.id)
                    result.append(neighbor)

        return result

    def _build_context_string(self, nodes: list[ConceptNode]) -> str:
        """Format nodes as context for LLM."""
        lines = ["Relevant concepts from the knowledge graph:"]
        for node in nodes:
            desc = node.data.peek_description or "No description yet"
            lines.append(f"- {node.name}: {desc}")
        return "\n".join(lines)
```

#### Step 4: Add BAML Function for RAG

```baml
// baml_src/rag.baml

function AnswerWithContext(
    query: string,
    context: string,
    graph_title: string
) -> string {
    client GPTOSS20b
    prompt #"
        You are answering questions about a knowledge graph titled "{{ graph_title }}".

        Use ONLY the following context to answer. If the context doesn't contain
        enough information, say so honestly.

        Context:
        {{ context }}

        User question: {{ query }}

        Provide a clear, educational answer. Reference specific concepts from
        the context when relevant.
    "#
}
```

#### Step 5: Add API Endpoint

```python
# /llm_service/app/routes/knowledge_graph_routes.py

@router.post("/query/{kg_id}")
async def query_knowledge_graph(
    kg_id: str,
    request: QueryRequest  # { query: str }
):
    """RAG query against a specific knowledge graph."""
    async def stream_response():
        async for chunk in rag_service.query_graph(kg_id, request.query):
            yield chunk

    return StreamingResponse(
        stream_response(),
        media_type="text/plain"
    )
```

### Data Model Updates

Add embedding field to `NodeData`:

```python
# /llm_service/app/models/knowledge_graph.py

class NodeData(BaseModel):
    name: str
    incoming: int = 0
    outgoing: int = 0
    type: str = "leaf"
    timestamp: str
    peek_description: Optional[str] = None
    embedding: Optional[list[float]] = None  # NEW
```

### Migration Strategy

For existing graphs without embeddings:

```python
async def backfill_embeddings(kg_id: str):
    """Generate embeddings for existing nodes."""
    nodes = await kg_repository.get_all_nodes(kg_id)
    for node in nodes:
        if not node.data.embedding:
            embedding = await kg_service.generate_embedding(node.name)
            await kg_repository.update_node_embedding(kg_id, node.id, embedding)
```

---

## Feature 3: Chat with Graph (History + Context)

### Problem

Chat panel UI exists but doesn't function. Need conversation history and context-aware responses.

### Goal

- Persistent chat history per graph
- Multi-turn conversations with context
- RAG-powered responses (uses Feature 2)

### Database Schema

Add chat tables to backend:

```sql
-- Migration: Add chat tables

CREATE TABLE "KnowledgeGraphChats" (
    "Id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "KnowledgeGraphId" VARCHAR(36) NOT NULL REFERENCES "KnowledgeGraphs"("Id"),
    "Title" VARCHAR(256),  -- Optional, auto-generated from first message
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE "KnowledgeGraphChatMessages" (
    "Id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "ChatId" UUID NOT NULL REFERENCES "KnowledgeGraphChats"("Id"),
    "Role" VARCHAR(20) NOT NULL,  -- 'user' | 'assistant'
    "Content" TEXT NOT NULL,
    "CitedNodes" JSONB,  -- Array of node IDs referenced in response
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_chat_messages_chat ON "KnowledgeGraphChatMessages"("ChatId");
CREATE INDEX idx_chats_kg ON "KnowledgeGraphChats"("KnowledgeGraphId");
```

### Backend Service

New file: `/llm_service/app/services/chat_service.py`

```python
class ChatService:
    def __init__(self, rag_service: RAGService, chat_repository: ChatRepository):
        self.rag_service = rag_service
        self.chat_repository = chat_repository

    async def send_message(
        self,
        kg_id: str,
        chat_id: Optional[str],
        user_message: str
    ) -> AsyncGenerator[ChatStreamChunk, None]:
        """
        Send a message and stream the response.
        """
        # Create or get chat
        if not chat_id:
            chat_id = await self.chat_repository.create_chat(kg_id)

        # Save user message
        await self.chat_repository.add_message(
            chat_id=chat_id,
            role="user",
            content=user_message
        )

        # Get conversation history for context
        history = await self.chat_repository.get_recent_messages(
            chat_id,
            limit=10
        )

        # Build conversation context
        conversation = self._format_history(history)

        # Stream RAG response
        full_response = ""
        cited_nodes = []

        async for chunk in self.rag_service.query_graph_with_history(
            kg_id=kg_id,
            user_query=user_message,
            conversation_history=conversation
        ):
            full_response += chunk.text
            if chunk.cited_nodes:
                cited_nodes.extend(chunk.cited_nodes)
            yield ChatStreamChunk(
                chat_id=chat_id,
                text=chunk.text,
                cited_nodes=chunk.cited_nodes
            )

        # Save assistant response
        await self.chat_repository.add_message(
            chat_id=chat_id,
            role="assistant",
            content=full_response,
            cited_nodes=cited_nodes
        )

    def _format_history(self, messages: list[ChatMessage]) -> str:
        """Format chat history for LLM context."""
        lines = []
        for msg in messages:
            role = "User" if msg.role == "user" else "Assistant"
            lines.append(f"{role}: {msg.content}")
        return "\n".join(lines)
```

### Updated BAML Function

```baml
// baml_src/rag.baml

function AnswerWithContextAndHistory(
    query: string,
    context: string,
    conversation_history: string,
    graph_title: string
) -> AnswerResponse {
    client GPTOSS20b
    prompt #"
        You are a knowledgeable assistant helping someone learn about "{{ graph_title }}".

        Previous conversation:
        {{ conversation_history }}

        Knowledge graph context:
        {{ context }}

        User's new question: {{ query }}

        Instructions:
        1. Answer based on the knowledge graph context
        2. Reference specific concepts when relevant
        3. Build on previous conversation if applicable
        4. Be educational and encouraging

        Format your response as JSON with:
        - answer: Your response text
        - cited_concepts: Array of concept names you referenced
    "#
}

class AnswerResponse {
    answer: string
    cited_concepts: string[]
}
```

### API Endpoints

```python
# /llm_service/app/routes/chat_routes.py

@router.post("/{kg_id}/chat")
async def send_chat_message(
    kg_id: str,
    request: ChatRequest  # { chat_id?: str, message: str }
):
    """Send a message and stream response."""
    async def stream():
        async for chunk in chat_service.send_message(
            kg_id=kg_id,
            chat_id=request.chat_id,
            user_message=request.message
        ):
            yield chunk.model_dump_json() + "\n"

    return StreamingResponse(stream(), media_type="application/x-ndjson")

@router.get("/{kg_id}/chats")
async def get_chats(kg_id: str):
    """Get all chats for a knowledge graph."""
    return await chat_repository.get_chats(kg_id)

@router.get("/{kg_id}/chats/{chat_id}/messages")
async def get_chat_messages(kg_id: str, chat_id: str):
    """Get all messages in a chat."""
    return await chat_repository.get_messages(chat_id)
```

### Frontend Integration

Update `/frontend/src/components/app/chat-panel.tsx`:

```typescript
// Hooks for chat functionality
const useChatMessages = (graphId: string, chatId: string) => {
  return useQuery({
    queryKey: ['chat-messages', graphId, chatId],
    queryFn: () => fetchChatMessages(graphId, chatId)
  })
}

const useSendMessage = (graphId: string) => {
  return useMutation({
    mutationFn: async ({ chatId, message }: SendMessageParams) => {
      const response = await fetch(`/api/llm/${graphId}/chat`, {
        method: 'POST',
        body: JSON.stringify({ chat_id: chatId, message }),
        headers: { 'Content-Type': 'application/json' }
      })

      // Handle streaming response
      const reader = response.body?.getReader()
      // ... stream handling
    }
  })
}
```

---

## Feature 4: Web Grounding for Peek

### Problem

Peek responses are LLM-only—may hallucinate, no citations. Users can't verify information.

### Goal

Peek responses include:
1. Web search for current information
2. Citations with source URLs
3. Grounded, verifiable explanations

### Architecture

```
User peeks at "Quantum Entanglement"
    ↓
Generate search queries for concept
    ↓
Execute web search (Tavily/Serper/Brave)
    ↓
Fetch top 3-5 results
    ↓
LLM synthesizes explanation with citations
    ↓
Return: explanation + sources
```

### Implementation Steps

#### Step 1: Add Search API Integration

New file: `/llm_service/app/services/search_service.py`

```python
import httpx
from typing import Optional

class SearchService:
    """Web search integration for grounding."""

    def __init__(self, api_key: str, provider: str = "tavily"):
        self.api_key = api_key
        self.provider = provider
        self.client = httpx.AsyncClient()

    async def search(
        self,
        query: str,
        max_results: int = 5
    ) -> list[SearchResult]:
        """Execute web search and return results."""
        if self.provider == "tavily":
            return await self._search_tavily(query, max_results)
        elif self.provider == "serper":
            return await self._search_serper(query, max_results)
        else:
            raise ValueError(f"Unknown provider: {self.provider}")

    async def _search_tavily(
        self,
        query: str,
        max_results: int
    ) -> list[SearchResult]:
        response = await self.client.post(
            "https://api.tavily.com/search",
            json={
                "api_key": self.api_key,
                "query": query,
                "max_results": max_results,
                "include_raw_content": False,
                "include_answer": False
            }
        )
        data = response.json()
        return [
            SearchResult(
                title=r["title"],
                url=r["url"],
                snippet=r["content"]
            )
            for r in data.get("results", [])
        ]


class SearchResult(BaseModel):
    title: str
    url: str
    snippet: str
```

#### Step 2: Add BAML Functions

```baml
// baml_src/search.baml

function GenerateSearchQueries(
    concept: string,
    context: string  // Graph context for disambiguation
) -> string[] {
    client GPTOSS20b
    prompt #"
        Generate 2-3 search queries to find authoritative information about:

        Concept: {{ concept }}
        Context: {{ context }}

        Return queries that would find:
        1. Definition/explanation
        2. Current understanding/research
        3. Practical applications (if relevant)

        Return as a JSON array of strings.
    "#
}

function SynthesizeWithSources(
    concept: string,
    search_results: SearchResultInput[],
    max_length: int
) -> GroundedExplanation {
    client GPTOSS20b
    prompt #"
        Synthesize a clear, educational explanation of "{{ concept }}" using
        the following search results as sources.

        Search Results:
        {% for result in search_results %}
        [{{ loop.index }}] {{ result.title }}
        URL: {{ result.url }}
        Content: {{ result.snippet }}

        {% endfor %}

        Instructions:
        1. Write a {{ max_length }}-sentence explanation
        2. Only include information supported by the sources
        3. Cite sources using [1], [2], etc.
        4. Be educational and accessible

        Return as JSON with:
        - explanation: The synthesized explanation with inline citations
        - sources: Array of { number, title, url } for cited sources
    "#
}

class SearchResultInput {
    title: string
    url: string
    snippet: string
}

class GroundedExplanation {
    explanation: string
    sources: SourceCitation[]
}

class SourceCitation {
    number: int
    title: string
    url: string
}
```

#### Step 3: Update Peek Service

Modify `/llm_service/app/services/knowledge_graph_service.py`:

```python
async def peek_node_grounded(
    self,
    kg_id: str,
    node_id: str,
    node_name: str
) -> AsyncGenerator[PeekChunk, None]:
    """
    Peek with web grounding - returns explanation + sources.
    """
    # Get graph context for disambiguation
    graph = await self.kg_repository.get_graph(kg_id)
    context = f"Knowledge graph about: {graph.name}"

    # Generate search queries
    queries = await b.GenerateSearchQueries(
        concept=node_name,
        context=context
    )

    # Execute searches
    all_results = []
    for query in queries[:2]:  # Limit to 2 queries
        results = await self.search_service.search(query, max_results=3)
        all_results.extend(results)

    # Deduplicate by URL
    seen_urls = set()
    unique_results = []
    for r in all_results:
        if r.url not in seen_urls:
            seen_urls.add(r.url)
            unique_results.append(r)

    # Synthesize explanation
    async for chunk in b.stream.SynthesizeWithSources(
        concept=node_name,
        search_results=unique_results[:5],
        max_length=2
    ):
        yield PeekChunk(
            text=chunk.explanation if hasattr(chunk, 'explanation') else str(chunk),
            sources=chunk.sources if hasattr(chunk, 'sources') else None
        )

    # Optionally save peek description to node
    # await self.kg_repository.update_node_peek(kg_id, node_id, final_explanation)


class PeekChunk(BaseModel):
    text: str
    sources: Optional[list[SourceCitation]] = None
```

#### Step 4: Update API Response

```python
# /llm_service/app/routes/knowledge_graph_routes.py

@router.post("/peek/{kg_id}")
async def peek_node(
    kg_id: str,
    request: PeekRequest,
    grounded: bool = Query(default=True)  # NEW: Enable web grounding
):
    if grounded:
        async def stream():
            async for chunk in kg_service.peek_node_grounded(
                kg_id,
                request.node_id,
                request.node_name
            ):
                yield chunk.model_dump_json() + "\n"
        return StreamingResponse(stream(), media_type="application/x-ndjson")
    else:
        # Fallback to existing non-grounded peek
        return StreamingResponse(
            kg_service.peek_node(kg_id, request.node_id, request.node_name),
            media_type="text/plain"
        )
```

#### Step 5: Frontend Display

Update peek component to show sources:

```typescript
interface PeekResponse {
  explanation: string
  sources: {
    number: number
    title: string
    url: string
  }[]
}

// In peek display component
<div className="peek-content">
  <p>{explanation}</p>

  {sources.length > 0 && (
    <div className="sources">
      <h4>Sources</h4>
      <ul>
        {sources.map(s => (
          <li key={s.number}>
            <a href={s.url} target="_blank" rel="noopener">
              [{s.number}] {s.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )}
</div>
```

### Configuration

Add to environment/config:

```python
# /llm_service/app/core/config.py

class Settings(BaseSettings):
    # Existing settings...

    # Search API
    search_provider: str = "tavily"  # or "serper", "brave"
    tavily_api_key: Optional[str] = None
    serper_api_key: Optional[str] = None

    # Grounding settings
    enable_web_grounding: bool = True
    max_search_results: int = 5
```

---

## Implementation Order & Dependencies

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  Feature 1: Deep Seeding                                    │
│  (No dependencies - start here)                             │
│                                                             │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  Feature 2: Per-Graph RAG                                   │
│  (Needs: embeddings infrastructure)                         │
│                                                             │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  Feature 3: Chat with Graph                                 │
│  (Needs: Feature 2 for intelligent responses)               │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  Feature 4: Web Grounding                                   │
│  (Independent - can be done in parallel with 2/3)           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Suggested Sprint Plan

### Sprint 1: Foundation
- [ ] Create `graph_seeding.baml` with all 4 pass functions
- [ ] Implement `GraphBuildState` class for in-memory graph building
- [ ] Implement `initialize_knowledge_graph_deep()` with multi-pass logic
- [ ] Add `SeedingProgressChunk` streaming response
- [ ] Create `/initialize-deep/{kg_id}` endpoint
- [ ] Build frontend `SeedingProgress` component
- [ ] Add embedding generation to node creation
- [ ] Set up pgvector or in-memory similarity search

### Sprint 2: RAG Core
- [ ] Implement RAGService with vector search
- [ ] Add BAML function for context-aware answers
- [ ] Create `/query/{kg_id}` endpoint
- [ ] Basic frontend integration

### Sprint 3: Chat Experience
- [ ] Add chat database tables
- [ ] Implement ChatService with history
- [ ] Update BAML for multi-turn conversations
- [ ] Connect chat panel UI to backend

### Sprint 4: Grounding
- [ ] Integrate search API (Tavily recommended)
- [ ] Add search query generation
- [ ] Implement synthesis with citations
- [ ] Update peek UI to show sources

---

## Testing Checklist

### Feature 1: Multi-Pass Chain-of-Thought Seeding
- [ ] All 4 passes complete successfully
- [ ] New graph seeds 20-30 nodes
- [ ] Pass 2 expands only 2-3 roots (selective, not all)
- [ ] Pass 3 includes reasoning for depth target choice
- [ ] Pass 4 creates 2-4 cross-connections with relationship metadata
- [ ] Cross-connection edges have `relationship` in edge data
- [ ] Streaming shows progress for each pass
- [ ] Node types correctly assigned (root, hub, leaf)
- [ ] Performance acceptable (15-25 seconds total)

### Feature 2: Per-Graph RAG
- [ ] Embeddings generated for new nodes
- [ ] Vector search returns relevant nodes
- [ ] Context includes neighbor relationships
- [ ] Responses cite specific concepts

### Feature 3: Chat
- [ ] Chat history persists across sessions
- [ ] Multi-turn context maintained
- [ ] Cited nodes link to graph visualization
- [ ] New chat creation works

### Feature 4: Web Grounding
- [ ] Search queries generated appropriately
- [ ] Sources are relevant and authoritative
- [ ] Citations appear in response
- [ ] Graceful fallback if search fails

---

*Last updated: January 21, 2025*
