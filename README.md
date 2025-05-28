# LearnTree AI

LearnTree AI generates concept maps with the help of LLMs using web search, and documents that you own.
It provides an interactive, human in the loop interface for quickly creating concept maps.

## Features

- **Automated Concept Map Generation:** Leverage LLMs and web search to generate concept maps from your documents.
- **Human-in-the-Loop Concept Map Creation:** Seamlessly combine AI suggestions with your input for more accurate and relevant maps.
- **Interactive Editing:** Refine and customize maps with an intuitive, human-in-the-loop interface.
- **Document Integration:** Import and analyze your own files for personalized concept mapping.
- **Export Options:** Download maps in various formats for presentations or further editing.

### Architecture

- **Frontend:** React (Next.js), TypeScript, Tailwind CSS
- **Backend:** FastAPI (Python), WebSockets for real-time updates
- **LLM Integration:** OpenAI API (configurable), with support for local models
- **Search:** Web search via SerpAPI or custom connectors
- **Storage:** PostgreSQL for user data and concept maps
- **Authentication:** OAuth2 (Google, GitHub)

### Structure

The repository is organized as follows:

- `frontend/` – Next.js React app (UI, pages, components, styles)
- `lt_llm_server/` – FastAPI backend (API endpoints, LLM integration, WebSocket handlers)
- `db/` – Database migrations and schema files
- `scripts/` – Utility scripts for setup, deployment, or data processing
- `tests/` – Unit and integration tests for both frontend and backend
- `docs/` – Documentation and guides

Legacy or experimental code may be found in folders like `legacy/` or `deprecated/` within the backend.

Configuration files (e.g., `.env`, `docker-compose.yml`, `.gitignore`) are in the project root.