# Conversation System Planning

This document outlines the design for LearnTree's dual-layer conversation system: root-level conversations that span the entire Concept Graph, and node-level conversations that are scoped to individual concepts.

---

## Overview

LearnTree provides two distinct conversation contexts within each Concept Graph:

| Conversation Type | Scope | Use Case | Retrieval Strategy |
|-------------------|-------|----------|-------------------|
| **Root Conversation** | Entire CG/KG | Exploring the knowledge domain, asking cross-cutting questions | Full KG hybrid retrieval |
| **Node Conversation** | Single CG node | Deep-diving into a specific concept, Q&A about that topic | Node-focused + neighbor retrieval |

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           GRAPH VIEW                                         │
├─────────────────────────────────────┬───────────────────────────────────────┤
│                                     │           CHAT PANEL                   │
│                                     │  ┌─────────────────────────────────┐  │
│         CONCEPT GRAPH               │  │  [Root] [Node: Machine Learning]│  │
│                                     │  ├─────────────────────────────────┤  │
│     ┌───────┐                       │  │                                 │  │
│     │  AI   │                       │  │  User: What is this concept?    │  │
│     └───┬───┘                       │  │                                 │  │
│         │                           │  │  Assistant: Machine Learning    │  │
│    ┌────┴────┐                      │  │  is a subset of AI that...      │  │
│    ▼         ▼                      │  │                                 │  │
│ ┌─────┐  ┌─────┐                    │  │  User: What are its types?      │  │
│ │ ML  │──│ DL  │ ◄── Selected       │  │                                 │  │
│ └─────┘  └─────┘                    │  │  Assistant: The main types      │  │
│                                     │  │  are supervised, unsupervised...│  │
│                                     │  │                                 │  │
│                                     │  ├─────────────────────────────────┤  │
│                                     │  │  [Type a message...]      [Send]│  │
│                                     │  └─────────────────────────────────┘  │
└─────────────────────────────────────┴───────────────────────────────────────┘
```

### Key Design Principles

1. **Seamless Context Switching**: Users can switch between root and node conversations without losing context
2. **Conversation Persistence**: All conversations are persisted and retrievable
3. **Embedding-First**: All messages are embedded for semantic retrieval
4. **Cross-Pollination**: Node conversations can reference and cite other nodes; root conversations can reference any node
5. **History Continuity**: Returning to a node shows the full conversation history for that node

---

## Conversation Architecture

### Conversation Hierarchy

```
ConceptGraph (CG)
│
├── RootConversation (1:1 with CG)
│   │
│   └── Messages[]
│       ├── Message 1 (user)
│       ├── Message 2 (assistant, cites Node A, Node B)
│       ├── Message 3 (user)
│       └── ...
│
└── Nodes[]
    │
    ├── Node A
    │   └── NodeConversation (1:1 with Node)
    │       └── Messages[]
    │
    ├── Node B
    │   └── NodeConversation
    │       └── Messages[]
    │
    └── Node C
        └── NodeConversation (may be empty/null if never used)
            └── Messages[]
```

### Conversation Types Comparison

| Aspect | Root Conversation | Node Conversation |
|--------|-------------------|-------------------|
| **Created** | Auto-created with CG | Lazy-created on first message |
| **Scope** | Entire knowledge domain | Single concept + neighbors |
| **Context** | Full CG/KG structure | Node content, explanation, neighbors |
| **Retrieval** | Hybrid search across all embeddings | Node embeddings + 1-hop neighbor embeddings |
| **Citations** | Any node in CG | Primarily this node, can cite neighbors |
| **Use Cases** | "What topics are covered?", "How does X relate to Y?" | "Explain this concept", "Give me examples" |

---

## Data Model

### Domain Entities

#### Conversation.cs

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Represents a conversation thread, either at root level (entire CG) or node level (single concept).
/// </summary>
public class Conversation : IAuditableEntity
{
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    /// <summary>
    /// The Concept Graph this conversation belongs to.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string ConceptGraphId { get; set; } = null!;

    [ForeignKey(nameof(ConceptGraphId))]
    public ConceptGraph ConceptGraph { get; set; } = null!;

    /// <summary>
    /// The CG node this conversation is scoped to.
    /// NULL = root conversation (entire CG scope).
    /// </summary>
    [MaxLength(36)]
    public string? CgNodeId { get; set; }

    /// <summary>
    /// Conversation type for querying.
    /// </summary>
    [Required]
    [MaxLength(20)]
    public string Type { get; set; } = "root"; // "root" | "node"

    /// <summary>
    /// Optional title (auto-generated from first message or user-defined).
    /// </summary>
    [MaxLength(255)]
    public string? Title { get; set; }

    /// <summary>
    /// Summary of the conversation (periodically updated for long conversations).
    /// Used for context compression.
    /// </summary>
    public string? Summary { get; set; }

    /// <summary>
    /// Total message count (for pagination/stats).
    /// </summary>
    public int MessageCount { get; set; } = 0;

    /// <summary>
    /// Timestamp of the last message.
    /// </summary>
    public DateTime? LastMessageAt { get; set; }

    /// <summary>
    /// Navigation property to messages.
    /// </summary>
    public ICollection<ConversationMessage> Messages { get; set; } = new List<ConversationMessage>();

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

#### ConversationMessage.cs

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// A single message in a conversation (user or assistant).
/// </summary>
public class ConversationMessage : IAuditableEntity
{
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    /// <summary>
    /// Parent conversation.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string ConversationId { get; set; } = null!;

    [ForeignKey(nameof(ConversationId))]
    public Conversation Conversation { get; set; } = null!;

    /// <summary>
    /// Message role.
    /// </summary>
    [Required]
    [MaxLength(20)]
    public string Role { get; set; } = null!; // "user" | "assistant" | "system"

    /// <summary>
    /// Message content (markdown supported).
    /// </summary>
    [Required]
    public string Content { get; set; } = null!;

    /// <summary>
    /// Sequence number within conversation (for ordering).
    /// </summary>
    public int SequenceNumber { get; set; }

    /// <summary>
    /// Token count of this message (for context budgeting).
    /// </summary>
    public int TokenCount { get; set; }

    /// <summary>
    /// For assistant messages: IDs of CG nodes cited in the response.
    /// Stored as JSON array: ["node-id-1", "node-id-2"]
    /// </summary>
    [Column(TypeName = "jsonb")]
    public string? CitedNodeIds { get; set; }

    /// <summary>
    /// For assistant messages: confidence level of the response.
    /// </summary>
    [MaxLength(20)]
    public string? Confidence { get; set; } // "high" | "medium" | "low"

    /// <summary>
    /// User feedback on assistant messages.
    /// </summary>
    [MaxLength(20)]
    public string? Feedback { get; set; } // "positive" | "negative" | null

    /// <summary>
    /// Metadata (retrieval stats, timing, etc.).
    /// </summary>
    [Column(TypeName = "jsonb")]
    public string? Metadata { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

#### MessageEmbeddingChunk.cs

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Embedding chunk for conversation messages.
/// Messages are chunked as Q+A pairs for better retrieval coherence.
/// </summary>
public class MessageEmbeddingChunk
{
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    /// <summary>
    /// The conversation this chunk belongs to.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string ConversationId { get; set; } = null!;

    /// <summary>
    /// The CG node ID (for node conversations) or NULL (for root).
    /// Denormalized for efficient filtering.
    /// </summary>
    [MaxLength(36)]
    public string? CgNodeId { get; set; }

    /// <summary>
    /// The Knowledge Graph ID (for scoping searches).
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string KnowledgeGraphId { get; set; } = null!;

    /// <summary>
    /// IDs of messages included in this chunk.
    /// Typically a user message + assistant response pair.
    /// </summary>
    [Required]
    [Column(TypeName = "jsonb")]
    public string MessageIds { get; set; } = "[]";

    /// <summary>
    /// The chunk content (formatted Q+A text).
    /// </summary>
    [Required]
    public string Content { get; set; } = null!;

    /// <summary>
    /// Chunk index within the conversation.
    /// </summary>
    public int ChunkIndex { get; set; }

    /// <summary>
    /// Timestamp of the most recent message in chunk (for recency scoring).
    /// </summary>
    public DateTime ChunkTimestamp { get; set; }

    /// <summary>
    /// The embedding vector (stored in pgvector).
    /// </summary>
    [Required]
    [Column(TypeName = "vector(1536)")]
    public float[] Embedding { get; set; } = null!;

    public DateTime CreatedAt { get; set; }
}
```

### Database Schema

```sql
-- Conversations table
CREATE TABLE conversations (
    id VARCHAR(36) PRIMARY KEY,
    concept_graph_id VARCHAR(36) NOT NULL REFERENCES concept_graphs(id) ON DELETE CASCADE,
    cg_node_id VARCHAR(36),  -- NULL for root conversation
    type VARCHAR(20) NOT NULL DEFAULT 'root',
    title VARCHAR(255),
    summary TEXT,
    message_count INTEGER DEFAULT 0,
    last_message_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),

    -- Each CG has exactly one root conversation
    CONSTRAINT unique_root_conversation
        UNIQUE (concept_graph_id, cg_node_id)
        WHERE cg_node_id IS NULL,

    -- Each node has at most one conversation
    CONSTRAINT unique_node_conversation
        UNIQUE (concept_graph_id, cg_node_id)
        WHERE cg_node_id IS NOT NULL
);

CREATE INDEX idx_conversations_cg ON conversations(concept_graph_id);
CREATE INDEX idx_conversations_node ON conversations(cg_node_id) WHERE cg_node_id IS NOT NULL;
CREATE INDEX idx_conversations_type ON conversations(type);

-- Messages table
CREATE TABLE conversation_messages (
    id VARCHAR(36) PRIMARY KEY,
    conversation_id VARCHAR(36) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    sequence_number INTEGER NOT NULL,
    token_count INTEGER DEFAULT 0,
    cited_node_ids JSONB,
    confidence VARCHAR(20),
    feedback VARCHAR(20),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT unique_message_sequence UNIQUE (conversation_id, sequence_number)
);

CREATE INDEX idx_messages_conversation ON conversation_messages(conversation_id);
CREATE INDEX idx_messages_sequence ON conversation_messages(conversation_id, sequence_number);
CREATE INDEX idx_messages_role ON conversation_messages(role);

-- Message embedding chunks (extends node_embeddings pattern)
CREATE TABLE message_embedding_chunks (
    id VARCHAR(36) PRIMARY KEY,
    conversation_id VARCHAR(36) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    cg_node_id VARCHAR(36),  -- Denormalized for filtering
    knowledge_graph_id VARCHAR(36) NOT NULL,
    message_ids JSONB NOT NULL,
    content TEXT NOT NULL,
    chunk_index INTEGER NOT NULL,
    chunk_timestamp TIMESTAMP NOT NULL,
    embedding vector(1536) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT unique_conversation_chunk UNIQUE (conversation_id, chunk_index)
);

-- HNSW index for vector search
CREATE INDEX idx_message_chunks_hnsw ON message_embedding_chunks
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- Filtering indexes
CREATE INDEX idx_message_chunks_kg ON message_embedding_chunks(knowledge_graph_id);
CREATE INDEX idx_message_chunks_node ON message_embedding_chunks(cg_node_id);
CREATE INDEX idx_message_chunks_timestamp ON message_embedding_chunks(chunk_timestamp DESC);

-- Full-text search on chunk content
CREATE INDEX idx_message_chunks_fts ON message_embedding_chunks
USING gin(to_tsvector('english', content));
```

### Entity Relationships

```
┌─────────────────┐
│  ConceptGraph   │
├─────────────────┤
│ Id (PK)         │
│ ...             │
└─────────────────┘
        │
        │ 1:N (but typically 1:1 for root + 0:N for nodes)
        ▼
┌─────────────────────────┐
│     Conversation        │
├─────────────────────────┤
│ Id (PK)                 │
│ ConceptGraphId (FK)     │
│ CgNodeId (nullable)     │◄─── NULL = root, non-null = node conversation
│ Type                    │
│ Title                   │
│ Summary                 │
│ MessageCount            │
└─────────────────────────┘
        │
        │ 1:N
        ▼
┌─────────────────────────┐
│  ConversationMessage    │
├─────────────────────────┤
│ Id (PK)                 │
│ ConversationId (FK)     │
│ Role                    │
│ Content                 │
│ SequenceNumber          │
│ CitedNodeIds            │
│ Feedback                │
└─────────────────────────┘
        │
        │ N:M (messages grouped into chunks)
        ▼
┌─────────────────────────┐
│ MessageEmbeddingChunk   │
├─────────────────────────┤
│ Id (PK)                 │
│ ConversationId (FK)     │
│ CgNodeId (denormalized) │
│ KnowledgeGraphId        │
│ MessageIds (JSON array) │
│ Content                 │
│ Embedding (vector)      │
│ ChunkTimestamp          │
└─────────────────────────┘
```

---

## Embedding Strategy

### What Gets Embedded

| Source | Embedding Type | Chunking Strategy |
|--------|---------------|-------------------|
| User message alone | Not embedded individually | — |
| Assistant message alone | Not embedded individually | — |
| **Q+A Pair** | Primary embedding unit | User question + Assistant answer as single chunk |
| Multi-turn segment | Secondary (for long exchanges) | 2-3 Q+A pairs with context overlap |

### Why Q+A Pairs?

Embedding Q+A pairs together (rather than individual messages) provides:

1. **Semantic Coherence**: The question and answer are semantically linked
2. **Better Retrieval**: Searching for "what are ML types" matches the Q+A about ML types
3. **Context Preservation**: The answer only makes sense with its question
4. **Reduced Index Size**: Fewer chunks than individual messages

### Chunk Format

```typescript
interface QAPairChunk {
  // Formatted content for embedding
  content: string;

  // Structure
  format: `Q: ${userQuestion}\nA: ${assistantAnswer}`;

  // With context prefix for continuity
  formatWithContext: `[Context: ${previousTopicSummary}]\nQ: ${userQuestion}\nA: ${assistantAnswer}`;
}
```

**Example Chunk Content:**

```
[Context: Discussing types of machine learning]
Q: Can you explain supervised learning in more detail?
A: Supervised learning is a type of machine learning where the model is trained on labeled data. The algorithm learns to map inputs to outputs based on example input-output pairs. Common algorithms include linear regression, decision trees, and neural networks. It's used for tasks like classification (spam detection) and regression (price prediction).
```

### Embedding Pipeline

```
New Message Arrives
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. SAVE MESSAGE                                                  │
│    • Store in conversation_messages table                        │
│    • Update conversation.message_count and last_message_at       │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. CHECK FOR COMPLETE PAIR                                       │
│    • If assistant message just added:                            │
│      - Find preceding user message                               │
│      - Form Q+A pair                                             │
│    • If user message: wait for assistant response                │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼ (Q+A pair complete)
┌─────────────────────────────────────────────────────────────────┐
│ 3. FORMAT CHUNK                                                  │
│    • Extract user question and assistant answer                  │
│    • Add context prefix if this continues a thread               │
│    • Truncate if exceeds token limit (512 tokens)                │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. GENERATE EMBEDDING                                            │
│    • Call embedding model (text-embedding-3-small)               │
│    • Batch with other pending chunks if available                │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. STORE CHUNK                                                   │
│    • Insert into message_embedding_chunks                        │
│    • Include: conversation_id, cg_node_id, message_ids, etc.     │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. UPDATE NODE COMPOSITE (for node conversations)                │
│    • Queue update to node's composite embedding                  │
│    • Composite = weighted(label, explanation, chat_history)      │
└─────────────────────────────────────────────────────────────────┘
```

### Incremental Embedding

Chat history grows over time. We use incremental embedding to avoid re-processing:

```typescript
async function onAssistantMessageAdded(
  conversationId: string,
  assistantMessage: ConversationMessage
): Promise<void> {
  // 1. Get the preceding user message
  const userMessage = await getMessageBySequence(
    conversationId,
    assistantMessage.sequenceNumber - 1
  );

  if (!userMessage || userMessage.role !== 'user') {
    // Edge case: assistant message without user prompt (e.g., system-initiated)
    return;
  }

  // 2. Format as Q+A chunk
  const context = await getConversationContext(conversationId, limit: 1);
  const chunkContent = formatQAPair(userMessage, assistantMessage, context);

  // 3. Generate embedding
  const embedding = await embedText(chunkContent);

  // 4. Store chunk
  const chunk: MessageEmbeddingChunk = {
    id: generateId(),
    conversationId,
    cgNodeId: await getConversationNodeId(conversationId),
    knowledgeGraphId: await getKnowledgeGraphId(conversationId),
    messageIds: JSON.stringify([userMessage.id, assistantMessage.id]),
    content: chunkContent,
    chunkIndex: await getNextChunkIndex(conversationId),
    chunkTimestamp: assistantMessage.createdAt,
    embedding
  };

  await saveEmbeddingChunk(chunk);

  // 5. Queue composite update (async, debounced)
  if (chunk.cgNodeId) {
    await queueCompositeEmbeddingUpdate(chunk.cgNodeId);
  }
}
```

---

## Retrieval Strategies

### Root Conversation Retrieval

Root conversations can ask about anything in the CG/KG, so retrieval spans all sources:

```
User Query (Root Conversation)
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. HYBRID SEARCH (Full KG Scope)                                 │
│                                                                  │
│    Vector + Keyword search across:                               │
│    ┌─────────────────────────────────────────────────────────┐  │
│    │ node_embeddings (labels, explanations)                   │  │
│    │ message_embedding_chunks (all conversations)             │  │
│    └─────────────────────────────────────────────────────────┘  │
│                                                                  │
│    Filter: knowledge_graph_id = current KG                       │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. ROOT CONVERSATION HISTORY                                     │
│                                                                  │
│    Include recent messages from this root conversation:          │
│    • Last N messages (rolling window)                            │
│    • Or summarized if conversation is very long                  │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. GRAPH EXPANSION                                               │
│                                                                  │
│    • Extract node IDs from retrieved chunks                      │
│    • Expand to include parent/child/related nodes                │
│    • Score by embedding similarity + graph distance              │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. CONTEXT ASSEMBLY                                              │
│                                                                  │
│    Priority order:                                               │
│    1. Root conversation history (recent context)                 │
│    2. Retrieved node content (labels, explanations)              │
│    3. Retrieved chat chunks (relevant Q+A from any node)         │
│    4. Graph-expanded neighbors                                   │
└─────────────────────────────────────────────────────────────────┘
```

### Node Conversation Retrieval

Node conversations are scoped to a specific concept, so retrieval is more focused:

```
User Query (Node Conversation for "Machine Learning")
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. PRIMARY: THIS NODE'S CONTENT                                  │
│                                                                  │
│    Always include (no search needed):                            │
│    • Node label                                                  │
│    • Node's web-grounded explanation                             │
│    • Node's KG properties (definition, scopeNote)                │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. THIS NODE'S CONVERSATION HISTORY                              │
│                                                                  │
│    • Full history if short (< 20 messages)                       │
│    • Recent messages + summary if long                           │
│    • Most relevant Q+A chunks via embedding search               │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. NEIGHBOR RETRIEVAL (1-hop)                                    │
│                                                                  │
│    Search node_embeddings WHERE cg_node_id IN (neighbors):       │
│    • Parent nodes (broader)                                      │
│    • Child nodes (narrower)                                      │
│    • Related nodes (related)                                     │
│                                                                  │
│    Rank by: embedding similarity to query                        │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. CROSS-NODE CHAT SEARCH (Optional)                             │
│                                                                  │
│    If query seems to reference other topics:                     │
│    • Search message_embedding_chunks across all nodes            │
│    • Include relevant Q+A from other node conversations          │
│    • Useful for "How does this relate to [other topic]?"         │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. CONTEXT ASSEMBLY                                              │
│                                                                  │
│    Priority order:                                               │
│    1. This node's content (always present)                       │
│    2. This node's conversation history                           │
│    3. Retrieved neighbor content                                 │
│    4. Cross-node chat chunks (if relevant)                       │
└─────────────────────────────────────────────────────────────────┘
```

### Retrieval SQL Examples

**Root Conversation - Full KG Search:**

```sql
-- Hybrid search across all embeddings in the KG
WITH vector_results AS (
    -- Search node embeddings
    SELECT
        'node' as source_type,
        cg_node_id,
        NULL as conversation_id,
        content,
        1 - (embedding <=> $1::vector) as score,
        ROW_NUMBER() OVER (ORDER BY embedding <=> $1::vector) as rank
    FROM node_embeddings
    WHERE kg_id = $2
    LIMIT 30

    UNION ALL

    -- Search message chunks
    SELECT
        'chat' as source_type,
        cg_node_id,
        conversation_id,
        content,
        1 - (embedding <=> $1::vector) as score,
        ROW_NUMBER() OVER (ORDER BY embedding <=> $1::vector) as rank
    FROM message_embedding_chunks
    WHERE knowledge_graph_id = $2
    LIMIT 30
),
ranked AS (
    SELECT *,
        -- RRF scoring
        1.0 / (60 + rank) as rrf_score
    FROM vector_results
)
SELECT * FROM ranked
ORDER BY rrf_score DESC
LIMIT $3;
```

**Node Conversation - Scoped Search:**

```sql
-- Get this node's chat history chunks
WITH node_chat AS (
    SELECT *,
        1 - (embedding <=> $1::vector) as similarity
    FROM message_embedding_chunks
    WHERE cg_node_id = $2  -- This specific node
    ORDER BY
        -- Blend recency and relevance
        (0.3 * (1 - (embedding <=> $1::vector))) +
        (0.7 * (1.0 / (1 + EXTRACT(EPOCH FROM NOW() - chunk_timestamp) / 86400)))
    DESC
    LIMIT 10
),
-- Get neighbor node embeddings
neighbor_nodes AS (
    SELECT ne.*,
        1 - (ne.embedding <=> $1::vector) as similarity
    FROM node_embeddings ne
    WHERE ne.cg_node_id IN (
        -- Get 1-hop neighbors from graph
        SELECT target_id FROM cg_edges WHERE source_id = $2
        UNION
        SELECT source_id FROM cg_edges WHERE target_id = $2
    )
    AND ne.chunk_type IN ('label', 'explanation')
    ORDER BY ne.embedding <=> $1::vector
    LIMIT 10
)
SELECT 'chat' as source, * FROM node_chat
UNION ALL
SELECT 'neighbor' as source, * FROM neighbor_nodes
ORDER BY similarity DESC;
```

---

## Context Management

### Conversation History Window

Long conversations need context compression to fit in LLM token budgets:

```typescript
interface ConversationContext {
  // Recent messages (always included)
  recentMessages: ConversationMessage[];

  // Summary of older messages (if conversation is long)
  historySummary?: string;

  // Total tokens used by conversation context
  tokenCount: number;
}

async function buildConversationContext(
  conversationId: string,
  tokenBudget: number
): Promise<ConversationContext> {
  const conversation = await getConversation(conversationId);
  const allMessages = await getMessages(conversationId);

  // Short conversations: include everything
  if (allMessages.length <= 20) {
    const tokens = estimateTokens(allMessages);
    if (tokens <= tokenBudget) {
      return {
        recentMessages: allMessages,
        tokenCount: tokens
      };
    }
  }

  // Long conversations: recent messages + summary
  const recentCount = 10;
  const recentMessages = allMessages.slice(-recentCount);
  const recentTokens = estimateTokens(recentMessages);

  const summaryBudget = tokenBudget - recentTokens - 100; // Buffer
  const historySummary = conversation.summary ||
    await generateConversationSummary(
      allMessages.slice(0, -recentCount),
      summaryBudget
    );

  return {
    recentMessages,
    historySummary,
    tokenCount: recentTokens + estimateTokens(historySummary)
  };
}
```

### Conversation Summarization

Periodically summarize long conversations to maintain context without exceeding token limits:

```typescript
async function generateConversationSummary(
  messages: ConversationMessage[],
  maxTokens: number
): Promise<string> {
  const prompt = `
    Summarize the following conversation, preserving:
    - Key topics discussed
    - Important facts and answers given
    - Any decisions or conclusions reached
    - Unresolved questions

    Keep the summary under ${maxTokens} tokens.

    Conversation:
    ${formatMessagesForSummary(messages)}
  `;

  const summary = await llm.generate(prompt, { maxTokens });

  return summary;
}

// Trigger summarization when conversation exceeds threshold
async function maybeUpdateSummary(conversationId: string): Promise<void> {
  const conversation = await getConversation(conversationId);

  // Summarize every 30 messages
  if (conversation.messageCount % 30 === 0 && conversation.messageCount > 0) {
    const olderMessages = await getMessages(conversationId, {
      limit: conversation.messageCount - 10,
      offset: 0
    });

    const summary = await generateConversationSummary(olderMessages, 500);

    await updateConversation(conversationId, { summary });
  }
}
```

### Context Switching (Root ↔ Node)

When users switch between root and node conversations:

```typescript
interface ChatPanelState {
  // Current conversation mode
  mode: 'root' | 'node';

  // Active node (if mode === 'node')
  activeNodeId?: string;

  // Conversation IDs (cached for quick switching)
  rootConversationId: string;
  nodeConversations: Map<string, string>; // nodeId → conversationId
}

async function switchToNodeConversation(
  state: ChatPanelState,
  nodeId: string
): Promise<Conversation> {
  // Check if conversation exists for this node
  let conversationId = state.nodeConversations.get(nodeId);

  if (!conversationId) {
    // Lazy-create node conversation
    const conversation = await createConversation({
      conceptGraphId: state.conceptGraphId,
      cgNodeId: nodeId,
      type: 'node'
    });
    conversationId = conversation.id;
    state.nodeConversations.set(nodeId, conversationId);
  }

  // Load conversation with messages
  const conversation = await getConversationWithMessages(conversationId);

  // Update UI state
  state.mode = 'node';
  state.activeNodeId = nodeId;

  return conversation;
}

async function switchToRootConversation(
  state: ChatPanelState
): Promise<Conversation> {
  const conversation = await getConversationWithMessages(state.rootConversationId);

  state.mode = 'root';
  state.activeNodeId = undefined;

  return conversation;
}
```

---

## LLM Prompt Templates

### Root Conversation Prompt

```typescript
const rootConversationPrompt = `
You are a knowledgeable assistant helping the user explore their knowledge graph about "${conceptGraphTitle}".

The knowledge graph contains concepts about: ${topLevelTopics.join(', ')}.

## Available Context

### Graph Structure
${ontologySchema}

### Retrieved Content
${retrievedNodeContent}

### Relevant Past Conversations
${retrievedChatChunks}

### Current Conversation History
${conversationHistory}

## Guidelines

1. Answer questions using the provided context
2. Cite specific concepts using [concept_name] format
3. If information isn't in the context, say so clearly
4. Suggest related concepts the user might want to explore
5. For questions about relationships, explain the graph structure

## User Question
${userQuery}
`;
```

### Node Conversation Prompt

```typescript
const nodeConversationPrompt = `
You are helping the user understand the concept "${nodeLabel}" in depth.

## This Concept

### Definition
${nodeExplanation}

### In the Knowledge Graph
- Type: ${entityType}
- Parent concepts: ${parentNodes.map(n => n.label).join(', ') || 'None'}
- Child concepts: ${childNodes.map(n => n.label).join(', ') || 'None'}
- Related concepts: ${relatedNodes.map(n => n.label).join(', ') || 'None'}

### KG Properties
${kgProperties}

## Related Context
${retrievedNeighborContent}

## Conversation History
${conversationHistory}

## Guidelines

1. Focus answers on "${nodeLabel}" and closely related concepts
2. Reference parent/child concepts when explaining hierarchies
3. If the user asks about unrelated topics, suggest switching to root chat or the relevant node
4. Provide examples and applications specific to this concept
5. Cite related concepts using [concept_name] format

## User Question
${userQuery}
`;
```

---

## API Design

### Conversation Service Interface

```csharp
public interface IConversationService
{
    // Conversation management
    Task<Conversation> GetOrCreateRootConversationAsync(string conceptGraphId);
    Task<Conversation> GetOrCreateNodeConversationAsync(string conceptGraphId, string cgNodeId);
    Task<Conversation> GetConversationAsync(string conversationId);
    Task<Conversation> GetConversationWithMessagesAsync(string conversationId, int? limit = null);

    // Messaging
    Task<ConversationMessage> AddUserMessageAsync(string conversationId, string content);
    Task<ConversationMessage> GenerateAssistantResponseAsync(string conversationId);
    Task<ConversationMessage> SendMessageAsync(string conversationId, string userContent);

    // Feedback
    Task SetMessageFeedbackAsync(string messageId, string feedback);

    // History
    Task<IEnumerable<ConversationMessage>> GetMessagesAsync(
        string conversationId,
        int? limit = null,
        int? offset = null);

    // Summarization
    Task<string> GetOrGenerateSummaryAsync(string conversationId);
    Task UpdateSummaryAsync(string conversationId);
}
```

### REST API Endpoints

```
# Conversations

GET  /api/concept-graphs/{cgId}/conversations/root
     → Get or create root conversation

GET  /api/concept-graphs/{cgId}/nodes/{nodeId}/conversation
     → Get or create node conversation

GET  /api/conversations/{conversationId}
     → Get conversation details

GET  /api/conversations/{conversationId}/messages?limit=20&offset=0
     → Get paginated messages


# Messaging

POST /api/conversations/{conversationId}/messages
     Body: { "content": "What is machine learning?" }
     → Add user message + generate assistant response (streaming)

POST /api/conversations/{conversationId}/messages/stream
     Body: { "content": "What is machine learning?" }
     → SSE stream of assistant response tokens


# Feedback

PATCH /api/messages/{messageId}/feedback
      Body: { "feedback": "positive" }
      → Set user feedback on message


# Summarization

GET  /api/conversations/{conversationId}/summary
     → Get conversation summary

POST /api/conversations/{conversationId}/summary
     → Force regenerate summary
```

### WebSocket Events (for real-time updates)

```typescript
// Client → Server
interface SendMessageEvent {
  type: 'send_message';
  conversationId: string;
  content: string;
}

// Server → Client
interface MessageStreamEvent {
  type: 'message_stream';
  conversationId: string;
  messageId: string;
  delta: string;  // Incremental token
}

interface MessageCompleteEvent {
  type: 'message_complete';
  conversationId: string;
  message: ConversationMessage;
}

interface TypingIndicatorEvent {
  type: 'typing';
  conversationId: string;
  isTyping: boolean;
}
```

---

## UI/UX Design

### Chat Panel States

```
┌─────────────────────────────────────────────────────────────────┐
│                        CHAT PANEL HEADER                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────┐  ┌──────────────────────────────────────┐ │
│  │ 🏠 Root Chat     │  │ 📍 Machine Learning          [x]    │ │
│  └──────────────────┘  └──────────────────────────────────────┘ │
│        ▲                        ▲                                │
│        │                        │                                │
│   Always visible           Shows when node selected              │
│   Click to switch          Click [x] to close & return to root   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘

State 1: Root conversation active
┌─────────────────────┐
│ [🏠 Root Chat]      │  ← Tab active, highlighted
└─────────────────────┘

State 2: Node selected, node conversation active
┌─────────────────────┬───────────────────────────┐
│  🏠 Root Chat       │ [📍 Machine Learning] [x] │  ← Node tab active
└─────────────────────┴───────────────────────────┘

State 3: Node selected, but user clicked back to root
┌─────────────────────┬───────────────────────────┐
│ [🏠 Root Chat]      │  📍 Machine Learning  [x] │  ← Root tab active
└─────────────────────┴───────────────────────────┘
```

### Message Components

```typescript
interface MessageBubbleProps {
  message: ConversationMessage;
  onCitationClick: (nodeId: string) => void;
  onFeedback: (feedback: 'positive' | 'negative') => void;
}

// Citation rendering within message content
// Content: "Machine Learning [ml-node-123] is a subset of AI [ai-node-456]..."
// Rendered: "Machine Learning [clickable chip] is a subset of AI [clickable chip]..."
```

### Empty States

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                  │
│                         🗨️                                      │
│                                                                  │
│              Start a conversation about                          │
│              your knowledge graph                                │
│                                                                  │
│         ┌─────────────────────────────────────┐                 │
│         │ What topics are covered here?       │                 │
│         └─────────────────────────────────────┘                 │
│         ┌─────────────────────────────────────┐                 │
│         │ How do these concepts relate?       │                 │
│         └─────────────────────────────────────┘                 │
│         ┌─────────────────────────────────────┐                 │
│         │ Summarize the main ideas            │                 │
│         └─────────────────────────────────────┘                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Node Conversation Empty State

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                  │
│                    📍 Machine Learning                          │
│                                                                  │
│              Ask me anything about this concept                  │
│                                                                  │
│         ┌─────────────────────────────────────┐                 │
│         │ Explain this concept to me          │                 │
│         └─────────────────────────────────────┘                 │
│         ┌─────────────────────────────────────┐                 │
│         │ What are the subtypes?              │                 │
│         └─────────────────────────────────────┘                 │
│         ┌─────────────────────────────────────┐                 │
│         │ How does this relate to [parent]?   │                 │
│         └─────────────────────────────────────┘                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Implementation Phases

### Phase 1: Core Conversation Infrastructure

- [ ] Create domain entities: `Conversation`, `ConversationMessage`
- [ ] Add EF Core configurations and migrations
- [ ] Implement `IConversationService` basic operations
- [ ] Auto-create root conversation when CG is created
- [ ] Lazy-create node conversations on first message
- [ ] Basic REST API endpoints

### Phase 2: Chat UI Integration

- [ ] Update `Chat` component to support dual-mode (root/node)
- [ ] Implement conversation switching UI (tabs)
- [ ] Connect to conversation API
- [ ] Display message history with proper styling
- [ ] Implement message input and submission

### Phase 3: Message Embedding Pipeline

- [ ] Create `MessageEmbeddingChunk` entity and table
- [ ] Implement Q+A pair chunking logic
- [ ] Add embedding generation on assistant response
- [ ] Integrate with existing `IEmbeddingService`
- [ ] Update node composite embeddings with chat data

### Phase 4: Retrieval Integration

- [ ] Implement root conversation retrieval (full KG search)
- [ ] Implement node conversation retrieval (scoped search)
- [ ] Add conversation history to LLM context
- [ ] Integrate with `ISemanticInferenceService`
- [ ] Add citation extraction and rendering

### Phase 5: Context Management

- [ ] Implement conversation summarization
- [ ] Add automatic summary updates for long conversations
- [ ] Implement token budget management
- [ ] Add context compression for long histories

### Phase 6: Real-time Features

- [ ] Implement WebSocket/SSE for streaming responses
- [ ] Add typing indicators
- [ ] Real-time message updates across tabs
- [ ] Optimistic UI updates

### Phase 7: Feedback and Analytics

- [ ] Implement message feedback (thumbs up/down)
- [ ] Track conversation metrics (length, topics, satisfaction)
- [ ] Use feedback to improve retrieval ranking
- [ ] Analytics dashboard for conversation quality

---

## Performance Considerations

### Message Loading

- Paginate messages (default: 20 per page, load more on scroll up)
- Cache recent conversations in memory
- Preload node conversation when node is hovered (anticipate click)

### Embedding Generation

- Batch embedding requests when multiple Q+A pairs complete
- Use background job for non-critical updates (composite embeddings)
- Rate limit embedding API calls

### Retrieval Optimization

- Cache hybrid search results for repeated queries (short TTL: 1 minute)
- Pre-compute neighbor lists for frequently accessed nodes
- Use materialized views for complex graph queries

---

## Security Considerations

1. **Authorization**: Users can only access conversations in their own CGs
2. **Content Validation**: Sanitize message content before storage
3. **Rate Limiting**: Limit messages per minute to prevent abuse
4. **Token Limits**: Enforce max message length (e.g., 4000 tokens)
5. **Citation Validation**: Verify cited node IDs exist and user has access

---

*Last updated: January 2025*
