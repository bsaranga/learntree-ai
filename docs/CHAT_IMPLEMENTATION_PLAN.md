# Streaming Chat Response System Implementation Plan

## Overview

Implement ChatGPT-style streaming responses for LearnTree conversations:
- **Root conversations**: Auto-generated introductory response when graph initializes, with streaming for subsequent messages
- **Node conversations**: Streaming responses with node-specific context (the node itself, neighbors, etc.)

Special handling for root conversation initialization that must wait for concept graph root nodes to be available.

## Original Approach - Analysis

### Strengths
1. **WebSocket for streaming** - Correct choice since HTTP request/response cycle ends before LLM response is ready
2. **Decoupled architecture** - Graph init and chat init as separate concerns is clean
3. **Background task pattern** - Aligns with existing codebase patterns (e.g., `_persist_subgraph_task`)

### Concerns with Polling
The original proposal used polling to wait for root nodes. This has issues:
- **Latency overhead** - Polling interval adds unnecessary delay
- **Resource waste** - Repeated database queries
- **Race conditions** - Graph init could fail silently
- **No timeout strategy** - Risk of infinite polling

### Recommended Change: Event-Driven Coordination
Instead of polling, use `asyncio.Event` for coordination:
1. Graph init registers an event when it starts
2. Chat init's background task awaits the event (with timeout)
3. Graph init fires the event when complete
4. Chat task wakes immediately, no polling needed

---

## Architecture Design

### Sequence Flow: Root Chat Initialization

```
┌──────────┐      ┌──────────────┐     ┌─────────────┐     ┌───────────┐
│ Frontend │      │  LLM Service │     │  Operation  │     │ WebSocket │
│          │      │              │     │  Registry   │     │  Manager  │
└────┬─────┘      └──────┬───────┘     └──────┬──────┘     └─────┬─────┘
     │                   │                    │                  │
     │ 1. POST /cgraphs/create               │                  │
     │──────────────────►│                    │                  │
     │ ◄────────────────│ {concept_graph_id} │                  │
     │                   │                    │                  │
     │ 2. GET /cgraphs/initialize/{id}       │                  │
     │──────────────────►│                    │                  │
     │                   │ Register event    │                  │
     │                   │───────────────────►│                  │
     │                   │                    │                  │
     │◄─ ─ ─ ─ ─ ─ ─ ─ ─│ (HTTP Streaming: root nodes)         │
     │                   │                    │                  │
     │ 3. POST /conversations/{id}/root/chat │                  │
     │──────────────────►│                    │                  │
     │                   │                    │                  │
     │◄──────────────────│ {operation_id}    │                  │
     │                   │                    │                  │
     │                   │ Background Task:   │                  │
     │                   │ await event        │                  │
     │                   │───────────────────►│                  │
     │                   │                    │                  │
     │                   │ (Graph init completes, fires event)  │
     │                   │◄───────────────────│                  │
     │                   │                    │                  │
     │                   │ Fetch root nodes   │                  │
     │                   │ Build context      │                  │
     │                   │ Call LLM           │                  │
     │                   │                    │                  │
     │                   │ Stream tokens via WS                 │
     │                   │──────────────────────────────────────►│
     │◄──────────────────────────────────────────────────────────│
     │   (chat_stream_chunk messages)        │                  │
     │                   │                    │                  │
     │                   │ Persist message    │                  │
```

### Key Components

#### 1. Operation Registry (New)
Coordinates async operations without polling.

**File**: `llm_service/app/core/operation_registry.py`

```python
class OperationRegistry:
    """Event-driven coordination for background tasks."""

    async def register_operation(self, op_id: str) -> asyncio.Event
    async def complete_operation(self, op_id: str, result: Any)
    async def wait_for_operation(self, op_id: str, timeout: float) -> Tuple[bool, Any]
    async def fail_operation(self, op_id: str, error: str)
    async def cleanup(self, op_id: str)
```

#### 2. WebSocket Chat Stream Messages (New)
Extend existing WebSocket message types.

**File**: `llm_service/app/schemas/websocket.py`

```python
# Add to WSMessageType enum
CHAT_STREAM_START = "chat_stream_start"
CHAT_STREAM_CHUNK = "chat_stream_chunk"
CHAT_STREAM_END = "chat_stream_end"
CHAT_STREAM_ERROR = "chat_stream_error"

class WSChatStreamStart(WSMessageBase):
    operation_id: str
    conversation_id: str
    message_id: str

class WSChatStreamChunk(WSMessageBase):
    operation_id: str
    content: str          # Token delta
    sequence: int         # For ordering

class WSChatStreamEnd(WSMessageBase):
    operation_id: str
    message_id: str
    final_content: str    # Complete message

class WSChatStreamError(WSMessageBase):
    operation_id: str
    code: str
    message: str
    recoverable: bool
```

#### 3. Chat Stream Service (New)
Handles LLM calls and WebSocket streaming.

**File**: `llm_service/app/services/chat_stream_service.py`

```python
class ChatStreamService:
    async def stream_root_chat_response(
        self,
        conversation_id: str,
        operation_id: str,
        client_id: str,
        wait_for_graph: bool = True,
    ):
        """Stream an AI response to the root conversation."""

        # 1. Wait for graph init if needed
        if wait_for_graph:
            success, root_nodes = await self.operation_registry.wait_for_operation(
                f"graph_init:{concept_graph_id}",
                timeout=30.0
            )
            if not success:
                await self._send_error(client_id, operation_id, "timeout", "Graph initialization timed out")
                return

        # 2. Build context from root nodes + conversation history
        context = await self._build_chat_context(conversation_id, root_nodes)

        # 3. Stream LLM response via WebSocket
        await self._stream_llm_response(client_id, operation_id, conversation_id, context)

        # 4. Persist message
        await self._persist_message(conversation_id, final_content)
```

#### 4. BAML Chat Function (New)
Streaming chat completion function.

**File**: `llm_service/baml_src/conversations.baml`

```baml
function RootConversationResponse(
    user_prompt: string,
    root_concepts: string[],
    field_tags: string[],
    conversation_history: Message[]
) -> string {
    client "anthropic/claude-sonnet-4-20250514"
    prompt #"
        {{ _.role("system") }}
        You are a knowledgeable assistant helping a user explore a knowledge graph.

        The user asked: "{{ user_prompt }}"

        The knowledge graph covers these foundational concepts:
        {% for concept in root_concepts %}
        - {{ concept }}
        {% endfor %}

        Field/discipline tags: {{ field_tags | join(", ") }}

        {% if conversation_history %}
        {{ _.role("user") }}
        Previous conversation:
        {% for msg in conversation_history %}
        {{ _.role(msg.role) }}
        {{ msg.content }}
        {% endfor %}
        {% endif %}

        {{ _.role("user") }}
        Provide a helpful introduction to this knowledge domain based on the concepts above.
        Mention 2-3 specific concepts from the list and explain how they relate.
        Keep your response conversational and engaging.
    "#
}
```

#### 5. Node Conversation Streaming
Node conversations follow a simpler flow (no graph init wait needed).

**File**: `llm_service/baml_src/conversations.baml`

```baml
function NodeConversationResponse(
    node_name: string,
    node_context: NodeContext,
    user_message: string,
    conversation_history: Message[]
) -> string {
    client "anthropic/claude-sonnet-4-20250514"
    prompt #"
        {{ _.role("system") }}
        You are helping a user understand the concept "{{ node_name }}" in depth.

        ## This Concept
        {% if node_context.peek_description %}
        Description: {{ node_context.peek_description }}
        {% endif %}

        ## Related Concepts
        {% if node_context.parent_nodes %}
        Parent concepts: {{ node_context.parent_nodes | join(", ") }}
        {% endif %}
        {% if node_context.child_nodes %}
        Sub-concepts: {{ node_context.child_nodes | join(", ") }}
        {% endif %}
        {% if node_context.neighbors %}
        Related: {{ node_context.neighbors | join(", ") }}
        {% endif %}

        {% if conversation_history %}
        ## Conversation History
        {% for msg in conversation_history %}
        {{ _.role(msg.role) }}
        {{ msg.content }}
        {% endfor %}
        {% endif %}

        {{ _.role("user") }}
        {{ user_message }}

        Focus your answer on "{{ node_name }}" and its relationships to related concepts.
    "#
}
```

---

## API Changes

### New Endpoint: Send Chat Message with Streaming Response

**POST** `/api/llm/conversations/{concept_graph_id}/root/chat`

```python
class RootChatRequest(BaseModel):
    content: str                    # User message (empty for initial response)
    wait_for_graph: bool = True     # Wait for graph init to complete

class ChatOperationResponse(BaseModel):
    operation_id: str               # Track streaming via WebSocket
    conversation_id: str
    user_message_id: Optional[str]  # ID of saved user message (if content provided)
    assistant_message_id: str       # Pre-allocated ID for assistant response
    status: str = "processing"      # processing → streaming → complete
```

### New Endpoint: Node Chat Message with Streaming Response

**POST** `/api/llm/conversations/{concept_graph_id}/nodes/{cg_node_id}/chat`

```python
class NodeChatRequest(BaseModel):
    content: str                    # User message (required for node chats)

# Response is same ChatOperationResponse
```

**Flow for node conversations:**
1. HTTP request creates user message, returns immediately with operation_id
2. Background task builds node context (from AGE graph)
3. Calls BAML NodeConversationResponse with streaming
4. Streams tokens via WebSocket
5. Persists assistant message

### Modified: Graph Initialization

Update `initialize_concept_graph` to:
1. Register operation event at start
2. Fire event with root node names at completion
3. Store root nodes briefly for quick access

---

## Implementation Files

### Backend (LLM Service)

| File | Action | Description |
|------|--------|-------------|
| `app/core/operation_registry.py` | **Create** | Event-driven operation coordination |
| `app/schemas/websocket.py` | **Modify** | Add chat stream message types |
| `app/services/chat_stream_service.py` | **Create** | LLM streaming and WebSocket delivery |
| `app/services/conversation_service.py` | **Modify** | Add context building methods |
| `app/services/concept_graph_service.py` | **Modify** | Register/fire events during init |
| `app/routes/conversations.py` | **Modify** | Add `/root/chat` and `/nodes/{id}/chat` endpoints |
| `baml_src/conversations.baml` | **Create** | BAML chat functions (root + node) |

### Frontend

| File | Action | Description |
|------|--------|-------------|
| `lib/llm-service/websocket-types.ts` | **Modify** | Add chat stream types |
| `lib/llm-service/conversations.ts` | **Modify** | Add `useSendRootChat` and `useSendNodeChat` hooks |
| `components/app/chat.tsx` | **Modify** | Handle streaming responses for both modes |

---

## Error Handling

### Timeout Strategy

| Operation | Timeout | Recovery |
|-----------|---------|----------|
| Wait for graph init | 30s | Send error, offer retry |
| LLM streaming | 60s | Send partial, log |
| WebSocket delivery | 5s | Retry 3x, then drop |

### Error Flow

```
Error occurs in background task
        │
        ▼
Send WSChatStreamError to client
{
  operation_id: "...",
  code: "timeout" | "llm_error" | "internal_error",
  message: "Human-readable explanation",
  recoverable: true | false
}
        │
        ▼
Frontend shows error notification
with retry button if recoverable
```

---

## Implementation Order

### Phase 1: Core Infrastructure
1. Create `OperationRegistry` service
2. Add chat stream WebSocket message types
3. Update frontend WebSocket types

### Phase 2: Graph Init Integration
4. Modify `initialize_concept_graph` to register/fire events
5. Add root node caching for quick access

### Phase 3: Root Chat Streaming
6. Create BAML `RootConversationResponse` function
7. Create `ChatStreamService` with root chat logic
8. Add `/root/chat` endpoint
9. Implement auto-intro on graph init

### Phase 4: Node Chat Streaming
10. Create BAML `NodeConversationResponse` function
11. Add node context building (fetch neighbors from AGE)
12. Add `/nodes/{id}/chat` endpoint

### Phase 5: Frontend Integration
13. Create `useSendRootChat` and `useSendNodeChat` hooks
14. Update `chat.tsx` for streaming display (both modes)
15. Add typing indicator during streaming

### Phase 6: Polish
16. Error handling and retry logic
17. Loading states and UX polish
18. Test both root and node flows end-to-end

---

## Verification Plan

1. **Unit Tests**
   - OperationRegistry event coordination
   - WebSocket message serialization
   - Context building logic

2. **Integration Tests**
   - Full flow: graph init → chat init → streaming response
   - Timeout handling
   - WebSocket disconnect recovery

3. **Manual Testing**
   - Create new concept graph
   - Observe streaming response in UI
   - Test error scenarios (disconnect, timeout)
   - Verify message persistence

---

## Documentation Updates

Update these docs after implementation:
- `/docs/CONVERSATIONS.md` - Add streaming section
- `/llm_service/CLAUDE.md` - Document BAML chat function
- `CLAUDE.md` - Update conversation API section

---

*Created: January 2025*
