# Semantic Inference System

This document outlines the design for a semantic inference system that leverages the Knowledge Graph (KG) structure and an LLM to generate insights, answer questions, and discover patterns within a user's knowledge domain.

---

## Overview

The Semantic Inferrer is an LLM-powered query and reasoning layer that sits on top of the Knowledge Graph. Unlike the CG → KG sync process (which writes to the KG), the Semantic Inferrer **reads** from the KG to provide intelligent responses to user queries.

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                           │
│                    (Chat Panel in Graph View)                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                         User Query
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SEMANTIC INFERRER                            │
│                                                                 │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────┐ │
│  │ Query Analyzer  │───►│ Context Builder │───►│ LLM Reasoner│ │
│  │                 │    │                 │    │             │ │
│  │ • Intent detect │    │ • KG traversal  │    │ • Generate  │ │
│  │ • Entity extract│    │ • Ontology load │    │   response  │ │
│  │ • Query type    │    │ • Context window│    │ • Cite refs │ │
│  └─────────────────┘    └─────────────────┘    └─────────────┘ │
│           │                     │                     │         │
│           ▼                     ▼                     ▼         │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │              Apache AGE (KG Data)                           ││
│  │  • Typed concepts (skos:Concept, extensions)                ││
│  │  • Semantic relationships (broader, narrower, related)      ││
│  │  • Properties (prefLabel, definition, notes)                ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      RESPONSE + CITATIONS                       │
│  • Natural language answer                                      │
│  • Referenced KG concepts (clickable links to CG nodes)         │
│  • Confidence indicators                                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## Core Capabilities

### 1. Question Answering

Answer user questions using knowledge from the KG.

| Query Type | Example | KG Data Used |
|------------|---------|--------------|
| **Factual** | "What is Machine Learning?" | `definition`, `scopeNote` properties |
| **Relational** | "How is ML related to Deep Learning?" | `broader`, `narrower`, `related` edges |
| **Comparative** | "What's the difference between CNNs and RNNs?" | Properties + shared/distinct relationships |
| **Enumerative** | "What are the types of neural networks?" | `narrower` traversal from parent concept |

### 2. Pattern Discovery

Identify structural patterns and insights in the KG.

| Pattern Type | Description | Detection Method |
|--------------|-------------|------------------|
| **Clusters** | Densely connected concept groups | Community detection on `related` edges |
| **Hierarchies** | Deep `broader`/`narrower` chains | Path traversal, depth analysis |
| **Hubs** | Highly connected concepts | Degree centrality on relationships |
| **Gaps** | Missing expected relationships | LLM analysis of sparse areas |
| **Orphans** | Disconnected concepts | Graph connectivity check |

### 3. Knowledge Summarization

Generate summaries of KG regions or the entire graph.

- **Topic Summary**: Summarize a concept and its immediate neighbors
- **Domain Overview**: High-level summary of top-level concepts
- **Learning Path**: Suggested traversal order for learning a topic

### 4. Insight Generation

Proactive insights surfaced during exploration.

- "This concept has many children but no definition"
- "These two concepts might be duplicates based on their labels"
- "Consider adding a relationship between X and Y"

---

## Embedding-Enhanced Retrieval

This section describes how vector embeddings enhance retrieval and graph-based inference. Each CG node contains rich content that benefits from semantic search:

| Content Type | Description | Embedding Strategy |
|--------------|-------------|-------------------|
| **Label** | Node title (e.g., "Machine Learning") | Embedded as-is, short text |
| **Web-Grounded Explanation** | LLM-generated explanation with web sources | Chunked if long, embedded with metadata |
| **Node Chat History** | Conversation specific to this topic | Chunked by message pairs, embedded with context |

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           EMBEDDING PIPELINE                                 │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          ▼                         ▼                         ▼
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────────┐
│   Label Embedding   │  │ Explanation Embedding│  │ Chat History Embedding  │
│                     │  │                      │  │                         │
│ • Short text        │  │ • Chunked (512 tok)  │  │ • Q+A pairs as chunks   │
│ • Single vector     │  │ • Parent node ref    │  │ • Rolling context window│
│ • High weight       │  │ • Source metadata    │  │ • Recency weighting     │
└─────────────────────┘  └──────────────────────┘  └─────────────────────────┘
          │                         │                         │
          └─────────────────────────┼─────────────────────────┘
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     VECTOR STORE (pgvector)                                  │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ node_embeddings                                                      │    │
│  │ ─────────────────────────────────────────────────────────────────── │    │
│  │ id | cg_node_id | chunk_type | chunk_index | content | embedding    │    │
│  │    |            | (label/    |             |   text  | vector(1536) │    │
│  │    |            |  explain/  |             |         |              │    │
│  │    |            |  chat)     |             |         |              │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
│  Indexes: HNSW on embedding, B-tree on cg_node_id, chunk_type               │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      HYBRID RETRIEVAL ENGINE                                 │
│                                                                              │
│  Query ──► Embed ──► Vector Search ──┬──► Rerank ──► Graph Expansion ──► LLM│
│                                      │                                       │
│            Keyword Search ───────────┘                                       │
└─────────────────────────────────────────────────────────────────────────────┘
```

### What to Embed

#### 1. Node Label Embedding

The node label is the primary identifier and should be embedded for exact concept matching.

```typescript
interface LabelEmbedding {
  cgNodeId: string;
  chunkType: 'label';
  content: string;           // "Machine Learning"
  embedding: number[];       // 1536-dim vector
  metadata: {
    nodeType: string;        // From ontology
    createdAt: Date;
  };
}
```

**Strategy**: Embed the label with minimal preprocessing. Short labels benefit from adding context:
- Bare label: "CNN"
- Enhanced: "CNN (Convolutional Neural Network) - a type of neural network"

#### 2. Web-Grounded Explanation Embedding

LLM-generated explanations are rich in semantic content but may be long.

```typescript
interface ExplanationEmbedding {
  cgNodeId: string;
  chunkType: 'explanation';
  chunkIndex: number;        // For multi-chunk explanations
  content: string;           // Chunk text (max 512 tokens)
  embedding: number[];
  metadata: {
    totalChunks: number;
    webSources: string[];    // URLs used for grounding
    generatedAt: Date;
  };
}
```

**Chunking Strategy**:
```
┌─────────────────────────────────────────────────────────────┐
│ Full Explanation (2000 tokens)                              │
├─────────────────────────────────────────────────────────────┤
│ Machine Learning is a subset of artificial intelligence     │
│ that enables systems to learn and improve from experience   │
│ without being explicitly programmed. It focuses on the      │
│ development of computer programs that can access data and   │
│ use it to learn for themselves...                           │
│                                                             │
│ [continues for several paragraphs]                          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌───────────────────┐  ┌───────────────────┐  ┌───────────────────┐
│ Chunk 0 (512 tok) │  │ Chunk 1 (512 tok) │  │ Chunk 2 (512 tok) │
│                   │  │                   │  │                   │
│ • Intro + context │  │ • Core concepts   │  │ • Applications    │
│ • 50 token overlap│  │ • 50 token overlap│  │ • Examples        │
└───────────────────┘  └───────────────────┘  └───────────────────┘
```

**Chunking Parameters**:
- Chunk size: 512 tokens (optimal for most embedding models)
- Overlap: 50 tokens (preserves context at boundaries)
- Splitter: Sentence-aware (don't break mid-sentence)

#### 3. Node Chat History Embedding

Each node has a dedicated chat history capturing Q&A about that topic.

```typescript
interface ChatHistoryEmbedding {
  cgNodeId: string;
  chunkType: 'chat';
  chunkIndex: number;
  content: string;           // Q+A pair or multi-turn segment
  embedding: number[];
  metadata: {
    messageIds: string[];    // Original message IDs
    turnCount: number;       // How many Q+A pairs in chunk
    timestamp: Date;         // Most recent message time
  };
}
```

**Chunking Strategy for Chat**:

```
Chat History for "Machine Learning" node:
──────────────────────────────────────────
User: What are the main types of ML?
Assistant: The three main types are supervised, unsupervised, and reinforcement learning...

User: Can you explain supervised learning?
Assistant: Supervised learning uses labeled training data...

User: What about real-world examples?
Assistant: Common examples include spam detection, image classification...
──────────────────────────────────────────

Embedding Strategy:
┌─────────────────────────────────────────┐
│ Chunk 0: Q+A Pair                       │
│ ─────────────────────────────────────── │
│ Q: What are the main types of ML?       │
│ A: The three main types are supervised, │
│    unsupervised, and reinforcement...   │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Chunk 1: Q+A Pair with Context          │
│ ─────────────────────────────────────── │
│ [Context: discussing ML types]          │
│ Q: Can you explain supervised learning? │
│ A: Supervised learning uses labeled...  │
└─────────────────────────────────────────┘
```

**Chat Chunking Rules**:
1. Each Q+A pair is a natural chunk boundary
2. Add rolling context prefix for continuity (previous Q summary)
3. Multi-turn exchanges on same sub-topic can be grouped
4. Apply recency weighting (recent chats rank higher)

### Composite Node Embedding

For graph-aware operations, create a single composite embedding per node:

```typescript
interface CompositeNodeEmbedding {
  cgNodeId: string;
  chunkType: 'composite';
  embedding: number[];       // Weighted combination
  metadata: {
    labelWeight: number;     // 0.4
    explanationWeight: number; // 0.4
    chatWeight: number;      // 0.2
    lastUpdated: Date;
  };
}
```

**Composition Formula**:
```
composite = normalize(
  0.4 * label_embedding +
  0.4 * mean(explanation_chunk_embeddings) +
  0.2 * weighted_mean(chat_embeddings, recency_weights)
)
```

Use composite embeddings for:
- Finding similar nodes
- Clustering
- Gap detection
- Duplicate detection

### Storage Schema (PostgreSQL + pgvector)

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Main embeddings table
CREATE TABLE node_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cg_node_id VARCHAR(36) NOT NULL,
    kg_id VARCHAR(36) NOT NULL,

    -- Chunk identification
    chunk_type VARCHAR(20) NOT NULL,  -- 'label', 'explanation', 'chat', 'composite'
    chunk_index INTEGER DEFAULT 0,

    -- Content
    content TEXT NOT NULL,
    embedding vector(1536) NOT NULL,  -- OpenAI ada-002 / text-embedding-3-small

    -- Metadata (JSONB for flexibility)
    metadata JSONB DEFAULT '{}',

    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),

    -- Constraints
    CONSTRAINT unique_chunk UNIQUE (cg_node_id, chunk_type, chunk_index)
);

-- HNSW index for fast approximate nearest neighbor search
CREATE INDEX idx_embeddings_hnsw ON node_embeddings
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- B-tree indexes for filtering
CREATE INDEX idx_embeddings_node ON node_embeddings(cg_node_id);
CREATE INDEX idx_embeddings_kg ON node_embeddings(kg_id);
CREATE INDEX idx_embeddings_type ON node_embeddings(chunk_type);
CREATE INDEX idx_embeddings_updated ON node_embeddings(updated_at);

-- Full-text search index for hybrid retrieval
CREATE INDEX idx_embeddings_content_fts ON node_embeddings
USING gin(to_tsvector('english', content));
```

### Hybrid Retrieval Strategy

Pure vector search can miss exact matches; pure keyword search misses semantic similarity. Hybrid combines both:

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER QUERY                                │
│            "How does backpropagation work in CNNs?"             │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              ▼                               ▼
┌─────────────────────────┐     ┌─────────────────────────┐
│    VECTOR SEARCH        │     │    KEYWORD SEARCH       │
│                         │     │                         │
│ • Embed query           │     │ • Extract keywords:     │
│ • Cosine similarity     │     │   backpropagation, CNN  │
│ • Top-K candidates      │     │ • Full-text search      │
│                         │     │ • Exact phrase match    │
└─────────────────────────┘     └─────────────────────────┘
              │                               │
              └───────────────┬───────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    RECIPROCAL RANK FUSION (RRF)                  │
│                                                                  │
│  score(doc) = Σ 1 / (k + rank_i(doc))                           │
│                                                                  │
│  Where k = 60 (constant), rank_i = rank in search i             │
│                                                                  │
│  Example:                                                        │
│  • Doc A: vector_rank=1, keyword_rank=5                         │
│    RRF = 1/(60+1) + 1/(60+5) = 0.0164 + 0.0154 = 0.0318        │
│  • Doc B: vector_rank=3, keyword_rank=1                         │
│    RRF = 1/(60+3) + 1/(60+1) = 0.0159 + 0.0164 = 0.0323        │
│                                                                  │
│  Result: Doc B ranks higher (good at both)                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CROSS-ENCODER RERANKER                      │
│                                                                  │
│  • Take top-20 from RRF                                         │
│  • Score each (query, chunk) pair with cross-encoder            │
│  • Reorder by relevance score                                   │
│  • Return top-10 for context                                    │
└─────────────────────────────────────────────────────────────────┘
```

**Implementation**:

```typescript
interface HybridSearchResult {
  cgNodeId: string;
  chunkType: ChunkType;
  content: string;
  scores: {
    vector: number;      // Cosine similarity (0-1)
    keyword: number;     // BM25 score (normalized)
    rrf: number;         // Combined RRF score
    rerank?: number;     // Cross-encoder score (if applied)
  };
  metadata: Record<string, unknown>;
}

async function hybridSearch(
  kgId: string,
  query: string,
  options: SearchOptions
): Promise<HybridSearchResult[]> {
  // 1. Embed the query
  const queryEmbedding = await embedText(query);

  // 2. Parallel search
  const [vectorResults, keywordResults] = await Promise.all([
    vectorSearch(kgId, queryEmbedding, options.topK * 2),
    keywordSearch(kgId, query, options.topK * 2)
  ]);

  // 3. Reciprocal Rank Fusion
  const fused = reciprocalRankFusion(vectorResults, keywordResults, k=60);

  // 4. Optional: Cross-encoder reranking for top candidates
  if (options.useReranker) {
    const topCandidates = fused.slice(0, 20);
    return await crossEncoderRerank(query, topCandidates, options.topK);
  }

  return fused.slice(0, options.topK);
}
```

**SQL for Hybrid Search**:

```sql
-- Combined vector + keyword search with RRF
WITH vector_search AS (
    SELECT
        id,
        cg_node_id,
        content,
        1 - (embedding <=> $1::vector) as vector_score,
        ROW_NUMBER() OVER (ORDER BY embedding <=> $1::vector) as vector_rank
    FROM node_embeddings
    WHERE kg_id = $2
    ORDER BY embedding <=> $1::vector
    LIMIT 50
),
keyword_search AS (
    SELECT
        id,
        cg_node_id,
        content,
        ts_rank(to_tsvector('english', content), plainto_tsquery('english', $3)) as keyword_score,
        ROW_NUMBER() OVER (
            ORDER BY ts_rank(to_tsvector('english', content), plainto_tsquery('english', $3)) DESC
        ) as keyword_rank
    FROM node_embeddings
    WHERE kg_id = $2
      AND to_tsvector('english', content) @@ plainto_tsquery('english', $3)
    LIMIT 50
),
combined AS (
    SELECT
        COALESCE(v.id, k.id) as id,
        COALESCE(v.cg_node_id, k.cg_node_id) as cg_node_id,
        COALESCE(v.content, k.content) as content,
        COALESCE(v.vector_score, 0) as vector_score,
        COALESCE(k.keyword_score, 0) as keyword_score,
        -- RRF formula: 1/(k + rank)
        COALESCE(1.0 / (60 + v.vector_rank), 0) +
        COALESCE(1.0 / (60 + k.keyword_rank), 0) as rrf_score
    FROM vector_search v
    FULL OUTER JOIN keyword_search k ON v.id = k.id
)
SELECT * FROM combined
ORDER BY rrf_score DESC
LIMIT $4;
```

### Graph-Aware Retrieval

Vector search alone ignores graph structure. Enhance retrieval by combining embedding similarity with graph relationships:

```
┌─────────────────────────────────────────────────────────────────┐
│                    GRAPH-AWARE RETRIEVAL                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. SEED RETRIEVAL                                                │
│    • Hybrid search returns top-K chunks                          │
│    • Extract unique CG node IDs from results                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. GRAPH EXPANSION                                               │
│    • For each seed node, fetch:                                  │
│      - Parent nodes (broader)                                    │
│      - Child nodes (narrower)                                    │
│      - Related nodes (related)                                   │
│    • Depth: 1-2 hops based on query scope                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. EXPANSION SCORING                                             │
│    • Score expanded nodes by:                                    │
│      - Embedding similarity to query                             │
│      - Graph distance from seed (closer = higher)                │
│      - Relationship type weight (broader > related)              │
│      - Node importance (degree centrality)                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. CONTEXT ASSEMBLY                                              │
│    • Merge seed results + expanded nodes                         │
│    • Deduplicate by node ID                                      │
│    • Sort by combined score                                      │
│    • Fetch full content for top results                          │
└─────────────────────────────────────────────────────────────────┘
```

**Graph Expansion Scoring**:

```typescript
interface GraphExpandedResult extends HybridSearchResult {
  graphScore: {
    distanceFromSeed: number;    // 0 = seed, 1 = direct neighbor, etc.
    relationshipType: string;    // 'broader', 'narrower', 'related'
    pathFromSeed: string[];      // Node IDs in path
  };
  combinedScore: number;         // Weighted combination
}

function calculateCombinedScore(result: GraphExpandedResult): number {
  const weights = {
    semantic: 0.5,      // Embedding similarity
    keyword: 0.2,       // Keyword match
    graphProximity: 0.2, // Distance from seed nodes
    importance: 0.1     // Node centrality
  };

  // Graph proximity decays with distance
  const proximityScore = 1 / (1 + result.graphScore.distanceFromSeed);

  // Relationship type bonus
  const relationshipBonus = {
    'broader': 0.1,   // Parents provide context
    'narrower': 0.05, // Children provide detail
    'related': 0.02   // Associative links
  }[result.graphScore.relationshipType] || 0;

  return (
    weights.semantic * result.scores.vector +
    weights.keyword * result.scores.keyword +
    weights.graphProximity * (proximityScore + relationshipBonus) +
    weights.importance * result.importance
  );
}
```

### Embedding-Enhanced Capabilities

#### 1. Semantic Duplicate Detection

Find concepts that are semantically similar but not explicitly linked:

```typescript
async function findSemanticDuplicates(
  kgId: string,
  threshold: number = 0.92
): Promise<DuplicateCandidate[]> {
  // Use composite embeddings for node-level comparison
  const results = await sql`
    SELECT
      a.cg_node_id as node_a,
      b.cg_node_id as node_b,
      1 - (a.embedding <=> b.embedding) as similarity
    FROM node_embeddings a
    JOIN node_embeddings b ON a.kg_id = b.kg_id
      AND a.cg_node_id < b.cg_node_id  -- Avoid duplicates
    WHERE a.kg_id = ${kgId}
      AND a.chunk_type = 'composite'
      AND b.chunk_type = 'composite'
      AND 1 - (a.embedding <=> b.embedding) > ${threshold}
    ORDER BY similarity DESC
    LIMIT 20
  `;

  return results.map(r => ({
    nodeA: r.node_a,
    nodeB: r.node_b,
    similarity: r.similarity,
    suggestion: 'Consider merging or linking these concepts'
  }));
}
```

#### 2. Gap Detection via Embedding Clustering

Find sparse regions that might need more content:

```typescript
async function detectKnowledgeGaps(kgId: string): Promise<GapAnalysis> {
  // 1. Cluster composite embeddings
  const clusters = await clusterEmbeddings(kgId, {
    algorithm: 'kmeans',
    minClusters: 3,
    maxClusters: 10
  });

  // 2. Find clusters with few nodes but high internal similarity
  // (indicates a topic area with limited coverage)
  const sparseTopics = clusters.filter(c =>
    c.nodeCount < 3 && c.avgInternalSimilarity > 0.7
  );

  // 3. Find nodes far from any cluster center (outliers)
  const outliers = await findOutlierNodes(kgId, clusters);

  // 4. Find cluster pairs with semantic similarity but no graph connections
  const missingBridges = await findMissingConnections(kgId, clusters);

  return {
    sparseTopics,
    outlierNodes: outliers,
    suggestedConnections: missingBridges
  };
}
```

#### 3. Query Expansion with Similar Concepts

When a query doesn't match well, expand using semantically similar concepts:

```typescript
async function expandQueryWithSimilarConcepts(
  kgId: string,
  query: string,
  originalResults: HybridSearchResult[]
): Promise<HybridSearchResult[]> {
  // If original results have low confidence, expand
  const avgScore = mean(originalResults.map(r => r.scores.rrf));

  if (avgScore < 0.3 && originalResults.length > 0) {
    // Find nodes similar to the best match
    const bestMatch = originalResults[0];
    const similarNodes = await findSimilarNodes(
      kgId,
      bestMatch.cgNodeId,
      limit: 5,
      minSimilarity: 0.7
    );

    // Add their content to results
    const expandedResults = await Promise.all(
      similarNodes.map(n => fetchNodeChunks(n.cgNodeId))
    );

    return [...originalResults, ...expandedResults.flat()];
  }

  return originalResults;
}
```

#### 4. Learning Path Generation

Use embeddings to suggest optimal learning order:

```typescript
async function generateLearningPath(
  kgId: string,
  targetConceptId: string
): Promise<LearningPath> {
  // 1. Get target concept embedding
  const targetEmbedding = await getCompositeEmbedding(targetConceptId);

  // 2. Get all ancestor concepts (broader chain)
  const ancestors = await getAncestors(kgId, targetConceptId);

  // 3. For each ancestor, find prerequisite concepts
  // (nodes with high similarity that are "simpler" based on hierarchy depth)
  const prerequisites = await Promise.all(
    ancestors.map(async (ancestor) => {
      const similar = await vectorSearch(kgId, ancestor.embedding, 5);
      return similar.filter(s =>
        s.hierarchyDepth <= ancestor.hierarchyDepth
      );
    })
  );

  // 4. Order by: hierarchy depth (shallow first) + embedding distance from target
  const path = orderByLearningSequence(prerequisites.flat(), targetEmbedding);

  return {
    target: targetConceptId,
    steps: path,
    estimatedComplexity: path.length
  };
}
```

### Embedding Pipeline

#### When to Generate Embeddings

| Event | Action |
|-------|--------|
| Node created | Embed label immediately |
| Explanation generated | Chunk and embed explanation |
| Chat message added | Re-embed chat history (incremental) |
| Node label updated | Re-embed label, update composite |
| Explanation updated | Re-chunk and re-embed |
| Periodic maintenance | Refresh composite embeddings |

#### Embedding Service Interface

```csharp
public interface IEmbeddingService
{
    /// <summary>
    /// Generate embedding for a single text.
    /// </summary>
    Task<float[]> EmbedAsync(string text);

    /// <summary>
    /// Generate embeddings for multiple texts (batched for efficiency).
    /// </summary>
    Task<float[][]> EmbedBatchAsync(IEnumerable<string> texts);

    /// <summary>
    /// Chunk text and generate embeddings for each chunk.
    /// </summary>
    Task<ChunkEmbedding[]> ChunkAndEmbedAsync(
        string text,
        ChunkingOptions options);

    /// <summary>
    /// Update all embeddings for a CG node.
    /// </summary>
    Task UpdateNodeEmbeddingsAsync(string cgNodeId);

    /// <summary>
    /// Compute composite embedding for a node.
    /// </summary>
    Task<float[]> ComputeCompositeEmbeddingAsync(string cgNodeId);
}

public class ChunkingOptions
{
    public int MaxChunkTokens { get; set; } = 512;
    public int OverlapTokens { get; set; } = 50;
    public bool SentenceAware { get; set; } = true;
}
```

#### Embedding Model Selection

| Model | Dimensions | Speed | Quality | Cost | Use Case |
|-------|------------|-------|---------|------|----------|
| `text-embedding-3-small` | 1536 | Fast | Good | Low | Default choice |
| `text-embedding-3-large` | 3072 | Medium | Excellent | Medium | High-precision needs |
| `voyage-2` | 1024 | Fast | Excellent | Medium | Alternative provider |
| Local (e.g., `bge-base`) | 768 | Very Fast | Good | Free | Self-hosted option |

**Recommendation**: Start with `text-embedding-3-small` for balance of quality and cost. Consider `text-embedding-3-large` for production if accuracy is critical.

### Performance Optimizations

#### 1. Batch Embedding Generation

```typescript
// Instead of embedding one at a time
for (const node of nodes) {
  await embedNode(node); // ❌ Slow: N API calls
}

// Batch for efficiency
const batches = chunk(nodes, 100);
for (const batch of batches) {
  await embedBatch(batch); // ✅ Fast: N/100 API calls
}
```

#### 2. Incremental Chat Embedding

Don't re-embed entire chat history on each message:

```typescript
async function onNewChatMessage(nodeId: string, message: Message) {
  // Only embed the new Q+A pair
  const newChunk = formatQAPair(message.question, message.answer);
  const embedding = await embed(newChunk);

  // Append to existing chunks
  const nextIndex = await getNextChunkIndex(nodeId, 'chat');
  await storeEmbedding(nodeId, 'chat', nextIndex, newChunk, embedding);

  // Update composite embedding (async, can be deferred)
  queueCompositeUpdate(nodeId);
}
```

#### 3. Embedding Cache

```typescript
const embeddingCache = new LRUCache<string, float[]>({
  max: 10000,              // Max cached embeddings
  ttl: 1000 * 60 * 60 * 24 // 24 hour TTL
});

async function embedWithCache(text: string): Promise<float[]> {
  const cacheKey = hashText(text);

  const cached = embeddingCache.get(cacheKey);
  if (cached) return cached;

  const embedding = await embedText(text);
  embeddingCache.set(cacheKey, embedding);
  return embedding;
}
```

#### 4. Approximate Nearest Neighbor Tuning

```sql
-- HNSW index parameters affect search quality vs speed
-- Higher m and ef_construction = better recall, slower build
-- Higher ef_search = better recall, slower query

-- For build time (run once)
CREATE INDEX ... WITH (m = 16, ef_construction = 64);

-- For query time (set per-session or per-query)
SET hnsw.ef_search = 100;  -- Default: 40, increase for better recall
```

---

## Architecture Components

### Query Analyzer

Classifies user intent and extracts relevant entities from the query.

```typescript
interface QueryAnalysis {
  intent: QueryIntent;
  entities: ExtractedEntity[];
  queryType: QueryType;
  scope: QueryScope;
}

type QueryIntent =
  | 'factual_lookup'      // "What is X?"
  | 'relationship_query'  // "How does X relate to Y?"
  | 'enumeration'         // "List all types of X"
  | 'comparison'          // "Compare X and Y"
  | 'path_finding'        // "How do I get from X to Y?"
  | 'summarization'       // "Summarize this topic"
  | 'exploration'         // "Tell me more about X"
  | 'pattern_detection';  // "What patterns exist?"

type QueryType = 'single_hop' | 'multi_hop' | 'aggregation' | 'open_ended';

type QueryScope = 'concept' | 'neighborhood' | 'subgraph' | 'full_graph';

interface ExtractedEntity {
  text: string;
  matchedConceptId?: string;  // KG concept ID if matched
  confidence: number;
}
```

**Implementation Approach:**

The Query Analyzer uses a lightweight LLM call to classify intent:

```
System: You are a query analyzer for a knowledge graph system.
Given a user query, extract:
1. The primary intent (factual_lookup, relationship_query, etc.)
2. Named entities that might match KG concepts
3. The scope of the query (single concept vs. broader)

User Query: "How is machine learning related to artificial intelligence?"

Response:
{
  "intent": "relationship_query",
  "entities": ["machine learning", "artificial intelligence"],
  "queryType": "single_hop",
  "scope": "neighborhood"
}
```

### Context Builder

Retrieves relevant KG data to include in the LLM prompt.

```typescript
interface InferenceContext {
  // Matched concepts from query entities
  primaryConcepts: KGConcept[];

  // Related concepts (neighbors, ancestors, descendants)
  relatedConcepts: KGConcept[];

  // Relationships between concepts
  relationships: KGRelationship[];

  // Ontology schema for type context
  ontologySchema: OntologySchema;

  // Conversation history (for multi-turn)
  conversationHistory: Message[];
}

interface KGConcept {
  id: string;
  entityTypeId: string;
  entityTypeLabel: string;
  prefLabel: string;
  altLabels: string[];
  definition?: string;
  scopeNote?: string;
  notes?: string[];

  // Mapping back to CG for citations
  cgNodeId: string;
  cgNodeLabel: string;
}

interface KGRelationship {
  sourceId: string;
  targetId: string;
  relationshipTypeId: string;
  relationshipTypeLabel: string;  // "broader", "narrower", "related", etc.
}

interface OntologySchema {
  entityTypes: EntityTypeSummary[];
  relationshipTypes: RelationshipTypeSummary[];
}
```

**Context Retrieval Strategy (Embedding-Enhanced):**

The Context Builder now uses the hybrid retrieval pipeline described in the Embedding-Enhanced Retrieval section:

```
Query Analysis
     │
     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. HYBRID RETRIEVAL (see Embedding-Enhanced Retrieval section)  │
│    • Embed query → Vector search on node_embeddings             │
│    • Extract keywords → Full-text search                        │
│    • Reciprocal Rank Fusion (RRF) to combine                    │
│    • Optional: Cross-encoder reranking for top-20               │
│    • Returns: Relevant chunks (labels, explanations, chat)      │
└─────────────────────────────────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. NODE RESOLUTION                                               │
│    • Extract unique CG node IDs from retrieved chunks           │
│    • Fetch full node content for top-K nodes                    │
│    • Load node chat history (recent, relevant exchanges)        │
└─────────────────────────────────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. GRAPH EXPANSION                                               │
│    • For each seed node, fetch graph neighbors:                 │
│      - Direct parents (broader)                                 │
│      - Direct children (narrower)                               │
│      - Related concepts (related)                               │
│    • Score expanded nodes by embedding similarity + graph dist  │
│    • Depth controlled by query scope (1-2 hops)                 │
└─────────────────────────────────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. PATH FINDING (if relationship_query)                         │
│    • Find shortest path between source and target concepts      │
│    • Include all intermediate concepts and edges                │
│    • Explain path using relationship types                      │
└─────────────────────────────────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. CONTEXT ASSEMBLY                                              │
│    • Merge: retrieved chunks + node content + graph neighbors   │
│    • Deduplicate by node ID, keep highest-scored version        │
│    • Estimate token count                                       │
│    • Prioritize: primary nodes > chat history > neighbors       │
│    • Truncate or summarize if exceeding token budget            │
└─────────────────────────────────────────────────────────────────┘
```

**Key Improvement**: Instead of relying solely on label matching, the hybrid retrieval finds semantically relevant content across labels, explanations, and chat history, then uses graph structure to expand context intelligently.

**Cypher Queries for Context Retrieval:**

```sql
-- Entity resolution: Find concepts matching a label
SELECT * FROM cypher('kg_graph_name', $$
    MATCH (c:Concept)
    WHERE toLower(c.prefLabel) CONTAINS toLower($searchTerm)
       OR ANY(alt IN c.altLabel WHERE toLower(alt) CONTAINS toLower($searchTerm))
    RETURN c
    LIMIT 10
$$) AS (concept agtype);

-- Neighborhood expansion: Get related concepts
SELECT * FROM cypher('kg_graph_name', $$
    MATCH (c:Concept {id: $conceptId})
    OPTIONAL MATCH (c)-[:broader]->(parent:Concept)
    OPTIONAL MATCH (c)<-[:broader]-(child:Concept)
    OPTIONAL MATCH (c)-[:related]-(related:Concept)
    RETURN c, collect(DISTINCT parent) as parents,
           collect(DISTINCT child) as children,
           collect(DISTINCT related) as related
$$) AS (concept agtype, parents agtype, children agtype, related agtype);

-- Path finding: Shortest path between two concepts
SELECT * FROM cypher('kg_graph_name', $$
    MATCH path = shortestPath(
        (a:Concept {id: $sourceId})-[*..5]-(b:Concept {id: $targetId})
    )
    RETURN path
$$) AS (path agtype);
```

### LLM Reasoner

Generates responses using the retrieved context.

**Prompt Structure:**

```
[SYSTEM]
You are a knowledge assistant for a SKOS-based knowledge graph. Your role is to:
1. Answer questions using ONLY the provided KG context
2. Cite specific concepts when making claims (use [concept_id] format)
3. Acknowledge when information is not available in the KG
4. Maintain consistency with the ontology types and relationships

The knowledge graph uses these relationship types:
- broader: indicates a more general concept (parent)
- narrower: indicates a more specific concept (child)
- related: indicates an associative (non-hierarchical) connection
- [additional custom types from ontology...]

[ONTOLOGY SCHEMA]
Entity Types:
- skos:Concept - General knowledge concept
- [additional types...]

Relationship Types:
- skos:broader - Hierarchical parent
- skos:narrower - Hierarchical child
- skos:related - Associative link
- [additional types...]

[KG CONTEXT]
Primary Concepts:
1. [concept_abc123] "Machine Learning" (skos:Concept)
   - Definition: "A subset of AI that enables systems to learn from data"
   - Broader: [concept_xyz789] "Artificial Intelligence"
   - Narrower: [concept_def456] "Supervised Learning", [concept_ghi012] "Unsupervised Learning"

2. [concept_xyz789] "Artificial Intelligence" (skos:Concept)
   - Definition: "The simulation of human intelligence by machines"
   - Narrower: [concept_abc123] "Machine Learning", [concept_jkl345] "Expert Systems"

Relationships:
- [concept_abc123] --broader--> [concept_xyz789]
- [concept_def456] --broader--> [concept_abc123]

[USER QUERY]
How is machine learning related to artificial intelligence?

[RESPONSE FORMAT]
Provide a clear, informative answer. Cite concepts using [concept_id] format.
If the KG doesn't contain enough information, say so explicitly.
```

**Response Structure:**

```typescript
interface InferenceResponse {
  // Natural language answer
  answer: string;

  // Concepts referenced in the answer
  citations: Citation[];

  // Confidence in the response (based on context coverage)
  confidence: 'high' | 'medium' | 'low';

  // Suggestions for follow-up
  followUpQuestions?: string[];

  // Insights discovered during reasoning
  insights?: Insight[];
}

interface Citation {
  conceptId: string;
  cgNodeId: string;  // For linking back to CG
  label: string;
  relevance: 'primary' | 'supporting';
}

interface Insight {
  type: 'gap' | 'duplicate' | 'suggestion';
  message: string;
  relatedConceptIds: string[];
}
```

---

## Query Flow

### Single-Turn Query

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. User submits query via Chat panel                            │
│    "What are the main types of machine learning?"               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. Query Analyzer                                               │
│    Intent: enumeration                                          │
│    Entities: ["machine learning"]                               │
│    Scope: neighborhood                                          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. Context Builder                                              │
│    a. Resolve "machine learning" → [concept_abc123]             │
│    b. Fetch concept with properties                             │
│    c. Fetch narrower relationships (children)                   │
│    d. Load ontology schema                                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. LLM Reasoner                                                 │
│    Prompt: System + Schema + Context + Query                    │
│    Generate: Answer with citations                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. Response Formatting                                          │
│    • Parse citations from LLM output                            │
│    • Map concept IDs to CG node IDs                             │
│    • Format for Chat UI                                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. Display in Chat Panel                                        │
│    "Machine Learning has three main types:                      │
│     1. Supervised Learning [click to highlight]                 │
│     2. Unsupervised Learning [click to highlight]               │
│     3. Reinforcement Learning [click to highlight]"             │
└─────────────────────────────────────────────────────────────────┘
```

### Multi-Turn Conversation

The system maintains conversation context for follow-up questions:

```typescript
interface ConversationSession {
  id: string;
  knowledgeGraphId: string;
  messages: Message[];

  // Cached context from previous turns
  referencedConcepts: Set<string>;
  lastQueryAnalysis?: QueryAnalysis;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  timestamp: Date;
}
```

**Multi-Turn Example:**

```
User: "What is machine learning?"
Assistant: "Machine Learning [concept_abc123] is a subset of AI that enables..."

User: "What about deep learning?"
Assistant: "Deep Learning [concept_mnop789] is a subset of Machine Learning..."

User: "How do they compare?"
      ↑
      System detects "they" refers to ML and DL from context
      Fetches both concepts + their relationships
      Generates comparison response
```

---

## Specialized Query Handlers

### Path Finder

Finds and explains the connection between two concepts.

```typescript
interface PathQuery {
  sourceLabel: string;
  targetLabel: string;
  maxDepth?: number;  // Default: 5
}

interface PathResult {
  found: boolean;
  path?: PathSegment[];
  explanation: string;
}

interface PathSegment {
  fromConceptId: string;
  toConceptId: string;
  relationshipType: string;
  direction: 'outgoing' | 'incoming';
}
```

**Example:**

```
User: "How do I get from Python to Machine Learning?"

Path Found:
Python --[related]--> Data Science --[narrower]--> Machine Learning

Response: "Python connects to Machine Learning through Data Science.
Python is commonly used for Data Science, which is a broader field
that encompasses Machine Learning as one of its disciplines."
```

### Hierarchy Explorer

Navigates and explains hierarchical structures.

```typescript
interface HierarchyQuery {
  conceptLabel: string;
  direction: 'ancestors' | 'descendants' | 'both';
  maxDepth?: number;
}

interface HierarchyResult {
  root: HierarchyNode;
  totalNodes: number;
  maxDepth: number;
}

interface HierarchyNode {
  conceptId: string;
  label: string;
  depth: number;
  children?: HierarchyNode[];
  parent?: HierarchyNode;
}
```

### Gap Analyzer

Identifies missing knowledge or relationships.

```typescript
interface GapAnalysis {
  // Concepts with missing definitions
  undefinedConcepts: KGConcept[];

  // Concepts with no relationships
  orphanConcepts: KGConcept[];

  // Suggested relationships based on labels/context
  suggestedRelationships: SuggestedRelationship[];

  // Areas with sparse coverage
  sparseRegions: SparseRegion[];
}

interface SuggestedRelationship {
  sourceConcept: KGConcept;
  targetConcept: KGConcept;
  suggestedType: string;
  confidence: number;
  reasoning: string;
}
```

---

## Integration with Chat UI

### Concept Citations

When the LLM references a concept, the Chat UI renders it as an interactive element:

```typescript
interface CitationDisplay {
  // Displayed in chat
  label: string;

  // On click: highlight node in CG
  onClick: () => void;

  // On hover: show concept preview
  onHover: () => ConceptPreview;
}

interface ConceptPreview {
  label: string;
  type: string;
  definition?: string;
  relationshipCount: number;
}
```

**UI Behavior:**

1. **Click citation** → Pan to and highlight the corresponding CG node
2. **Hover citation** → Show tooltip with concept summary
3. **Right-click citation** → Context menu with "Show in graph", "Explore", etc.

### Node-Aware Chat

When a user selects a node in the CG, the Chat becomes context-aware:

```typescript
interface ChatContext {
  selectedNodeId?: string;
  selectedNodeLabel?: string;

  // Pre-populated questions for the selected node
  suggestedQuestions?: string[];
}
```

**Example Flow:**

```
1. User clicks "Neural Networks" node in CG
2. Chat header shows: "Discussing: Neural Networks"
3. Suggested questions appear:
   - "What is this concept?"
   - "What are its subtypes?"
   - "How does it relate to Machine Learning?"
4. User types "Explain this" → System knows context is Neural Networks
```

---

## API Design

### Inference Service Interface

```csharp
public interface ISemanticInferenceService
{
    /// <summary>
    /// Process a user query against the knowledge graph.
    /// </summary>
    Task<InferenceResponse> QueryAsync(
        string knowledgeGraphId,
        string query,
        InferenceOptions? options = null);

    /// <summary>
    /// Continue a multi-turn conversation.
    /// </summary>
    Task<InferenceResponse> ContinueConversationAsync(
        string conversationId,
        string query);

    /// <summary>
    /// Get suggested questions for a concept.
    /// </summary>
    Task<IEnumerable<string>> GetSuggestedQuestionsAsync(
        string knowledgeGraphId,
        string conceptId);

    /// <summary>
    /// Analyze the KG for gaps and insights.
    /// </summary>
    Task<GapAnalysis> AnalyzeGapsAsync(string knowledgeGraphId);

    /// <summary>
    /// Find path between two concepts.
    /// </summary>
    Task<PathResult> FindPathAsync(
        string knowledgeGraphId,
        string sourceConceptId,
        string targetConceptId);

    /// <summary>
    /// Generate a summary of a KG region.
    /// </summary>
    Task<string> SummarizeRegionAsync(
        string knowledgeGraphId,
        string[] conceptIds);
}

public class InferenceOptions
{
    public int MaxContextTokens { get; set; } = 4000;
    public int NeighborhoodDepth { get; set; } = 2;
    public bool IncludeInsights { get; set; } = true;
    public string? ConversationId { get; set; }
}
```

### REST API Endpoints

```
POST /api/knowledge-graphs/{kgId}/query
Body: { "query": "What is machine learning?" }
Response: InferenceResponse

POST /api/knowledge-graphs/{kgId}/conversations
Body: { "initialQuery": "What is AI?" }
Response: { "conversationId": "...", "response": InferenceResponse }

POST /api/conversations/{conversationId}/messages
Body: { "query": "Tell me more" }
Response: InferenceResponse

GET /api/knowledge-graphs/{kgId}/concepts/{conceptId}/suggested-questions
Response: ["What is this?", "What are its types?", ...]

GET /api/knowledge-graphs/{kgId}/analysis/gaps
Response: GapAnalysis

GET /api/knowledge-graphs/{kgId}/paths?from={conceptId}&to={conceptId}
Response: PathResult
```

---

## Implementation Phases

### Phase 1: Embedding Infrastructure

- [ ] Enable pgvector extension in PostgreSQL
- [ ] Create `node_embeddings` table with HNSW index
- [ ] Implement `IEmbeddingService` interface
- [ ] Integrate embedding model (text-embedding-3-small)
- [ ] Implement text chunking utilities (sentence-aware, overlap)
- [ ] Add embedding generation on node creation
- [ ] Add embedding update on node content change

### Phase 2: Core Query Infrastructure

- [ ] Create `ISemanticInferenceService` interface
- [ ] Implement Query Analyzer (intent classification, entity extraction)
- [ ] Implement hybrid search (vector + keyword with RRF)
- [ ] Implement Context Builder with embedding-based retrieval
- [ ] Build LLM prompt templates for basic queries
- [ ] Add `/query` API endpoint
- [ ] Basic Chat UI integration (send query, display response)

### Phase 3: Graph-Aware Retrieval

- [ ] Implement graph expansion from seed results
- [ ] Add graph proximity scoring (combine embedding + graph distance)
- [ ] Implement composite node embeddings
- [ ] Add cross-encoder reranking for top candidates
- [ ] Optimize retrieval with caching and batching

### Phase 4: Citation System

- [ ] Implement citation parsing from LLM responses
- [ ] Map KG concept IDs to CG node IDs via `ConceptNodeMapping`
- [ ] Add citation rendering in Chat UI (clickable links)
- [ ] Implement "highlight in graph" functionality
- [ ] Add concept hover previews

### Phase 5: Node Chat History

- [ ] Design node-specific chat history storage
- [ ] Implement chat history embedding (Q+A pair chunks)
- [ ] Add incremental chat embedding (on new message)
- [ ] Integrate chat context into retrieval
- [ ] Add recency weighting for chat embeddings

### Phase 6: Conversation Context

- [ ] Implement `ConversationSession` storage
- [ ] Add conversation history to LLM prompts
- [ ] Implement pronoun/reference resolution
- [ ] Add conversation continuation API endpoints
- [ ] Multi-turn UI support

### Phase 7: Advanced Queries

- [ ] Implement Path Finder with explanation generation
- [ ] Implement Hierarchy Explorer
- [ ] Add comparison queries (diff between concepts)
- [ ] Implement aggregation queries (counts, statistics)
- [ ] Add learning path generation using embeddings

### Phase 8: Embedding-Enhanced Insights

- [ ] Implement semantic duplicate detection
- [ ] Implement gap detection via embedding clustering
- [ ] Add query expansion with similar concepts
- [ ] Proactive insight generation during queries
- [ ] Suggested questions based on embedding similarity
- [ ] Integration with KG feedback system

### Phase 9: Optimizations

- [ ] Embedding cache (LRU with TTL)
- [ ] Batch embedding generation
- [ ] Context caching for repeated queries
- [ ] Query result caching with invalidation
- [ ] Streaming responses for long answers
- [ ] HNSW index tuning (ef_search optimization)

---

## LLM and Embedding Configuration

### Model Selection

| Use Case | Recommended Model | Rationale |
|----------|-------------------|-----------|
| **Embeddings** | `text-embedding-3-small` | Good quality, low cost, 1536 dimensions |
| **Cross-Encoder Reranking** | `bge-reranker-base` or API | High precision for top-K reranking |
| Query Analysis | Fast/small model (Haiku) | Low latency, simple classification |
| Response Generation | Capable model (Sonnet/GPT-4) | Quality reasoning, coherent responses |
| Gap Analysis | Capable model | Complex pattern detection |

### Embedding Model Comparison

| Model | Dimensions | Quality | Latency | Cost/1M tokens |
|-------|------------|---------|---------|----------------|
| `text-embedding-3-small` | 1536 | Good | ~50ms | $0.02 |
| `text-embedding-3-large` | 3072 | Excellent | ~80ms | $0.13 |
| `voyage-2` | 1024 | Excellent | ~60ms | $0.10 |
| `bge-base-en-v1.5` (local) | 768 | Good | ~10ms | Free |

**Recommendation**: Use `text-embedding-3-small` for production. Consider local models like `bge-base` for cost-sensitive deployments or when latency is critical.

### Prompt Engineering Guidelines

1. **Be explicit about available information**: List exactly what's in the context
2. **Define citation format**: `[concept_id]` for machine-parseable references
3. **Set boundaries**: "Only use information from the provided context"
4. **Handle unknowns gracefully**: "If not in context, say 'This information is not in the knowledge graph'"
5. **Maintain consistency**: Use ontology type labels consistently

### Token Budget Management

```
┌────────────────────────────────────────────────────────────────┐
│ Total Context Window: ~8000 tokens                             │
├────────────────────────────────────────────────────────────────┤
│ System Prompt:           ~500 tokens (fixed)                   │
│ Ontology Schema:         ~300 tokens (scales with KG)          │
│ KG Context:              ~4000 tokens (adaptive)               │
│ Conversation History:    ~1500 tokens (rolling window)         │
│ User Query:              ~200 tokens                           │
│ Response Buffer:         ~1500 tokens                          │
└────────────────────────────────────────────────────────────────┘
```

**Adaptive Context Strategy:**

```typescript
function buildContext(query: QueryAnalysis, budget: number): InferenceContext {
  const context: InferenceContext = { ... };
  let usedTokens = 0;

  // Priority 1: Primary concepts (always include)
  for (const concept of primaryConcepts) {
    usedTokens += estimateTokens(concept);
    context.primaryConcepts.push(concept);
  }

  // Priority 2: Direct relationships
  for (const rel of directRelationships) {
    if (usedTokens + estimateTokens(rel) > budget) break;
    usedTokens += estimateTokens(rel);
    context.relationships.push(rel);
  }

  // Priority 3: Related concepts (truncate if needed)
  for (const related of relatedConcepts) {
    if (usedTokens + estimateTokens(related) > budget) break;
    usedTokens += estimateTokens(related);
    context.relatedConcepts.push(related);
  }

  return context;
}
```

---

## Error Handling

### Query Failures

| Scenario | Handling |
|----------|----------|
| No matching concepts | "I couldn't find concepts matching '[query]' in this knowledge graph." |
| Empty KG | "This knowledge graph doesn't have any concepts yet. Try adding some through the graph view." |
| LLM timeout | "I'm having trouble processing your question. Please try again." |
| Invalid concept reference | Log error, exclude from context, continue with available data |

### Graceful Degradation

```typescript
async function queryWithFallback(kgId: string, query: string): Promise<InferenceResponse> {
  try {
    return await fullInference(kgId, query);
  } catch (error) {
    if (error instanceof ContextBuildError) {
      // Fall back to simpler query without full context
      return await basicInference(kgId, query);
    }
    if (error instanceof LLMError) {
      // Return cached similar response if available
      const cached = await findSimilarCachedResponse(kgId, query);
      if (cached) return { ...cached, confidence: 'low' };
    }
    throw error;
  }
}
```

---

## Performance Considerations

### Caching Strategy

1. **Entity Resolution Cache**: Map label → concept ID (invalidate on KG mutation)
2. **Neighborhood Cache**: Pre-computed 1-hop and 2-hop neighbors (invalidate on edge changes)
3. **Query Result Cache**: Cache frequent queries with TTL (5-10 minutes)
4. **Ontology Schema Cache**: Rarely changes, long TTL (1 hour)

### Query Optimization

- Use graph database indexes on `prefLabel`, `altLabel`
- Batch Cypher queries where possible
- Stream large result sets instead of loading all at once
- Implement query timeout (30 seconds max)

---

## Security Considerations

1. **Query Sanitization**: Validate and sanitize user queries before processing
2. **Rate Limiting**: Limit inference requests per user/session
3. **Context Isolation**: Ensure users only access their own KGs
4. **LLM Output Validation**: Sanitize LLM responses before rendering
5. **Audit Logging**: Log all inference requests for debugging and abuse detection

---

## Metrics and Monitoring

### Key Metrics

| Metric | Description | Target |
|--------|-------------|--------|
| Query Latency (P50) | Time from query to response | < 2 seconds |
| Query Latency (P95) | 95th percentile latency | < 5 seconds |
| Context Build Time | Time to fetch KG context | < 500ms |
| LLM Response Time | Time for LLM generation | < 3 seconds |
| Citation Accuracy | % of citations that resolve | > 95% |
| User Satisfaction | Thumbs up/down on responses | > 80% positive |

### Embedding Metrics

| Metric | Description | Target |
|--------|-------------|--------|
| Embedding Latency (P50) | Time to generate embedding | < 100ms |
| Embedding Latency (P95) | 95th percentile | < 200ms |
| Vector Search Latency | HNSW query time | < 50ms |
| Hybrid Search Latency | Vector + keyword + fusion | < 150ms |
| Reranking Latency | Cross-encoder scoring | < 300ms |
| Embedding Cache Hit Rate | Cache hits / total requests | > 70% |
| Retrieval Recall@10 | Relevant docs in top-10 | > 85% |
| Semantic Duplicate Precision | True duplicates / flagged | > 90% |

### Logging

```typescript
interface InferenceLog {
  requestId: string;
  knowledgeGraphId: string;
  userId: string;
  query: string;
  intent: QueryIntent;
  contextSize: number;
  responseTime: number;
  citationCount: number;
  confidence: string;
  userFeedback?: 'positive' | 'negative';

  // Embedding-related metrics
  embedding: {
    queryEmbeddingTime: number;
    vectorSearchTime: number;
    keywordSearchTime: number;
    fusionTime: number;
    rerankTime?: number;
    candidateCount: number;
    cacheHit: boolean;
  };

  // Retrieval metrics
  retrieval: {
    topKChunks: number;
    uniqueNodes: number;
    graphExpansionNodes: number;
    avgSimilarityScore: number;
  };
}
```

### Embedding Quality Monitoring

Track embedding quality over time to detect model drift or data issues:

```typescript
interface EmbeddingQualityMetrics {
  // Distribution stats
  avgNorm: number;           // Should be ~1.0 for normalized embeddings
  normStdDev: number;        // Low variance expected

  // Semantic coherence
  avgIntraClusterSimilarity: number;  // Within-topic similarity
  avgInterClusterSimilarity: number;  // Cross-topic similarity
  silhouetteScore: number;            // Clustering quality (-1 to 1)

  // Retrieval quality (sampled)
  avgReciprocalRank: number;  // MRR for known-relevant queries
  recallAtK: Record<number, number>;  // Recall@5, @10, @20
}
```

---

*Last updated: January 2025*
