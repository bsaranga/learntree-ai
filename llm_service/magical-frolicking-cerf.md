# Chain of Thought Implementation for ExpandNode

## Overview
Enhance the `ExpandNode` BAML function to use Chain of Thought (CoT) reasoning by passing contextual information about connected nodes, the concept map title, and user's original intent. The reasoning will be exposed in the API response for transparency.

## User Requirements
1. ExpandNode should use CoT reasoning that considers:
   - Connected nodes to the target node (direct neighbors only)
   - Context from those nodes (name, description/explanation if available)
   - Overall concept map title
   - User's original intent/prompt
2. The reasoning process should be exposed in API responses
3. Focus on ExpandNode only (not PeekNode/PeekEdge for now)
4. Do NOT auto-populate peek_description during expansion

## Implementation Plan

### Phase 1: Update BAML Schema (conceptmaps.baml)

**File**: `/Users/bsaranga/projects/learntree-ai/llm_service/baml_src/conceptmaps.baml`

#### 1.1: Define Context Classes

Add these new classes before the ExpandNode function:

```baml
class ConnectedNodeInfo {
    node_name string @description("The name of the connected node")
    description string? @description("Optional description of the connected node, if available")
    relationship_type "incoming" | "outgoing" @description("Whether this node connects TO or FROM the target node")
}

class NodeExpansionContext {
    target_concept string @description("The concept node being expanded")
    connected_nodes ConnectedNodeInfo[] @description("Information about nodes directly connected (1-hop) to the target concept")
    concept_map_title string? @description("The overall title of the concept map")
    user_original_intent string? @description("The user's original prompt for creating this concept map")
}
```

#### 1.2: Define CoT Output Classes

Add these classes to structure the reasoning and output:

```baml
class ChainOfThoughtReasoning {
    context_analysis string @description("Analysis of how the connected nodes relate to the target concept and what they tell us about its position in the knowledge graph")
    holistic_understanding string @description("A holistic understanding of where this concept fits within the broader concept map, considering the user's intent and overall topic")
    expansion_strategy string @description("The strategy for expanding this node: what aspects to cover, how many sub-concepts needed, and why")
}

class ExpandNodeResult {
    reasoning ChainOfThoughtReasoning @description("The chain of thought reasoning process that led to the sub-concepts")
    sub_concepts string[] @description("The list of 1-10 sub-concepts that expand on the target concept")
}
```

#### 1.3: Update ExpandNode Function Signature

Replace the existing `ExpandNode` function (lines 99-117) with:

```baml
function ExpandNode(context: NodeExpansionContext) -> ExpandNodeResult {
  client "GPTOSS20b"
    prompt #"
        {{_.role("system")}}
        You are an expert in concept mapping and knowledge representation.
        Your task is to expand a concept node by generating sub-concepts, using Chain of Thought reasoning.

        Follow this reasoning process:
        1. **Context Analysis**: Examine the connected nodes to understand what aspects of the target concept are already covered by neighboring nodes, and what the connections tell you about the concept's role in the graph.

        2. **Holistic Understanding**: Consider the overall concept map title and user's original intent to understand the broader educational goal. Determine where this concept fits in the knowledge structure.

        3. **Expansion Strategy**: Based on steps 1 and 2, decide what aspects of the concept need expansion, how many sub-concepts are appropriate (1-10), and why this approach serves the learning goal.

        4. **Generate Sub-Concepts**: Create the actual sub-concepts following the expansion strategy.

        Constraints for sub-concepts:
        - Generate between 1 and 10 sub-concepts based on the concept's nature and context
        - Short concept names only; avoid full sentences (noun phrases preferred)
        - Each sub-concept must be directly related to and expand upon the target concept
        - Ensure each sub-concept is distinct (no clumping of similar concepts)
        - Consider complementarity with connected nodes (avoid duplicating what's already covered)
        - Ensure sub-concepts support the user's original learning intent

        {{_.role("user")}}
        Target Concept to Expand: `{{ context.target_concept }}`

        {% if context.concept_map_title %}
        Overall Concept Map Title: `{{ context.concept_map_title }}`
        {% endif %}

        {% if context.user_original_intent %}
        User's Original Learning Intent: `{{ context.user_original_intent }}`
        {% endif %}

        {% if context.connected_nodes|length > 0 %}
        Connected Nodes:
        {% for node in context.connected_nodes %}
        - {{ node.node_name }} ({{ node.relationship_type }}){% if node.description %}: {{ node.description }}{% endif %}
        {% endfor %}
        {% else %}
        Connected Nodes: None (this is a root node)
        {% endif %}

        Think through your reasoning step by step, then provide the sub-concepts.

        {{ ctx.output_format }}
    "#
}
```

#### 1.4: Update Test Case

Replace the existing test (lines 119-124) with:

```baml
test test_expand_node {
  functions [ExpandNode]
  args {
    context {
      target_concept "Quantum Entanglement"
      connected_nodes [
        {
          node_name "Quantum Mechanics"
          relationship_type "incoming"
          description "The fundamental theory describing physical properties at atomic scales"
        },
        {
          node_name "Bell's Theorem"
          relationship_type "outgoing"
        }
      ]
      concept_map_title "Introduction to Quantum Mechanics"
      user_original_intent "Introduce quantum mechanics, covering wave-particle duality, quantum entanglement, superposition, and the uncertainty principle."
    }
  }
}
```

### Phase 2: Update Service Layer (concept_map_service.py)

**File**: `/Users/bsaranga/projects/learntree-ai/llm_service/app/services/concept_map_service.py`

#### 2.1: Add Helper Method to Build Context

Add this new method to the `ConceptMapService` class (around line 220, before `expand_concept`):

```python
def _build_node_expansion_context(
    self,
    concept_node: ConceptNode,
    subgraph_data: dict,
    node_index: dict[str, ConceptNode],
    concept_map_metadata: Optional[ConceptMapMetadata] = None,
    user_prompt: Optional[str] = None,
) -> dict:
    """
    Build the context for node expansion including connected nodes information.

    Args:
        concept_node: The node being expanded
        subgraph_data: The full subgraph data containing nodes and edges
        node_index: Dictionary mapping node IDs to ConceptNode objects
        concept_map_metadata: Metadata containing the concept map title (optional)
        user_prompt: The original user prompt (optional)

    Returns:
        Dictionary with NodeExpansionContext structure for BAML function
    """
    # Get all edges from the subgraph
    edges = subgraph_data.get("edges", [])

    # Find connected nodes (direct neighbors only)
    connected_nodes = []

    for edge in edges:
        # Check if this edge connects to our target node
        if edge["source"] == concept_node.id:
            # Outgoing edge: target node is connected
            target_node = node_index.get(edge["target"])
            if target_node:
                connected_nodes.append({
                    "node_name": target_node.data.name,
                    "description": target_node.data.peek_description,
                    "relationship_type": "outgoing"
                })
        elif edge["target"] == concept_node.id:
            # Incoming edge: source node is connected
            source_node = node_index.get(edge["source"])
            if source_node:
                connected_nodes.append({
                    "node_name": source_node.data.name,
                    "description": source_node.data.peek_description,
                    "relationship_type": "incoming"
                })

    # Build the context object
    context = {
        "target_concept": concept_node.data.name,
        "connected_nodes": connected_nodes,
    }

    # Add optional fields if available
    if concept_map_metadata and concept_map_metadata.concept_map_title:
        context["concept_map_title"] = concept_map_metadata.concept_map_title

    if user_prompt:
        context["user_original_intent"] = user_prompt

    return context
```

#### 2.2: Update expand_concept Method

Modify the `expand_concept` method (lines 221-287) to:

1. Load concept map metadata and user prompt from database
2. Build the expansion context using the helper method
3. Pass the context to BAML function
4. Update response to include reasoning

Key changes needed:
- Line ~231: Load concept map metadata and user prompt (add repository calls)
- Line ~237: Replace `b.stream.ExpandNode(concept_node.data.name)` with context-aware call
- Line ~248-285: Update response handling to include reasoning in output

New method structure:

```python
async def expand_concept(
    self, concept_map_id: str, concept_node: ConceptNode
) -> AsyncGenerator[str, None]:
    """
    Expands a concept node into sub-concepts with Chain of Thought reasoning.

    Args:
        concept_map_id: The ID of the concept map
        concept_node: The node to expand

    Yields:
        SSE formatted messages with reasoning and sub-concepts
    """
    # Load the active subgraph and node index
    subgraph = await self.cm_repository.get_active_concept_map_sub_graph(
        concept_map_id
    )

    if not subgraph:
        yield create_message_data(
            "error", "No active sub-graph found for this concept map."
        )
        return

    # Build node index
    node_index: dict[str, ConceptNode] = {}
    for node in subgraph.graph_data.get("nodes", []):
        node_index[node["id"]] = ConceptNode(**node)

    # Load concept map metadata and user prompt
    concept_map = await self.cm_repository.get_concept_map_by_id(concept_map_id)
    if not concept_map:
        yield create_message_data("error", "Concept map not found.")
        return

    # Build expansion context
    expansion_context = self._build_node_expansion_context(
        concept_node=concept_node,
        subgraph_data=subgraph.graph_data,
        node_index=node_index,
        concept_map_metadata=concept_map.metadata,
        user_prompt=concept_map.user_prompt,
    )

    # Stream the expansion with CoT reasoning
    stream = b.stream.ExpandNode(expansion_context)

    # Track new nodes and commands
    new_nodes = []
    commands = SubGraphCommands(commands=[])
    reasoning_sent = False

    try:
        async for partial in stream:
            # Stream reasoning first (only once, when complete)
            if partial.reasoning and not reasoning_sent:
                # Check if reasoning is complete (all fields present)
                if (partial.reasoning.context_analysis and
                    partial.reasoning.holistic_understanding and
                    partial.reasoning.expansion_strategy):

                    yield create_message_data("reasoning", {
                        "context_analysis": partial.reasoning.context_analysis,
                        "holistic_understanding": partial.reasoning.holistic_understanding,
                        "expansion_strategy": partial.reasoning.expansion_strategy
                    })
                    reasoning_sent = True

            # Stream sub-concepts as they arrive
            if partial.sub_concepts:
                for sub_concept in partial.sub_concepts:
                    if sub_concept not in [n.data.name for n in new_nodes]:
                        # Check if node already exists in graph
                        existing_node = next(
                            (n for n in node_index.values() if n.data.name == sub_concept),
                            None
                        )

                        if not existing_node:
                            # Create new node
                            new_node = create_node(sub_concept, "leaf")
                            new_nodes.append(new_node)

                            # Create edge from parent to new node
                            new_edge = create_edge(concept_node.id, new_node.id)

                            # Add to commands
                            commands.commands.append(
                                GraphCommand(
                                    operation="ADD",
                                    entity_type="NODE",
                                    payload=new_node.model_dump(),
                                )
                            )
                            commands.commands.append(
                                GraphCommand(
                                    operation="ADD",
                                    entity_type="EDGE",
                                    payload=new_edge.model_dump(),
                                )
                            )

                            # Stream the new node
                            yield create_message_data("node", new_node.model_dump())
                        else:
                            # Node exists, just create edge
                            new_edge = create_edge(concept_node.id, existing_node.id)
                            commands.commands.append(
                                GraphCommand(
                                    operation="ADD",
                                    entity_type="EDGE",
                                    payload=new_edge.model_dump(),
                                )
                            )
                            yield create_message_data("edge", new_edge.model_dump())

        # Get final result
        final_result = await stream.get_final_response()

        # Log token usage
        collector = stream.get_collector()
        if collector and collector.usage:
            self.audit_service.log_llm_call(
                function_name="ExpandNode",
                input_tokens=collector.usage.input_tokens,
                output_tokens=collector.usage.output_tokens,
                concept_map_id=concept_map_id,
            )

        # Update parent node type if needed
        if concept_node.data.type == "root":
            commands.commands.append(
                GraphCommand(
                    operation="UPDATE",
                    entity_type="NODE",
                    payload={
                        "id": concept_node.id,
                        "data": {"type": "hub"},
                    },
                )
            )

        # Update parent outgoing count
        commands.commands.append(
            GraphCommand(
                operation="UPDATE",
                entity_type="NODE",
                payload={
                    "id": concept_node.id,
                    "data": {"outgoing": concept_node.data.outgoing + len(new_nodes)},
                },
            )
        )

        # Persist all changes
        await self.cm_repository.apply_graph_commands(subgraph.id, commands)

        yield create_message_data(
            "complete",
            {
                "message": "Expansion complete",
                "new_nodes_count": len(new_nodes),
                "reasoning": {
                    "context_analysis": final_result.reasoning.context_analysis,
                    "holistic_understanding": final_result.reasoning.holistic_understanding,
                    "expansion_strategy": final_result.reasoning.expansion_strategy,
                }
            },
        )

    except Exception as e:
        yield create_message_data("error", str(e))
```

### Phase 3: Update Repository Layer (concept_map_repository.py)

**File**: `/Users/bsaranga/projects/learntree-ai/llm_service/app/repositories/concept_map_repository.py`

#### 3.1: Add Method to Load Full Concept Map

Add this method to the `ConceptMapRepository` class (around line 100):

```python
async def get_concept_map_by_id(
    self, concept_map_id: str
) -> Optional[ConceptMap]:
    """
    Retrieve a concept map by ID including metadata and user prompt.

    Args:
        concept_map_id: The UUID of the concept map

    Returns:
        ConceptMap object if found, None otherwise
    """
    query = select(ConceptMap).where(ConceptMap.id == concept_map_id)
    result = await self.db.execute(query)
    return result.scalar_one_or_none()
```

Note: This may already exist - verify first during implementation.

### Phase 4: Update Response Models (if needed)

**File**: Check if response types need updating in service layer

The SSE messages now include a "reasoning" event type:

```python
# New event type in expand_concept responses:
{
    "event": "reasoning",
    "data": {
        "context_analysis": "...",
        "holistic_understanding": "...",
        "expansion_strategy": "..."
    }
}
```

Frontend consumers of the `/expand/{concept_map_id}` endpoint will now receive reasoning events before node/edge events.

### Phase 5: Generate BAML Client

After updating BAML files, regenerate the client:

```bash
cd /Users/bsaranga/projects/learntree-ai/llm_service
baml-cli generate
```

This will update:
- `/Users/bsaranga/projects/learntree-ai/llm_service/baml_client/types.py` with new classes
- `/Users/bsaranga/projects/learntree-ai/llm_service/baml_client/sync_client.py` and `async_client.py` with updated function signatures

## Critical Files to Modify

1. `/Users/bsaranga/projects/learntree-ai/llm_service/baml_src/conceptmaps.baml` (BAML definitions)
2. `/Users/bsaranga/projects/learntree-ai/llm_service/app/services/concept_map_service.py` (Service layer)
3. `/Users/bsaranga/projects/learntree-ai/llm_service/app/repositories/concept_map_repository.py` (Repository layer - if needed)
4. Run `baml-cli generate` to update client code

## Verification Steps

### 1. Test BAML Function

```bash
cd /Users/bsaranga/projects/learntree-ai/llm_service
baml-cli test -i "ExpandNode:test_expand_node"
```

Expected output:
- Should show reasoning with three components (context_analysis, holistic_understanding, expansion_strategy)
- Should show 1-10 sub-concepts
- Reasoning should reference the connected nodes and overall intent

### 2. Test with Python REPL

```python
from baml_client import b
from baml_client.types import NodeExpansionContext, ConnectedNodeInfo

context = NodeExpansionContext(
    target_concept="Quantum Entanglement",
    connected_nodes=[
        ConnectedNodeInfo(
            node_name="Quantum Mechanics",
            description="Fundamental theory of atomic-scale physics",
            relationship_type="incoming"
        )
    ],
    concept_map_title="Introduction to Quantum Mechanics",
    user_original_intent="Learn about quantum mechanics fundamentals"
)

result = b.ExpandNode(context)
print(f"Reasoning:\n{result.reasoning.context_analysis}")
print(f"\nSub-concepts: {result.sub_concepts}")
```

### 3. Test End-to-End via API

```bash
# Start the service
cd /Users/bsaranga/projects/learntree-ai/llm_service
uvicorn app.main:app --reload

# In another terminal, test the expand endpoint:
curl -X POST "http://localhost:8000/api/v1/conceptmaps/expand/<concept_map_id>" \
  -H "Content-Type: application/json" \
  -d '{
    "id": "<node_id>",
    "name": "Quantum Entanglement",
    "data": {
      "name": "Quantum Entanglement",
      "incoming": 1,
      "outgoing": 0,
      "type": "root",
      "timestamp": "2024-01-01T00:00:00Z"
    }
  }'
```

Expected SSE stream:
1. Event: "reasoning" with three reasoning fields
2. Multiple events: "node" with new sub-concepts
3. Event: "complete" with summary including reasoning

### 4. Verify Database Persistence

After expansion:
1. Check that new nodes were added to the graph
2. Check that edges were created from parent to children
3. Check that parent node type changed from "root" to "hub" if applicable
4. Check that audit log recorded token usage for ExpandNode call

## Edge Cases to Handle

1. **Root node with no connected nodes**: Context should show "None (this is a root node)"
2. **Node with only incoming edges**: Only show incoming connections
3. **Node with only outgoing edges**: Only show outgoing connections
4. **Connected nodes without descriptions**: Skip the description part in context
5. **Missing concept map metadata**: Function should work without title
6. **Missing user prompt**: Function should work without original intent

## Trade-offs and Design Decisions

### ✅ Decided Approaches

1. **Expose reasoning in API**: Provides transparency for debugging and potentially for UI display
2. **Direct neighbors only**: Balances context richness with prompt size and relevance
3. **No auto-populate peek_description**: Avoids extra LLM calls and keeps expansion fast
4. **Focus on ExpandNode only**: Allows us to validate the CoT pattern before expanding to other functions

### 🔄 Future Enhancements (Out of Scope)

1. Enhance PeekNode with contextual awareness
2. Enhance PeekEdge with bidirectional context
3. Auto-populate peek_description during expansion
4. Add caching for frequently accessed node descriptions
5. Add user preference for reasoning verbosity (detailed vs. concise)

## Estimated Impact

- **BAML file changes**: ~100 lines added (new classes + updated function)
- **Service layer changes**: ~150 lines (new helper method + updated expand_concept)
- **Repository layer changes**: ~10 lines (if method doesn't exist)
- **No API contract changes**: The endpoint signature remains the same, only response events are enhanced

## Rollback Strategy

If issues arise:
1. Revert BAML file changes to restore old ExpandNode signature
2. Run `baml-cli generate` to restore old client
3. Revert service layer changes
4. The old simple string-based ExpandNode will work again
