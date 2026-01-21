# LearnTree Feature Planning

> A living document anchoring the development of LearnTree AI

---

## Vision

**LearnTree AI** is a personal knowledge operating system that transforms curiosity into structured, queryable knowledge. Users explore topics through AI-generated knowledge graphs, and the act of exploration itself builds their personal knowledge base—a second brain they can converse with.

### Core Value Proposition

*"Your knowledge, structured as a graph, queryable by AI."*

Unlike flat documents (Notion, Google Docs) that lose relational context, or vector-only RAG that loses structural relationships, LearnTree preserves **how concepts connect**—enabling AI to traverse relationships and answer questions requiring multi-hop reasoning.

### The Core Loop

```
Prompt → Instant seed graph → Curiosity → Click to expand → Graph grows → More to explore → Deeper questions → Better RAG answers → Return
```

**Key Insight**: Exploration IS knowledge building. Users don't "manage" their knowledge base—they explore, and it grows as a side effect.

---

## Current State

### What Works

| Feature | Status |
|---------|--------|
| Graph seeding from prompt (root nodes only) | ✅ Implemented |
| Node expansion (3-5 sub-concepts per click) | ✅ Implemented |
| Node/Edge peek (basic, no web grounding) | ✅ Implemented |
| Graph visualization (force-directed) | ✅ Implemented |
| Chat panel component (UI only) | ✅ Implemented |
| User authentication | ✅ Implemented |
| Credit-based billing infrastructure | ✅ Implemented |

### In Progress / Needs Completion

These foundational features must be completed before tackling new features:

| Feature | Current State | What's Needed |
|---------|---------------|---------------|
| **Full graph seeding** | Seeds root nodes only | Chain-of-thought mechanism to seed usable depth (10-20+ nodes) on initial prompt |
| **Web grounding for peek** | Peek returns LLM-only response | Integrate search API, fetch sources, cite in response |
| **Chat with graph** | UI component exists | Implement per-graph RAG, conversation history, context retrieval |
| **Per-graph RAG** | Not implemented | Node embeddings, similarity search, context injection into LLM |

### Current Limitations

| Limitation | Impact |
|------------|--------|
| Shallow initial seeding | User must click many times to get useful graph |
| No web grounding | Peek responses may hallucinate, no citations |
| Chat is non-functional | Core value prop (queryable knowledge) not delivered |
| Graphs are isolated islands | No cross-domain insights |
| No universal entry point | Users must choose a graph first |
| No return triggers | Retention depends on user memory |
| No passive growth | Requires active sessions |

---

## Strategic Priorities

### Priority 1: Retention & Return Triggers

**Problem**: First session is magical, but there's no habit loop. Users have no trigger to return.

**Solution**: Make LearnTree the default place to ask questions, not just explore topics.

### Priority 2: Cross-Graph Intelligence

**Problem**: Knowledge is fragmented across isolated graphs. No emergent insights.

**Solution**: Connect graphs through shared concepts and enable cross-domain RAG.

### Priority 3: Passive Growth

**Problem**: Graph only grows during active exploration sessions.

**Solution**: Enable knowledge capture from daily browsing/reading without active sessions.

---

## Feature Specifications

### Feature 1: Universal Chat (Home Screen)

#### Overview

Replace the current entry point with a single chat interface that queries ALL user graphs. This becomes the primary reason to return to LearnTree.

#### User Experience

```
┌─────────────────────────────────────────────────────────────┐
│  LearnTree                                    [New Graph +] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│         Ask your knowledge base anything                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ What's the relationship between gradient descent      │  │
│  │ and economic optimization?                            │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│  Your Knowledge Base                                        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │ Machine     │ │ Economics   │ │ Philosophy  │           │
│  │ Learning    │ │             │ │             │           │
│  │ 234 nodes   │ │ 156 nodes   │ │ 89 nodes    │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
│                                                             │
│  Recent Explorations                                        │
│  • Attention mechanisms (2 hours ago)                       │
│  • Market equilibrium (yesterday)                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### Behavior

1. **Query routing**: When user asks a question, system identifies relevant graph(s) based on semantic similarity
2. **Multi-graph RAG**: If query spans domains, pull context from multiple graphs
3. **Source attribution**: Show which graph(s) contributed to the answer
4. **Quick actions**: From answer, user can "Explore this in [Graph Name]" to dive into visualization

#### Technical Considerations

- Semantic search across all graph node embeddings
- Relevance scoring to select top-k graphs for context
- Response should cite which graphs contributed
- Fallback: if no relevant graph exists, offer to create one

#### Success Metrics

- Return visit rate (target: 40%+ weekly return)
- Queries per user per week
- Cross-graph query percentage

---

### Feature 2: Cross-Graph Concept Linking

#### Overview

Automatically detect when the same concept exists across multiple graphs and create soft links between them. This enables cross-domain insights and improves RAG quality.

#### How It Works

```
User's Graphs:
├── Machine Learning
│   └── Contains: "optimization", "loss function", "probability"
├── Economics
│   └── Contains: "optimization", "utility function", "probability"
└── Statistics
    └── Contains: "probability", "distribution", "inference"

System Detects:
• "optimization" appears in ML + Economics → LINK
• "probability" appears in ML + Economics + Statistics → LINK

Result:
• Query about "probability" pulls context from all three domains
• User discovers unexpected connections between fields
```

#### Implementation Approach

**Step 1: Concept Fingerprinting**
- Generate embedding for each node (name + description)
- Store in vector index partitioned by user

**Step 2: Similarity Detection**
- On graph creation/update, check new nodes against existing nodes
- Threshold: cosine similarity > 0.85 = candidate match
- Secondary check: LLM confirmation for borderline cases

**Step 3: Link Storage**
- Store as soft links in database (don't modify original graphs)
- Link table: `(user_id, node_a_id, node_b_id, similarity_score, link_type)`

**Step 4: RAG Enhancement**
- When querying a graph, also retrieve linked nodes from other graphs
- Weight by relevance and similarity score

#### User-Facing Features

1. **"Also in" indicator**: When viewing a node, show "This concept also appears in: [other graphs]"
2. **Cross-reference exploration**: Click to jump to same concept in different domain
3. **Connection insights**: "Your understanding of X in [Graph A] enriches your understanding of Y in [Graph B]"

#### Success Metrics

- Number of cross-graph links created per user
- Cross-graph context usage in RAG responses
- User engagement with "also in" suggestions

---

### Feature 3: Knowledge Universe View (Meta-Graph)

#### Overview

A zoomed-out visualization showing all user's graphs as nodes, with edges representing shared concepts or thematic overlap. Users can see their entire knowledge landscape.

#### User Experience

```
┌─────────────────────────────────────────────────────────────┐
│  Your Knowledge Universe                     [Zoom to Graph]│
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                    ┌──────────┐                             │
│                    │Statistics│                             │
│                    │ 89 nodes │                             │
│                    └────┬─────┘                             │
│                         │ probability                       │
│         ┌───────────────┼───────────────┐                   │
│         │               │               │                   │
│    ┌────┴─────┐    ┌────┴─────┐    ┌────┴─────┐            │
│    │ Machine  │────│Economics │    │Philosophy│            │
│    │ Learning │    │          │    │          │            │
│    │ 234 nodes│    │ 156 nodes│    │ 89 nodes │            │
│    └──────────┘    └──────────┘    └──────────┘            │
│         │ optimization  │                                   │
│         └───────────────┘                                   │
│                                                             │
│  Edge labels show connecting concepts                       │
│  Click any graph to zoom in                                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### Features

1. **Graph-as-node visualization**: Each knowledge graph is a single node
2. **Edge = shared concepts**: Lines between graphs labeled with connecting concepts
3. **Size = depth**: Larger nodes = more concepts
4. **Clustering**: Related domains cluster together
5. **Zoom interaction**: Click to dive into any graph

#### When to Build

Build this AFTER Feature 2 (Concept Linking) is working, as it depends on having cross-graph connections to visualize.

---

### Feature 4: Push Notifications & Digests

#### Overview

Don't wait for users to remember LearnTree exists. Push value to them through email digests and notifications.

#### Weekly Digest Email

```
Subject: Your LearnTree Weekly: 3 new connections discovered

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Your Knowledge Base This Week
• 3 graphs • 479 total concepts • 12 new nodes added

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Connection Discovered 🔗

Your Economics graph's "incentive structures" connects to
your Machine Learning graph's "reward functions"

Both concepts deal with optimizing behavior through feedback
mechanisms—one in human systems, one in artificial agents.

[Explore this connection →]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Concept of the Week: Attention Mechanisms
From your Machine Learning graph

"A technique allowing models to focus on relevant parts of
input when producing output, inspired by human cognition."

[Expand your understanding →]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

#### Daily Concept (Optional, User-Configurable)

- Morning notification with one concept from their graphs
- Spaced repetition style: surfaces concepts they haven't engaged with recently
- One-tap to explore further

#### Trigger-Based Notifications

| Trigger | Notification |
|---------|--------------|
| New cross-graph connection found | "Your [Graph A] and [Graph B] share a connection: [concept]" |
| Graph milestone | "Your Machine Learning graph just hit 200 concepts!" |
| Stale graph reminder | "It's been 2 weeks since you explored [Graph]. Pick up where you left off?" |

#### User Controls

- Email frequency: Daily / Weekly / Never
- Push notifications: On / Off
- Quiet hours configuration

---

### Feature 5: Browser Extension (Passive Capture)

#### Overview

Capture knowledge from daily browsing without requiring active LearnTree sessions. Graph grows passively.

#### Core Functionality

1. **Highlight & Capture**
   - User highlights text on any webpage
   - Right-click → "Add to LearnTree"
   - Select target graph or create new one
   - LLM extracts concepts and adds to graph

2. **Article Summarize**
   - Click extension on any article
   - Extracts key concepts
   - Suggests which existing graph to add to (or new graph)
   - One-click to add

3. **Quick Query**
   - Popup chat interface
   - Query your knowledge base without leaving current page
   - "What do I know about [topic]?"

#### User Experience

```
┌─────────────────────────────────────┐
│ 🌳 LearnTree                    ✕   │
├─────────────────────────────────────┤
│                                     │
│ Selected text:                      │
│ "Transformers use self-attention    │
│ mechanisms to process sequences..." │
│                                     │
│ Add to graph:                       │
│ ○ Machine Learning (234 nodes)      │
│ ○ Create new graph                  │
│                                     │
│ Extracted concepts:                 │
│ • Transformers                      │
│ • Self-attention                    │
│ • Sequence processing               │
│                                     │
│ [Add to Knowledge Base]             │
│                                     │
└─────────────────────────────────────┘
```

#### Technical Considerations

- Manifest V3 for Chrome/Edge
- Firefox compatibility
- Sync with user's LearnTree account
- Offline queue for captures when offline

#### Priority

Build AFTER core retention features (Universal Chat, Digests) are proven. This is a growth accelerator, not a retention fix.

---

### Feature 6: On-Demand Bridge Generation

#### Overview

User explicitly asks LearnTree to find connections between two graphs that don't obviously overlap.

#### User Experience

```
User: "How does my Philosophy knowledge connect to my Machine Learning knowledge?"

LearnTree: I found several bridges between your Philosophy and
Machine Learning graphs:

1. Epistemology ↔ Validation & Generalization
   Philosophy asks "how do we know what's true?" ML asks
   "how do we know our model will work on new data?"
   Both grapple with the problem of induction.

2. Ethics ↔ Fairness & Bias
   Philosophical frameworks for right action directly inform
   how we evaluate ML systems for discriminatory outcomes.

3. Philosophy of Mind ↔ Neural Networks
   Questions about consciousness and cognition parallel
   debates about whether neural networks "understand."

[Create bridge graph] [Add connections to existing graphs]
```

#### Behavior

1. User requests bridge between two graphs
2. LLM analyzes both graphs' concepts
3. Generates thematic bridges with explanations
4. User can:
   - Create a new "bridge graph" with these connections
   - Add edges to existing graphs
   - Dismiss if not useful

#### When to Build

After Feature 2 (automatic linking) is working. This is the manual/explicit version for non-obvious connections.

---

## Implementation Roadmap

### Phase 0: Foundation Completion (Prerequisite)

Complete these before building new features—they deliver the core value proposition.

| Feature | Effort | Impact | Dependencies |
|---------|--------|--------|--------------|
| Chain-of-thought graph seeding | Medium | Critical | None |
| Per-graph RAG implementation | Medium | Critical | Node embeddings |
| Chat with graph (history + context) | Medium | Critical | Per-graph RAG |
| Web grounding for peek | Medium | High | Search API integration |

**Goal**: First session delivers real value—usable graph, queryable knowledge, grounded answers.

**Why this comes first**: Without functional RAG and deeper seeding, the retention features have nothing to retain users *for*. The core loop must work before we optimize for return visits.

---

### Phase 1: Retention Foundation

| Feature | Effort | Impact |
|---------|--------|--------|
| Universal Chat Home Screen | Medium | High |
| Weekly Email Digest | Low | Medium |
| Cross-Graph Concept Linking (backend) | Medium | High |

**Goal**: Users have a reason to return and get cross-domain value.

### Phase 2: Intelligence Layer

| Feature | Effort | Impact |
|---------|--------|--------|
| "Also in" UI indicators | Low | Medium |
| Cross-graph RAG enhancement | Medium | High |
| Connection discovery notifications | Low | Medium |

**Goal**: Cross-graph intelligence becomes visible and valuable.

### Phase 3: Visualization & Growth

| Feature | Effort | Impact |
|---------|--------|--------|
| Knowledge Universe meta-graph | Medium | Medium |
| On-demand bridge generation | Medium | Medium |
| Browser extension | High | High |

**Goal**: Users can see their knowledge landscape and grow it passively.

### Phase 4: Scale & Social

| Feature | Effort | Impact |
|---------|--------|--------|
| Public graph sharing | Medium | Medium |
| Graph forking | Medium | Medium |
| Trending explorations | Low | Low |
| Team/shared graphs | High | High |

**Goal**: Network effects and B2B opportunities.

---

## Success Metrics

### Retention Metrics

| Metric | Current | Target |
|--------|---------|--------|
| Day 1 retention | ? | 50% |
| Day 7 retention | ? | 30% |
| Day 30 retention | ? | 20% |
| Weekly active users (WAU) | ? | Track |

### Engagement Metrics

| Metric | Target |
|--------|--------|
| Queries per user per week | 5+ |
| Nodes added per session | 10+ |
| Cross-graph queries (% of total) | 20%+ |
| Email digest open rate | 40%+ |

### Value Metrics

| Metric | Target |
|--------|--------|
| Graphs per user | 3+ |
| Total nodes per user | 500+ |
| Cross-graph links per user | 50+ |

---

## Open Questions

1. **Graph merging**: Should users be able to merge two graphs into one? What happens to the links?

2. **Concept disambiguation**: "Bank" in finance vs. "bank" in geography. How to handle?

3. **Graph privacy**: When sharing graphs, how to handle linked concepts from private graphs?

4. **Mobile experience**: Is the graph visualization viable on mobile, or do we need a chat-first mobile UI?

5. **Collaboration model**: Real-time co-editing vs. fork-and-merge? What's the right model for shared graphs?

---

## Appendix: Technical Architecture Notes

### Cross-Graph Linking Data Model

```sql
-- Soft links between nodes across graphs
CREATE TABLE concept_links (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id),
    source_node_id UUID NOT NULL REFERENCES nodes(id),
    target_node_id UUID NOT NULL REFERENCES nodes(id),
    similarity_score FLOAT NOT NULL,
    link_type VARCHAR(50), -- 'semantic', 'user_created', 'llm_suggested'
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(source_node_id, target_node_id)
);

-- Index for fast lookup
CREATE INDEX idx_concept_links_user ON concept_links(user_id);
CREATE INDEX idx_concept_links_source ON concept_links(source_node_id);
CREATE INDEX idx_concept_links_target ON concept_links(target_node_id);
```

### Universal Chat Query Flow

```
1. User submits query
2. Generate query embedding
3. Search all user's graph nodes by embedding similarity
4. Select top-k relevant graphs (threshold: similarity > 0.7)
5. For each relevant graph:
   a. Retrieve local context (nearby nodes)
   b. Retrieve linked nodes from other graphs
6. Construct RAG prompt with multi-graph context
7. Generate response with source attribution
8. Return response + suggested exploration paths
```

---

*Last updated: January 21, 2025*
*Document owner: LearnTree Team*
