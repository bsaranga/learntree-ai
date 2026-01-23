# LearnTree AI

**LearnTree AI** is an open-source personal knowledge operating system that transforms curiosity into structured, queryable knowledge. Users explore topics through AI-generated knowledge graphs, and the act of exploration itself builds their personal knowledge base—a second brain they can converse with.

## Vision

*"Your knowledge, structured as a graph, queryable by AI."*

Unlike flat documents (Notion, Google Docs) that lose relational context, or vector-only RAG that loses structural relationships, LearnTree preserves **how concepts connect**—enabling AI to traverse relationships and answer questions requiring multi-hop reasoning.

## Core Loop

```
Prompt → Instant seed graph → Curiosity → Click to expand → Graph grows → More to explore → Deeper questions → Better RAG answers → Return
```

**Key Insight**: Exploration IS knowledge building. Users don't "manage" their knowledge base—they explore, and it grows as a side effect.

## Features

### Implemented

- **Graph Seeding**: Generate knowledge graphs from text prompts with foundational concepts
- **Node Expansion**: Click to expand concepts with 3-5 sub-concepts per node
- **Node/Edge Peek**: Get explanations for concepts and relationships
- **Graph Visualization**: Interactive force-directed graph visualization
- **User Authentication**: Cookie-based authentication with Google OAuth support
- **Credit-Based Billing**: Infrastructure for usage-based billing

### In Progress

- **Deep Seeding**: Multi-pass chain-of-thought seeding for richer initial graphs (20-30 nodes)
- **Per-Graph RAG**: Query your knowledge graph with natural language
- **Chat with Graph**: Conversational interface with history and context
- **Web Grounding**: Peek responses with citations and source URLs

### Roadmap

- Universal Chat (cross-graph queries)
- Cross-Graph Concept Linking
- Knowledge Universe meta-visualization
- Push Notifications & Digests
- Browser Extension for passive capture
- Real-time collaboration

## Architecture

### Technology Stack

| Component | Technology |
|-----------|------------|
| **Frontend** | React 19, TypeScript, Vite 7, TanStack Router, TanStack Query, Tailwind CSS v4 |
| **Backend** | ASP.NET Core 9.0, Entity Framework Core |
| **Database** | PostgreSQL with planned Apache AGE (graph queries) and pgvector (embeddings) |
| **LLM Service** | Python with BAML for LLM orchestration |
| **Visualization** | Cytoscape.js for interactive graph rendering |

### Project Structure

```
learntree-ai/
├── frontend/                 # React + TypeScript application
│   ├── src/
│   │   ├── routes/          # TanStack Router file-based routing
│   │   ├── components/      # UI components (shadcn/ui + custom)
│   │   └── lib/             # API client, hooks, utilities
│   └── package.json
├── backend/                  # ASP.NET Core API
│   ├── learntree.api/       # API layer, controllers
│   ├── learntree.application/   # Application logic, DTOs
│   ├── learntree.domain/    # Domain entities
│   ├── learntree.infrastructure/ # Data access, services
│   └── learntree.tests/     # Unit and integration tests
├── llm_service/             # Python LLM service with BAML
└── docs/                    # Project documentation
```

### Knowledge Graph Evolution

LearnTree is evolving from a visual concept map to a semantic knowledge graph with progressive disclosure:

| Mode | Description | Target User |
|------|-------------|-------------|
| **Simple** (default) | All nodes show as "Concept", unlabeled edges | Beginners |
| **Semantic** | Color-coded by entity type, labeled on hover | Intermediate |
| **Expert** | Full metadata visible, always labeled | Researchers |

See [docs/PROJECT_VISION.md](docs/PROJECT_VISION.md) for the complete knowledge graph evolution plan.

## Getting Started

### Prerequisites

- Node.js 18+ (for frontend)
- .NET 9.0 SDK (for backend)
- PostgreSQL 15+
- Python 3.11+ (for LLM service)
- API keys for LLM services (OpenAI, etc.)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/bsaranga/learntree-ai.git
   cd learntree-ai
   ```

2. **Set up the backend:**
   ```bash
   cd backend

   # Create appsettings.Development.json with your configuration
   # See CLAUDE.md for required settings

   dotnet build learntree.sln
   dotnet run --project learntree.api/learntree.api.csproj
   ```
   The API will run on `http://localhost:5000`. Database migrations run automatically on startup.

3. **Set up the frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The frontend will run on `https://localhost:3000`.

4. **Set up the LLM service** (when implemented):
   ```bash
   cd llm_service
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   python main.py
   ```

### Configuration

Create `backend/learntree.api/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "LearnTreeDb": "Host=localhost;Database=learntree;Username=<user>;Password=<password>"
  },
  "Authentication": {
    "Google": {
      "ClientId": "<google-client-id>",
      "ClientSecret": "<google-client-secret>"
    }
  },
  "Resend": {
    "ApiKey": "<resend-api-key>"
  }
}
```

## Usage

1. **Create a Knowledge Graph**: Enter a topic or question to generate an initial concept map
2. **Expand Concepts**: Click on any node to expand it with related sub-concepts
3. **Peek at Concepts**: Hover or click to get detailed explanations
4. **Explore Connections**: Navigate the graph to discover how concepts relate
5. **Query Your Knowledge**: (Coming soon) Ask natural language questions about your graphs

## Documentation

- [CLAUDE.md](CLAUDE.md) - Development guide and architecture details
- [docs/PROJECT_VISION.md](docs/PROJECT_VISION.md) - Knowledge graph evolution plan
- [docs/planning/LEARNTREE_FEATURE_PLANNING.md](docs/planning/LEARNTREE_FEATURE_PLANNING.md) - Feature specifications and roadmap
- [docs/planning/PHASE_0_IMPLEMENTATION.md](docs/planning/PHASE_0_IMPLEMENTATION.md) - Technical implementation guide for foundation features

## Contributing

We welcome contributions! To get started:

1. Check out our [Contributing Guidelines](CONTRIBUTING.md)
2. Browse open issues or submit feature requests on the [Issues](https://github.com/bsaranga/learntree-ai/issues) page
3. Submit pull requests with clear descriptions and tests

## Feedback

We'd love to hear from you! Share feedback via:
- GitHub Issues
- In-app feedback form (coming soon)

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Success Metrics

We're building LearnTree with these targets in mind:

| Metric | Target |
|--------|--------|
| Day 7 retention | 30% |
| Queries per user per week | 5+ |
| Nodes added per session | 10+ |
| Graphs per user | 3+ |

---

*Built with curiosity by the LearnTree AI community.*
