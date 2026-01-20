# LearnTree AI

**LearnTree AI** is an open-source generative AI application that creates interactive, user-readable knowledge graphs from text prompts, enabling intuitive knowledge exploration. Users can visually navigate, expand, and refine knowledge graphs, with a backend knowledge graph ensuring structured, high-quality outputs via Graph RAG. Designed for students, educators, researchers, analysts, and anyone curious about knowledge visualization.

## Features

- **Interactive Knowledge Graphs**: Generate and explore knowledge graphs with a low-latency, visual interface.
- **Expand and Edit**: Add nodes via a chat interface, expand concepts, and delete nodes/edges.
- **Search and Filter**: Easily search and filter nodes within maps.
- **Node Explanations**: Request detailed explanations for concepts, enriched with web search (DeepSearch mode).
- **Graph RAG**: Leverage structured knowledge graphs for high-quality conversational responses.
- **Privacy-First**: User data is encrypted unless explicitly made public.
- **Self-Hosted**: Run locally via Docker for full control.

**Future Plans**:
- Real-time collaboration for team-based map editing.
- Web version with a credit-based system ($1 = 1 credit = N tokens).
- Desktop version using Electron for cross-platform support.
- Gamification (badges, challenges) and external API integration (e.g., Wikipedia).

## Architecture

- **Frontend**: React for a modular, responsive UI with Cytoscape.js for graph visualization.
- **Backend**: Python with a graph database (e.g., Neo4j) for knowledge graph storage and Graph RAG.
- **Graph Engine**:
  - **Knowledge Graph Layer**: Client-side, handles visualization and user interactions (add_nodes, add_edge, expand_node, etc.).
  - **Knowledge Graph Layer**: Server-side, maps knowledge graphs to structured knowledge for robust querying.
- **Communication**: WebSockets for real-time streaming, RESTful APIs for data operations.
- **Deployment**: Self-hosted via Docker, with plans for a cloud-based web version.

## Getting Started

### Prerequisites
- Docker and Docker Compose
- Python 3.8+ (for local development)
- Node.js 16+ (for frontend development)
- API keys for LLM services (e.g., Hugging Face, OpenAI)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/learntree-ai/learntree.git
   cd learntree
   ```
2. Set up environment variables:
   - Create a `.env` file based on `.env.example`.
   - Add your LLM API keys and other configurations.
3. Run with Docker:
   ```bash
   docker-compose up -d
   ```
4. Access the app at `http://localhost:3000`.

### Local Development
- **Frontend**:
  ```bash
  cd frontend
  npm install
  npm start
  ```
- **Backend**:
  ```bash
  cd backend
  python -m venv venv
  source venv/bin/activate  # On Windows: venv\Scripts\activate
  pip install -r requirements.txt
  python main.py
  ```

## Usage
1. **Create a Knowledge Graph**: Enter a prompt in the chat interface to generate a map.
2. **Expand and Edit**: Use the UI to add nodes, connect concepts, or delete elements.
3. **Explore**: Search, filter, or request explanations for nodes.
4. **Sync**: Changes are mapped to a knowledge graph for enhanced conversational responses.

## Contributing
We welcome contributions! To get started:
1. Check out our [Contributing Guidelines](CONTRIBUTING.md).
2. Browse open issues or submit feature requests on the [Issues](https://github.com/learntree-ai/learntree/issues) page.
3. Submit pull requests with clear descriptions and tests.

## Feedback
We’d love to hear from you! Share feedback via:
- In-app feedback form
- Our [website](https://learntree.ai) (coming soon)
- Social media: Follow us on [X](https://x.com/learntreeai) (coming soon)

## License
This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Roadmap
- [ ] Real-time collaboration
- [ ] Desktop app with Electron
- [ ] Web version with credit system
- [ ] Gamification and external API integrations
- [ ] Offline mode for desktop version

## Contact
For questions or support, open an issue or reach out via our [website](https://learntree.ai) (coming soon).

---

*Built with ❤️ by the LearnTree AI community.*