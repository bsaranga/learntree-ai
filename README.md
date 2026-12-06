# LearnTree AI

A local-first, privacy-first note-taking app for macOS. Works fully offline. AI is a future option, not a requirement.

## Stack

| Layer | Technology |
| --- | --- |
| Desktop shell | Tauri 2 (Rust) |
| Frontend | React, TypeScript (strict), Vite, pnpm |
| Backend | C# / .NET Native AOT (`osx-arm64`) |
| Storage | SQLite + FTS5, Markdown note content |

## Architecture

```
React UI  →  Tauri/Rust bridge  →  C# Native AOT backend (child process)
```

- **Rust** is thin: window lifecycle, native menus, and process/transport bridging. No business logic.
- **React** owns the UI and editor only. It never touches the filesystem or SQLite.
- **C#** is the application core: domain logic, notes, persistence, search, and settings.

Communication is a versioned NDJSON request/response protocol over stdio, with correlation IDs and structured errors.

## Principles

Local-first · privacy-first · offline by default · minimal dependencies · explicit contracts · small cohesive modules. No premature optimisation, generalisation, or plugin architecture.

## Scope

Current milestone is a reliable note-taking foundation only. Meeting capture, transcription, AI inference, and cloud sync are future work and intentionally out of scope for now.

Target platform: **macOS (Apple Silicon)**.
