# Hypergraph Integration for LearnTree AI

This document outlines the integration of hypergraph data structures into LearnTree's Knowledge Graph layer, enabling richer relationship modeling, advanced reasoning algorithms, and enhanced RAG capabilities.

---

## Table of Contents

1. [Hypergraph Fundamentals](#1-hypergraph-fundamentals)
2. [Extended Hypergraphs in Practice](#2-extended-hypergraphs-in-practice)
3. [Hypergraph Algorithms](#3-hypergraph-algorithms)
4. [KG Layer Integration](#4-kg-layer-integration)
5. [HyperRAG for LearnTree](#5-hyperrag-for-learntree)
6. [Implementation Roadmap](#6-implementation-roadmap)

---

## 1. Hypergraph Fundamentals

### 1.1 Formal Definition

A **hypergraph** H = (V, E) consists of:
- **V**: A finite set of vertices (nodes)
- **E**: A set of hyperedges, where each hyperedge e ∈ E is a non-empty subset of V (i.e., e ⊆ V)

The key distinction from traditional graphs: **hyperedges can connect any number of nodes**, not just pairs.

### 1.2 Comparison with Traditional Graphs

| Aspect | Traditional Graph | Hypergraph |
|--------|-------------------|------------|
| **Edge Definition** | e = {u, v} (exactly 2 nodes) | e ⊆ V (any subset of nodes) |
| **Relationship Cardinality** | Binary only (1:1) | N-ary (many-to-many) |
| **Semantic Precision** | "A relates to B" | "A, B, C collectively participate in X" |
| **Storage Complexity** | O(E) edges | O(E) hyperedges, but each can be larger |
| **Query Complexity** | Simple traversal | Set membership + intersection operations |

### 1.3 Visual Comparison

**Traditional Graph** (binary edges):
```
    A ────── B
    │        │
    │        │
    C ────── D
```

**Hypergraph** (hyperedges shown as regions):
```
    ╭─────────────╮
    │  A     B    │  ← Hyperedge 1: {A, B, C}
    │      C      │
    ╰─────────────╯
           │
    ╭──────┴──────╮
    │  C     D    │  ← Hyperedge 2: {C, D, E}
    │      E      │
    ╰─────────────╯
```

### 1.4 Why Hypergraphs Matter for Knowledge Representation

Traditional binary edges force artificial decomposition of naturally multi-ary relationships:

**Example: "Alice, Bob, and Charlie co-authored Paper X"**

**Binary Graph Approach** (loses collective semantics):
```
Alice ──authored──┐
Bob   ──authored──┼──► Paper_X
Charlie──authored─┘
```
This represents three independent authorship events, not a collaboration.

**Hypergraph Approach** (preserves collective semantics):
```
Hyperedge "co_authored_paper_X" = {Alice, Bob, Charlie}
```
This represents a single collective action—the three people worked together.

### 1.5 Key Properties

| Property | Description |
|----------|-------------|
| **Atomicity** | A hyperedge is indivisible—delete it, and the entire relationship disappears |
| **Set Membership** | Nodes belong to hyperedges; queries involve set operations |
| **Intersection** | Two hyperedges sharing nodes create traversal opportunities |
| **Degree** | Node degree = number of hyperedges containing the node |
| **Hyperedge Cardinality** | Size of the node set in a hyperedge |

---

## 2. Extended Hypergraphs in Practice

Basic hypergraphs are undirected and untyped. Real-world applications extend them with:
- **Direction** (source → target)
- **Relation Labels** (semantic meaning)
- **Metadata** (weights, timestamps, provenance)

### 2.1 Directed Labeled Hyperedges

A practical hyperedge structure:

```
Hyperedge {
  id: UUID,
  sources: Set<NodeId>,      // Source node set
  relation: String,          // Relationship type
  targets: Set<NodeId>,      // Target node set
  metadata: {
    weight: Float,
    source_chunks: [ChunkId],
    created_at: Timestamp
  }
}
```

This allows:
- **Many-to-one**: `{A, B, C} ──relation──► {X}`
- **One-to-many**: `{A} ──relation──► {X, Y, Z}`
- **Many-to-many**: `{A, B} ──relation──► {X, Y}`
- **Binary (traditional)**: `{A} ──relation──► {B}`

### 2.2 Inspiration: HyperGraphRAG

The **HyperGraphRAG** project (NeurIPS 2025) uses hypergraphs to enhance Retrieval-Augmented Generation. Key concepts:

#### Entity and Hyperedge Extraction

From text chunks, the system extracts:
1. **Entities** (traditional nodes): Concrete concepts with types and descriptions
2. **Hyperedges** (knowledge fragments): Multi-entity relationships

**Extraction Example**:
```
Text: "Burning fossil fuels releases CO2, which causes both
       temperature rise and ocean acidification."

Extracted Entities:
- "Fossil Fuels" (type: Energy Source)
- "CO2" (type: Chemical Compound)
- "Temperature Rise" (type: Climate Effect)
- "Ocean Acidification" (type: Climate Effect)

Extracted Hyperedge:
{
  sources: ["Burning Fossil Fuels"],
  relation: "causes",
  targets: ["CO2 Release", "Temperature Rise", "Ocean Acidification"]
}
```

#### Dual-Mode Retrieval

HyperGraphRAG queries both:
- **Local Mode**: Entity-based similarity search (fine-grained facts)
- **Global Mode**: Hyperedge-based search (knowledge fragments)
- **Hybrid Mode**: Combined retrieval for comprehensive context

**Query Processing Flow**:
```
User Query: "What causes ocean acidification?"
                    │
                    ▼
        ┌───────────────────────┐
        │ Extract Query Keywords│
        │ • Low-level: "ocean", │
        │   "acidification"     │
        │ • High-level: "cause" │
        └───────────────────────┘
                    │
         ┌──────────┴──────────┐
         ▼                     ▼
┌─────────────────┐   ┌─────────────────┐
│ Entity Search   │   │ Hyperedge Search│
│ (Local Mode)    │   │ (Global Mode)   │
│ → CO2, pH,      │   │ → "fossil fuels │
│   marine life   │   │    cause..."    │
└─────────────────┘   └─────────────────┘
         │                     │
         └──────────┬──────────┘
                    ▼
        ┌───────────────────────┐
        │ Combined Context for  │
        │ LLM Response          │
        └───────────────────────┘
```

### 2.3 Inspiration: HyperGraphReasoning

The **HyperGraphReasoning** project (MIT LAMM, 2026) uses hypergraphs for scientific reasoning over literature. Key concepts:

#### Higher-Order Relationship Extraction

Uses two-pass LLM extraction:
1. **Pass 1**: Exact Subject-Verb-Object extraction with composite detection
2. **Pass 2**: Conservative semantic completion for implicit relations

**Extraction Format**:
```python
{
  "source": ["chitosan", "hydroxyapatite"],  # Composite source
  "relation": "compose",
  "target": ["chitosan/hydroxyapatite nanocomposite rods"]
}
```

#### Hyperedge Path Reasoning

Finds paths through hyperedges via shared nodes (s-walks):

```
Hyperedge A: {Calculus, Linear_Algebra} → "foundation_for" → {ML_Basics}
Hyperedge B: {ML_Basics, Statistics} → "prerequisite_for" → {Deep_Learning}

Path from Calculus to Deep_Learning:
  A → (intersection: ML_Basics) → B

Interpretation: Calculus provides foundation for ML_Basics,
which is a prerequisite for Deep_Learning.
```

#### Scale-Free Topology Discovery

Scientific knowledge organizes into scale-free hypergraphs with:
- **Hub concepts**: Highly connected nodes (e.g., "Neural Networks")
- **Power-law degree distribution**: Few hubs, many peripheral concepts
- **Community structure**: Clusters of related concepts

---

## 3. Hypergraph Algorithms

The following algorithms are unique to or specifically designed for hypergraphs and directly applicable to LearnTree.

### 3.1 s-Walk Path Finding

**Definition**: A path through hyperedges where consecutive hyperedges share at least *s* nodes.

**Algorithm**:
```
Input: Hypergraph H, start node u, end node v, threshold s
Output: Shortest hyperedge path from u to v

1. Build inverted index: node → incident hyperedges
2. Get hyperedges containing u (E_u)
3. Get hyperedges containing v (E_v)
4. BFS from E_u:
   - For each hyperedge e in frontier:
     - Find hyperedges e' where |e ∩ e'| ≥ s
     - If e' ∈ E_v, path found
     - Else add e' to next frontier
5. Reconstruct path with intersection nodes
```

**LearnTree Application**: Generate learning paths that respect grouped prerequisites.

```
Query: "Learning path from Linear Algebra to Transformers"

Result:
  {Linear_Algebra, Calculus} ──foundation_for──► {Neural_Networks}
       │
       └── (via Neural_Networks)
              │
              ▼
  {Neural_Networks, Attention} ──enables──► {Transformers}

Learning Path: Master Linear Algebra and Calculus together,
then Neural Networks, then Attention Mechanism, then Transformers.
```

### 3.2 Minimum Hitting Set (Transversal)

**Definition**: Find the smallest set of nodes that intersects every hyperedge.

**Algorithm** (Greedy Approximation):
```
Input: Hypergraph H = (V, E)
Output: Hitting set S ⊆ V

1. S = ∅
2. While uncovered hyperedges exist:
   a. Find node v with maximum hyperedge coverage
   b. S = S ∪ {v}
   c. Mark all hyperedges containing v as covered
3. Return S
```

**LearnTree Application**: "What's the minimum set of concepts to learn that covers all foundational relationships?"

```
Hyperedges (prerequisite bundles):
  {Calculus, Linear_Algebra} → Machine_Learning
  {Statistics, Probability} → Data_Science
  {Linear_Algebra, Statistics} → Regression
  {Calculus, Probability} → Optimization

Minimum Hitting Set: {Linear_Algebra, Probability}
  - Linear_Algebra covers: ML, Regression
  - Probability covers: Data_Science, Optimization

Recommendation: Focus on Linear Algebra and Probability
to cover all foundational areas efficiently.
```

### 3.3 Hyperedge Centrality

**Definition**: Measure the structural importance of hyperedges (not just nodes).

**Metrics**:

| Metric | Formula | Interpretation |
|--------|---------|----------------|
| **Degree Centrality** | \|e\| (hyperedge size) | How many concepts does this relationship connect? |
| **Betweenness Centrality** | Fraction of shortest paths through e | How often is this relationship on learning paths? |
| **Eigenvector Centrality** | Based on adjacency tensor | Is this relationship connected to other important relationships? |

**LearnTree Application**: Identify the most critical relationships in a knowledge domain.

```
Analysis Result:
  Hyperedge "mathematical_foundations" = {Calculus, Linear_Algebra, Statistics}
  - Betweenness: 0.73 (on 73% of learning paths)
  - Degree: 3 (connects 3 core concepts)

Insight: This prerequisite bundle is foundational to most advanced topics.
```

### 3.4 Hypergraph Clustering / Community Detection

**Definition**: Group nodes that frequently co-occur in hyperedges.

**Algorithm** (Spectral Clustering):
```
1. Construct incidence matrix H (nodes × hyperedges)
2. Compute Laplacian: L = D_v - H W H^T
   where D_v = diagonal node degree matrix, W = hyperedge weight matrix
3. Find eigenvectors of L
4. Apply k-means clustering on eigenvector embeddings
```

**LearnTree Application**: Discover implicit topic clusters.

```
Clustering Result:
  Cluster 1 (Machine Learning):
    {Neural_Networks, Deep_Learning, Backpropagation,
     Gradient_Descent, Loss_Functions}

  Cluster 2 (Statistics):
    {Probability, Distributions, Hypothesis_Testing,
     Regression, Bayesian_Inference}

  Cluster 3 (Linear Algebra):
    {Matrices, Vectors, Eigenvalues, SVD, PCA}

Insight: User's graph naturally organizes into these three domains.
```

### 3.5 Hyperedge Prediction

**Definition**: Predict missing hyperedges based on existing structure.

**Approaches**:
1. **Tensor Factorization**: Decompose hypergraph tensor, predict missing entries
2. **Node Embedding Similarity**: If node embeddings suggest co-occurrence, predict hyperedge
3. **Pattern Matching**: Find similar hyperedges and infer analogous ones

**LearnTree Application**: Suggest potential relationships.

```
Existing Hyperedges:
  {Probability, Statistics} → prerequisite_for → {Machine_Learning}
  {Linear_Algebra, Calculus} → prerequisite_for → {Machine_Learning}
  {Probability, Statistics} → prerequisite_for → {Data_Science}

Predicted Hyperedge:
  {Linear_Algebra, Calculus} → prerequisite_for → {Data_Science}
  Confidence: 0.85

Suggestion: "Based on your graph, Linear Algebra and Calculus
likely form a prerequisite bundle for Data Science."
```

### 3.6 Dual Hypergraph Analysis

**Definition**: Create a "dual" where hyperedges become nodes, and connectivity is based on shared nodes.

```
Original Hypergraph:
  Hyperedge H1 = {A, B, C}
  Hyperedge H2 = {B, C, D}
  Hyperedge H3 = {E, F}

Dual Graph:
  Nodes: H1, H2, H3
  Edges: H1 ── H2 (share {B, C})
         H3 is isolated (no shared nodes)
```

**LearnTree Application**: Analyze relationships between relationships.

```
Dual Analysis:
  "mathematical_foundations" ←→ "ml_prerequisites"
    (share: Linear_Algebra, Calculus)

  "ml_prerequisites" ←→ "deep_learning_foundations"
    (share: Neural_Networks)

Insight: These three prerequisite bundles form a connected
learning progression.
```

### 3.7 Hypergraph Expansion and Contraction

**Expansion**: Convert hyperedge to clique (all pairwise edges)
```
Hyperedge {A, B, C} → Edges: A-B, A-C, B-C
```

**Contraction**: Merge hyperedge nodes into single supernode
```
Hyperedge {A, B, C} → Supernode "ABC"
```

**LearnTree Application**:
- **Expansion**: Fallback rendering when visualization needs simplification
- **Contraction**: Collapse complex prerequisite bundles into "mastery" nodes

---

## 4. KG Layer Integration

### 4.1 Current Architecture Recap

LearnTree maintains two layers:

| Layer | Purpose | Current Edge Model |
|-------|---------|-------------------|
| **Concept Graph (CG)** | Visual exploration | `RELATES_TO` (single type, binary) |
| **Knowledge Graph (KG)** | Semantic structure | SKOS relationships (binary) |

### 4.2 Proposed: Unified Hyperedge Model

Replace binary edges with hyperedges in the KG layer. Binary relationships become a special case (|sources| = 1, |targets| = 1).

**New Hyperedge Entity**:

```csharp
/// <summary>
/// Represents a hyperedge in the Knowledge Graph.
/// Hyperedges connect sets of source nodes to sets of target nodes
/// via a typed relationship. Binary edges are the special case where
/// both sets have cardinality 1.
/// </summary>
public class Hyperedge : IAuditableEntity
{
    /// <summary>
    /// Unique identifier for the hyperedge.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Foreign key to the knowledge graph containing this hyperedge.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string KnowledgeGraphId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the knowledge graph.
    /// </summary>
    [ForeignKey(nameof(KnowledgeGraphId))]
    public KnowledgeGraph KnowledgeGraph { get; set; } = null!;

    /// <summary>
    /// Foreign key to the relationship type from the ontology.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string RelationshipTypeId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the relationship type.
    /// </summary>
    [ForeignKey(nameof(RelationshipTypeId))]
    public RelationshipType RelationshipType { get; set; } = null!;

    /// <summary>
    /// Source node IDs (KG concept IDs).
    /// Stored as JSONB array for PostgreSQL.
    /// </summary>
    [Required]
    [Column(TypeName = "jsonb")]
    public List<string> SourceNodeIds { get; set; } = new();

    /// <summary>
    /// Target node IDs (KG concept IDs).
    /// Stored as JSONB array for PostgreSQL.
    /// </summary>
    [Required]
    [Column(TypeName = "jsonb")]
    public List<string> TargetNodeIds { get; set; } = new();

    /// <summary>
    /// Weight of the hyperedge (for ranking and algorithms).
    /// Accumulates when multiple sources contribute to the same relationship.
    /// </summary>
    public float Weight { get; set; } = 1.0f;

    /// <summary>
    /// Source chunk IDs that contributed to this hyperedge.
    /// Used for provenance tracking and RAG retrieval.
    /// </summary>
    [Column(TypeName = "jsonb")]
    public List<string>? SourceChunkIds { get; set; }

    /// <summary>
    /// Human-readable description of the hyperedge.
    /// May be LLM-generated or extracted from source text.
    /// </summary>
    public string? Description { get; set; }

    /// <summary>
    /// Whether this is a binary edge (|sources| = 1, |targets| = 1).
    /// Computed property for query optimization.
    /// </summary>
    [NotMapped]
    public bool IsBinary => SourceNodeIds.Count == 1 && TargetNodeIds.Count == 1;

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

### 4.3 Storage Schema (PostgreSQL + Apache AGE)

**Option A: PostgreSQL Tables (Recommended for MVP)**

```sql
-- Hyperedge table
CREATE TABLE hyperedges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    knowledge_graph_id UUID NOT NULL REFERENCES knowledge_graphs(id),
    relationship_type_id UUID NOT NULL REFERENCES relationship_types(id),
    source_node_ids JSONB NOT NULL,  -- ["uuid1", "uuid2", ...]
    target_node_ids JSONB NOT NULL,  -- ["uuid3", "uuid4", ...]
    weight FLOAT DEFAULT 1.0,
    source_chunk_ids JSONB,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for efficient queries
CREATE INDEX idx_hyperedges_kg ON hyperedges(knowledge_graph_id);
CREATE INDEX idx_hyperedges_source_nodes ON hyperedges USING GIN(source_node_ids);
CREATE INDEX idx_hyperedges_target_nodes ON hyperedges USING GIN(target_node_ids);
CREATE INDEX idx_hyperedges_relationship ON hyperedges(relationship_type_id);

-- Query: Find all hyperedges containing a specific node
SELECT * FROM hyperedges
WHERE source_node_ids @> '["node-uuid"]'::jsonb
   OR target_node_ids @> '["node-uuid"]'::jsonb;

-- Query: Find hyperedges with specific relationship type
SELECT * FROM hyperedges
WHERE relationship_type_id = 'prereq-type-uuid';
```

**Option B: Apache AGE with Hyperedge Nodes**

```cypher
-- Create hyperedge as a special node type
CREATE (h:Hyperedge {
    id: 'hyperedge-uuid',
    relationship_type_id: 'prereq-type-uuid',
    weight: 1.0,
    description: 'Mathematical foundations for ML'
})

-- Connect source nodes to hyperedge
MATCH (h:Hyperedge {id: 'hyperedge-uuid'})
MATCH (s:Concept {id: 'calculus-uuid'})
CREATE (s)-[:SOURCE_OF]->(h)

MATCH (h:Hyperedge {id: 'hyperedge-uuid'})
MATCH (s:Concept {id: 'linear-algebra-uuid'})
CREATE (s)-[:SOURCE_OF]->(h)

-- Connect hyperedge to target nodes
MATCH (h:Hyperedge {id: 'hyperedge-uuid'})
MATCH (t:Concept {id: 'ml-uuid'})
CREATE (h)-[:TARGET_TO]->(t)

-- Query: Traverse through hyperedges
MATCH (start:Concept {name: 'Calculus'})
      -[:SOURCE_OF]->(h:Hyperedge)
      -[:TARGET_TO]->(end:Concept)
RETURN start, h, end
```

### 4.4 Ontology Extensions for Hyperedges

Add new relationship types to support hyperedge semantics:

```csharp
// New relationship types for LearnTree ontology
yield return new RelationshipType
{
    Id = "ltree-prerequisite-bundle",
    OntologyId = learnTreeOntologyId,
    LocalName = "prerequisiteBundle",
    Label = "prerequisite bundle for",
    Description = "Multiple concepts that must be learned together before the target",
    IsTransitive = false,  // Bundles don't chain transitively
    AllowsMultipleSources = true,  // Key: allows source set
    AllowsMultipleTargets = false  // Typically single target
};

yield return new RelationshipType
{
    Id = "ltree-co-prerequisite",
    OntologyId = learnTreeOntologyId,
    LocalName = "coPrerequisite",
    Label = "co-prerequisite with",
    Description = "Concepts that should be learned together",
    IsSymmetric = true,
    AllowsMultipleSources = true,
    AllowsMultipleTargets = true
};

yield return new RelationshipType
{
    Id = "ltree-collectively-enable",
    OntologyId = learnTreeOntologyId,
    LocalName = "collectivelyEnable",
    Label = "collectively enable",
    Description = "Multiple concepts that together enable understanding of targets",
    AllowsMultipleSources = true,
    AllowsMultipleTargets = true
};
```

### 4.5 Visual Layer (CG) Rendering

The Concept Graph renders hyperedges as grouped nodes within circular hulls:

**Cytoscape.js Compound Nodes Approach**:

```typescript
interface HyperedgeVisualization {
  // Parent (compound) nodes for source and target groups
  sourceGroupId: string;
  targetGroupId: string;

  // Edge connecting the groups
  edgeId: string;
  relationLabel: string;
}

function renderHyperedge(hyperedge: Hyperedge): CytoscapeElements {
  const elements: CytoscapeElements = [];

  // Create source group (compound node)
  if (hyperedge.sourceNodeIds.length > 1) {
    elements.push({
      data: {
        id: `group-source-${hyperedge.id}`,
        label: '',
        isHyperedgeGroup: true
      },
      classes: ['hyperedge-group', 'source-group']
    });

    // Assign source nodes to group
    hyperedge.sourceNodeIds.forEach(nodeId => {
      elements.push({
        data: {
          id: nodeId,
          parent: `group-source-${hyperedge.id}`
        }
      });
    });
  }

  // Create target group (compound node)
  if (hyperedge.targetNodeIds.length > 1) {
    elements.push({
      data: {
        id: `group-target-${hyperedge.id}`,
        label: '',
        isHyperedgeGroup: true
      },
      classes: ['hyperedge-group', 'target-group']
    });

    // Assign target nodes to group
    hyperedge.targetNodeIds.forEach(nodeId => {
      elements.push({
        data: {
          id: nodeId,
          parent: `group-target-${hyperedge.id}`
        }
      });
    });
  }

  // Create edge between groups (or between nodes if binary)
  const sourceId = hyperedge.sourceNodeIds.length > 1
    ? `group-source-${hyperedge.id}`
    : hyperedge.sourceNodeIds[0];
  const targetId = hyperedge.targetNodeIds.length > 1
    ? `group-target-${hyperedge.id}`
    : hyperedge.targetNodeIds[0];

  elements.push({
    data: {
      id: `edge-${hyperedge.id}`,
      source: sourceId,
      target: targetId,
      label: hyperedge.relationshipType.label
    },
    classes: ['hyperedge']
  });

  return elements;
}
```

**CSS Styling for Hyperedge Groups**:

```css
/* Hyperedge group (compound node) styling */
.hyperedge-group {
  background-color: rgba(100, 100, 255, 0.1);
  border: 2px dashed rgba(100, 100, 255, 0.5);
  border-radius: 50%;
  padding: 20px;
}

.source-group {
  background-color: rgba(100, 200, 100, 0.1);
  border-color: rgba(100, 200, 100, 0.5);
}

.target-group {
  background-color: rgba(200, 100, 100, 0.1);
  border-color: rgba(200, 100, 100, 0.5);
}

/* Hyperedge (edge between groups) styling */
.hyperedge {
  line-style: solid;
  width: 3px;
  target-arrow-shape: triangle;
}
```

**Visual Result**:

```
    ╭─────────────────╮                  ╭───────────────╮
    │  ○ Calculus     │                  │               │
    │                 │── prerequisite ─▶│  ○ Machine    │
    │  ○ Linear       │     bundle       │    Learning   │
    │    Algebra      │                  │               │
    ╰─────────────────╯                  ╰───────────────╯
       Source Group                        Target Group
```

---

## 5. HyperRAG for LearnTree

### 5.1 Architecture Overview

HyperRAG extends LearnTree's existing RAG system with hyperedge-aware retrieval:

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Query                               │
│              "What do I need to learn before ML?"               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Query Analysis (LLM)                          │
│  • Entity keywords: "ML", "machine learning", "prerequisites"    │
│  • Hyperedge keywords: "prerequisite bundle", "foundation"       │
└─────────────────────────────────────────────────────────────────┘
                              │
               ┌──────────────┴──────────────┐
               ▼                             ▼
┌─────────────────────────┐    ┌─────────────────────────┐
│   Entity Retrieval      │    │   Hyperedge Retrieval    │
│   (Local Mode)          │    │   (Global Mode)          │
│                         │    │                          │
│ • Vector search in      │    │ • Vector search in       │
│   concept embeddings    │    │   hyperedge embeddings   │
│ • Returns: ML, Neural   │    │ • Returns: "Calculus +   │
│   Networks, Deep Learn  │    │   LinAlg → ML" bundle    │
└─────────────────────────┘    └─────────────────────────┘
               │                             │
               └──────────────┬──────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Context Assembly                              │
│  • Entity context: Descriptions, types, degrees                  │
│  • Hyperedge context: Relationship descriptions, member lists    │
│  • Source chunks: Original conversation/expansion text           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    LLM Response Generation                       │
│  "To learn Machine Learning, you should first master these      │
│   concepts together: Linear Algebra and Calculus. They form     │
│   the mathematical foundation bundle..."                         │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Dual Vector Storage

**Concept Embeddings** (existing `MessageEmbeddingChunk` extended):

```csharp
public class ConceptEmbedding : IAuditableEntity
{
    public string Id { get; set; }
    public string KnowledgeGraphId { get; set; }
    public string ConceptId { get; set; }  // KG concept node ID
    public string Content { get; set; }     // Concept name + description
    public Vector Embedding { get; set; }   // 1536 dimensions
}
```

**Hyperedge Embeddings** (new):

```csharp
public class HyperedgeEmbedding : IAuditableEntity
{
    public string Id { get; set; }
    public string KnowledgeGraphId { get; set; }
    public string HyperedgeId { get; set; }

    /// <summary>
    /// Serialized representation for embedding:
    /// "{source_names} {relation_label} {target_names}: {description}"
    /// </summary>
    public string Content { get; set; }

    public Vector Embedding { get; set; }  // 1536 dimensions
}
```

**Embedding Content Generation**:

```python
def generate_hyperedge_content(hyperedge: Hyperedge) -> str:
    """Generate text content for hyperedge embedding."""
    source_names = ", ".join([node.name for node in hyperedge.source_nodes])
    target_names = ", ".join([node.name for node in hyperedge.target_nodes])
    relation = hyperedge.relationship_type.label

    content = f"{source_names} {relation} {target_names}"
    if hyperedge.description:
        content += f": {hyperedge.description}"

    return content

# Example output:
# "Calculus, Linear Algebra prerequisite bundle for Machine Learning:
#  Mathematical foundations required for understanding ML algorithms"
```

### 5.3 Hybrid Query Processing

**BAML Function Definition**:

```baml
// baml_src/hyperrag.baml

class QueryKeywords {
    entity_keywords: string[]       // Low-level: concept names
    hyperedge_keywords: string[]    // High-level: relationship patterns
    query_type: "factual" | "relational" | "path"
}

function ExtractQueryKeywords(query: string, graph_context: string) -> QueryKeywords {
    client "openai/gpt-4o-mini"
    prompt #"
        Analyze this query about a knowledge graph and extract keywords.

        Query: {{ query }}

        Graph Context (concepts and relationships available):
        {{ graph_context }}

        Extract:
        1. Entity keywords: Specific concept names mentioned or implied
        2. Hyperedge keywords: Relationship patterns (e.g., "prerequisite", "leads to", "causes")
        3. Query type:
           - "factual": Asking about a specific concept
           - "relational": Asking about relationships between concepts
           - "path": Asking about learning paths or sequences

        Return as JSON.
    "#
}

class HyperRAGContext {
    entities: EntityContext[]
    hyperedges: HyperedgeContext[]
    source_chunks: SourceChunk[]
}

class EntityContext {
    id: string
    name: string
    type: string
    description: string
    degree: int  // Number of hyperedges containing this entity
}

class HyperedgeContext {
    id: string
    source_names: string[]
    relation: string
    target_names: string[]
    description: string
    weight: float
}

function GenerateHyperRAGResponse(
    query: string,
    context: HyperRAGContext,
    conversation_history: Message[]
) -> string {
    client "anthropic/claude-sonnet-4-20250514"
    prompt #"
        You are a knowledgeable tutor helping a user understand their personal knowledge graph.

        User Query: {{ query }}

        Available Context:

        CONCEPTS (entities in the knowledge graph):
        {% for entity in context.entities %}
        - {{ entity.name }} ({{ entity.type }}): {{ entity.description }}
          Connected to {{ entity.degree }} relationships
        {% endfor %}

        RELATIONSHIPS (hyperedges connecting concepts):
        {% for he in context.hyperedges %}
        - [{{ he.source_names | join(", ") }}] --{{ he.relation }}--> [{{ he.target_names | join(", ") }}]
          {% if he.description %}{{ he.description }}{% endif %}
        {% endfor %}

        SOURCE MATERIAL:
        {% for chunk in context.source_chunks %}
        ---
        {{ chunk.content }}
        ---
        {% endfor %}

        Previous conversation:
        {% for msg in conversation_history %}
        {{ msg.role }}: {{ msg.content }}
        {% endfor %}

        Provide a helpful response grounded in the knowledge graph context.
        When mentioning relationships, explain how concepts connect together.
        If the query asks about learning paths, use the hyperedge relationships
        to suggest logical progressions.
    "#
}
```

### 5.4 Retrieval Implementation

```python
# llm_service/app/services/hyperrag_service.py

class HyperRAGService:
    def __init__(
        self,
        concept_embedding_repo: ConceptEmbeddingRepository,
        hyperedge_embedding_repo: HyperedgeEmbeddingRepository,
        embedding_service: EmbeddingService
    ):
        self.concept_repo = concept_embedding_repo
        self.hyperedge_repo = hyperedge_embedding_repo
        self.embedding_service = embedding_service

    async def retrieve_context(
        self,
        query: str,
        knowledge_graph_id: str,
        mode: Literal["local", "global", "hybrid"] = "hybrid",
        top_k: int = 10
    ) -> HyperRAGContext:
        """Retrieve context using dual-mode hypergraph search."""

        # Generate query embedding
        query_embedding = await self.embedding_service.embed(query)

        entities = []
        hyperedges = []

        if mode in ("local", "hybrid"):
            # Entity retrieval (local mode)
            entities = await self.concept_repo.similarity_search(
                knowledge_graph_id=knowledge_graph_id,
                query_embedding=query_embedding,
                top_k=top_k
            )

        if mode in ("global", "hybrid"):
            # Hyperedge retrieval (global mode)
            hyperedges = await self.hyperedge_repo.similarity_search(
                knowledge_graph_id=knowledge_graph_id,
                query_embedding=query_embedding,
                top_k=top_k
            )

        # Fetch source chunks for provenance
        source_chunk_ids = set()
        for he in hyperedges:
            if he.source_chunk_ids:
                source_chunk_ids.update(he.source_chunk_ids)

        source_chunks = await self.fetch_source_chunks(source_chunk_ids)

        return HyperRAGContext(
            entities=entities,
            hyperedges=hyperedges,
            source_chunks=source_chunks
        )

    async def answer_query(
        self,
        query: str,
        knowledge_graph_id: str,
        conversation_history: list[Message]
    ) -> str:
        """Answer a query using HyperRAG."""

        # Extract query keywords to determine retrieval strategy
        graph_context = await self.get_graph_summary(knowledge_graph_id)
        keywords = await b.ExtractQueryKeywords(query, graph_context)

        # Determine mode based on query type
        if keywords.query_type == "factual":
            mode = "local"  # Concept-focused
        elif keywords.query_type == "path":
            mode = "hybrid"  # Need both concepts and relationships
        else:
            mode = "global"  # Relationship-focused

        # Retrieve context
        context = await self.retrieve_context(
            query=query,
            knowledge_graph_id=knowledge_graph_id,
            mode=mode,
            top_k=15
        )

        # Generate response
        response = await b.GenerateHyperRAGResponse(
            query=query,
            context=context,
            conversation_history=conversation_history
        )

        return response
```

### 5.5 Learning Path Generation with HyperRAG

A specialized HyperRAG feature for LearnTree: generating optimal learning paths.

```python
async def generate_learning_path(
    self,
    start_concept: str,
    target_concept: str,
    knowledge_graph_id: str
) -> LearningPath:
    """Generate a learning path using hyperedge traversal."""

    # Find shortest hyperedge path
    path_result = await self.find_hyperedge_path(
        knowledge_graph_id=knowledge_graph_id,
        start_concept=start_concept,
        target_concept=target_concept,
        s=1  # Minimum intersection threshold
    )

    if not path_result.paths:
        return LearningPath(
            found=False,
            message=f"No learning path found from {start_concept} to {target_concept}"
        )

    # Convert hyperedge path to learning steps
    steps = []
    for i, hyperedge in enumerate(path_result.paths[0].hyperedges):
        step = LearningStep(
            order=i + 1,
            concepts_to_learn=hyperedge.source_names,
            relationship=hyperedge.relation,
            enables=hyperedge.target_names,
            description=hyperedge.description
        )
        steps.append(step)

    return LearningPath(
        found=True,
        start=start_concept,
        target=target_concept,
        steps=steps,
        total_concepts=sum(len(s.concepts_to_learn) for s in steps)
    )
```

**Example Output**:

```json
{
  "found": true,
  "start": "High School Math",
  "target": "Transformers",
  "steps": [
    {
      "order": 1,
      "concepts_to_learn": ["Calculus", "Linear Algebra"],
      "relationship": "prerequisite bundle for",
      "enables": ["Neural Networks"],
      "description": "Mathematical foundations for understanding neural network operations"
    },
    {
      "order": 2,
      "concepts_to_learn": ["Neural Networks", "Backpropagation"],
      "relationship": "prerequisite bundle for",
      "enables": ["Deep Learning"],
      "description": "Core concepts for deep learning architectures"
    },
    {
      "order": 3,
      "concepts_to_learn": ["Deep Learning", "Attention Mechanism"],
      "relationship": "collectively enable",
      "enables": ["Transformers"],
      "description": "Advanced concepts that together enable understanding Transformers"
    }
  ],
  "total_concepts": 6
}
```

---

## 6. Implementation Roadmap

### Phase 1: Foundation (Week 1-2)

- [ ] **Domain Entities**
  - [ ] Create `Hyperedge` entity in `learntree.domain`
  - [ ] Create `HyperedgeEmbedding` entity
  - [ ] Add EF Core configurations
  - [ ] Generate migration

- [ ] **Storage Layer**
  - [ ] Create `hyperedges` table with JSONB columns
  - [ ] Add GIN indexes for node ID arrays
  - [ ] Create `hyperedge_embeddings` table with pgvector

- [ ] **Ontology Extensions**
  - [ ] Add `AllowsMultipleSources` and `AllowsMultipleTargets` to `RelationshipType`
  - [ ] Seed LearnTree-specific relationship types for hyperedges

### Phase 2: Extraction Pipeline (Week 3-4)

- [ ] **BAML Functions**
  - [ ] Create `ExtractHyperedges` function for LLM extraction
  - [ ] Create `MergeHyperedges` for deduplication
  - [ ] Update `ExpandNode` to emit hyperedge candidates

- [ ] **Sync Integration**
  - [ ] Modify KG sync to detect and create hyperedges
  - [ ] Implement hyperedge merging logic (weight accumulation)
  - [ ] Add hyperedge embedding generation to sync pipeline

### Phase 3: HyperRAG (Week 5-6)

- [ ] **Retrieval System**
  - [ ] Create `HyperedgeEmbeddingRepository`
  - [ ] Implement dual-mode similarity search
  - [ ] Create `HyperRAGService`

- [ ] **Query Processing**
  - [ ] Implement `ExtractQueryKeywords` BAML function
  - [ ] Implement `GenerateHyperRAGResponse` BAML function
  - [ ] Add query type classification

- [ ] **API Endpoints**
  - [ ] Update conversation endpoints to use HyperRAG
  - [ ] Add learning path generation endpoint

### Phase 4: Visualization (Week 7-8)

- [ ] **Frontend Components**
  - [ ] Implement compound node rendering in Cytoscape
  - [ ] Add hyperedge group styling
  - [ ] Create hyperedge context menu

- [ ] **Interaction**
  - [ ] Click on hyperedge group to expand/collapse
  - [ ] Hover on hyperedge edge to see description
  - [ ] Right-click to view hyperedge details

### Phase 5: Algorithms (Week 9-10)

- [ ] **Core Algorithms**
  - [ ] Implement s-walk path finding
  - [ ] Implement minimum hitting set (greedy)
  - [ ] Implement hyperedge centrality metrics

- [ ] **Analysis Features**
  - [ ] Learning path generation via hyperedge traversal
  - [ ] Concept coverage analysis
  - [ ] Relationship importance ranking

### Phase 6: Polish & Optimization (Week 11-12)

- [ ] **Performance**
  - [ ] Optimize hyperedge queries with materialized views
  - [ ] Add caching for frequently accessed hyperedges
  - [ ] Batch embedding generation

- [ ] **UX Refinements**
  - [ ] Add hyperedge creation UI (manual)
  - [ ] Add hyperedge suggestion UI (from predictions)
  - [ ] Polish visualization transitions

---

## Appendix A: Glossary

| Term | Definition |
|------|------------|
| **Hyperedge** | A generalized edge connecting a set of source nodes to a set of target nodes |
| **s-walk** | A path through hyperedges where consecutive edges share at least s nodes |
| **Hitting Set** | A set of nodes that intersects every hyperedge |
| **Hyperedge Centrality** | Measure of a hyperedge's structural importance |
| **Dual Hypergraph** | Transformation where hyperedges become nodes and vice versa |
| **Local Mode** | RAG retrieval based on concept (entity) similarity |
| **Global Mode** | RAG retrieval based on hyperedge (knowledge fragment) similarity |
| **Hybrid Mode** | Combined local and global retrieval |

## Appendix B: References

1. **HyperGraphRAG** - NeurIPS 2025
   - Hypergraph-structured knowledge representation for RAG
   - Dual-mode retrieval (entity + hyperedge)

2. **HyperGraphReasoning** - MIT LAMM, 2026
   - Scientific reasoning over hypergraph-structured literature
   - Scale-free topology discovery
   - Hyperedge path finding for mechanistic inference

3. **SKOS (Simple Knowledge Organization System)** - W3C
   - Foundation ontology for LearnTree's KG layer
   - Extended with hyperedge-aware relationship types

---

*Last updated: January 2026*
