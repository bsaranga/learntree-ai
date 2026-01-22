# LearnTree AI - Knowledge Graph Evolution Plan

This document outlines the technical and product vision for evolving LearnTree's knowledge graph from a simplified visual concept map to a semantic knowledge graph with progressive disclosure.

## Current State

LearnTree currently implements a **visual-friendly concept map**:

| Aspect | Current Implementation |
|--------|------------------------|
| Entity Type | Single type: "Concept" |
| Relationship Type | Single type: implicit "related" |
| Node Classification | Topological (root, leaf, hub, sink, shared) |
| Storage | PostgreSQL JSONB |
| Query Capability | Load/save full subgraphs only |
| Reasoning | None |

This works well for visual exploration but limits advanced functionality like semantic queries, learning path generation, and RAG augmentation.

---

## Target Architecture

### Single Rich Layer + Progressive Disclosure

Instead of maintaining two separate layers (semantic + visual), we will:

1. **Store rich semantic data** - Full entity types, relationship types, embeddings
2. **Render progressively** - UI adapts to user's comfort level via view modes

```
PostgreSQL Instance
├── Existing Tables (KnowledgeGraph, SubGraph, etc.)
├── Apache AGE Extension (graph queries via Cypher)
│   └── learntree_kg graph
│       ├── Typed entity nodes
│       └── Typed relationship edges
└── pgvector Extension (semantic similarity)
    └── Embeddings for all entities
```

### View Modes

| Mode | Nodes | Edges | Target User |
|------|-------|-------|-------------|
| **Simple** (default) | All show as "Concept" | Unlabeled | Beginners |
| **Semantic** | Color-coded by type | Labeled on hover | Intermediate |
| **Expert** | Full metadata visible | Always labeled | Researchers |

---

## Ontology

### Entity Types

| Type | Description | Color |
|------|-------------|-------|
| `concept` | Abstract idea or general notion | Blue |
| `definition` | Formal statement of meaning | Purple |
| `theory` | System of ideas explaining something | Pink |
| `method` | Procedure or technique | Green |
| `example` | Concrete instance or illustration | Amber |
| `application` | Real-world use or implementation | Cyan |

### Relationship Types

| Type | Description | Properties |
|------|-------------|------------|
| `is_a` | Taxonomic/classification | Transitive |
| `part_of` | Compositional | Transitive |
| `prerequisite_for` | Learning dependency | Transitive |
| `contrasts_with` | Opposition or alternative | Symmetric |
| `applies_to` | Domain of application | - |
| `exemplifies` | Instance relationship | - |
| `derived_from` | Historical/theoretical origin | Transitive |
| `related_to` | Generic fallback | Symmetric |

The ontology is defined in code and enforced via:
- LLM prompt constraints
- Backend validation
- TypeScript types

---

## Embeddings

### Recommended: OpenAI text-embedding-3-small

| Aspect | Value |
|--------|-------|
| Dimensions | 1536 |
| Cost | $0.02 / 1M tokens |
| Quality | Sufficient for concept similarity |
| Integration | Simple API call |

At typical usage (100 users, 10 sessions/month), monthly cost is approximately **$0.025**.

### Storage

```sql
-- pgvector for similarity search
CREATE EXTENSION vector;

ALTER TABLE semantic_kg_nodes
ADD COLUMN embedding vector(1536);

CREATE INDEX ON semantic_kg_nodes
USING ivfflat (embedding vector_cosine_ops);
```

### Future Option: Self-Hosted

If scale exceeds 100M tokens/month or privacy requirements emerge, migrate to:
- BGE-M3 (multilingual, 8K context)
- Ollama with nomic-embed-text

---

## Implementation Phases

### Phase 1: Foundation

**Goal:** Add semantic KG infrastructure without changing user experience.

- [ ] Add Apache AGE extension to PostgreSQL
- [ ] Add pgvector extension to PostgreSQL
- [ ] Create `ISemanticKGService` interface
- [ ] Implement basic CRUD for typed entities and relationships
- [ ] Create `IEmbeddingService` with OpenAI integration
- [ ] Define ontology in TypeScript and C#
- [ ] Modify LLM prompts to extract rich entity/relationship types
- [ ] Add backend validation for ontology compliance
- [ ] Store semantic data alongside existing visual data

### Phase 2: Integration

**Goal:** Surface semantic data in the UI progressively.

- [ ] Add view mode toggle (Simple / Semantic / Expert)
- [ ] Implement color-coding by entity type
- [ ] Add relationship labels on hover
- [ ] Enhance peek functionality with semantic context
- [ ] Add "similar concepts" feature using vector search
- [ ] Implement relationship type filtering

### Phase 3: Advanced Features

**Goal:** Unlock the power of the semantic KG.

- [ ] Learning path generation via prerequisite traversal
- [ ] "Find path between X and Y" query
- [ ] Cross-user shared knowledge base (opt-in)
- [ ] RAG-powered contextual chat
- [ ] Knowledge gap analysis
- [ ] Export to standard formats (JSON-LD, RDF)

---

## Product Principles

1. **Store rich, render progressively** - Never lose semantic data; adapt presentation to user level.

2. **Default to simple** - New users see a clean concept map; power users discover depth.

3. **Intellectual honesty** - The rich view shows how knowledge actually connects, not a dumbed-down version.

4. **Single source of truth** - One data layer, multiple views. No sync issues.

5. **Evolvable ontology** - Start with 6 entity types and 8 relationship types. Add based on real usage patterns.

---

## Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Graph storage | Apache AGE | Stays in PostgreSQL, Cypher queries, no new infra |
| Vector storage | pgvector | Native PostgreSQL, simple integration |
| Embeddings | OpenAI text-embedding-3-small | Cheapest, sufficient quality, simple API |
| Ontology formality | Controlled vocabulary (Level 2-3) | Flexible enough to evolve, structured enough to query |
| Dual vs single layer | Single layer + view modes | Simpler architecture, no sync issues |

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Users discovering Semantic view | >20% of active users |
| Learning path feature usage | Track adoption |
| "Similar concepts" click-through | >10% when shown |
| LLM ontology compliance | >95% valid types |
| Query latency (graph traversal) | <200ms p95 |

---

## References

- [Apache AGE Documentation](https://age.apache.org/)
- [pgvector GitHub](https://github.com/pgvector/pgvector)
- [OpenAI Embeddings](https://platform.openai.com/docs/guides/embeddings)
- [SKOS Reference](https://www.w3.org/TR/skos-reference/)

---

*Last updated: January 2026*
