# Backend ↔ frontend communication

How a call travels from the React UI to the C# backend and back.

## Architecture

```
┌─────────────────┐   Tauri IPC    ┌──────────────────┐   NDJSON / stdio   ┌─────────────────┐
│  React (webview)│ ─────────────► │  Rust bridge     │ ─────────────────► │  C# Host (AOT)  │
│  apps/lt-desktop│   invoke()     │  src-tauri/src/  │   stdin / stdout   │  backend/Host   │
│      /src       │ ◄───────────── │  backend.rs      │ ◄───────────────── │  + Application  │
└─────────────────┘   command      └──────────────────┘   one JSON line    └─────────────────┘
```

| Layer | Owns | Does **not** own |
| --- | --- | --- |
| **React** | UI, presentation state | Files, SQLite, process lifecycle |
| **Rust bridge** | Child process, transport, correlation | Domain rules, business logic |
| **C# Host** | Protocol loop, dispatch | UI concerns |
| **C# Application** | Domain behavior (e.g. welcome text) | Transport details |

The frontend never talks to the backend process directly. All traffic goes through the Tauri command layer.

## Transport: NDJSON over stdio

- The Rust bridge **spawns** the C# backend as a managed child process.
- **stdin**: one JSON request object per line.
- **stdout**: one JSON response object per line.
- **stderr**: diagnostics only (never protocol).

Protocol contract and field tables: [`contracts/protocol/README.md`](../contracts/protocol/README.md).

### Request

```json
{"id":"req-1","version":1,"method":"system.welcome","params":{}}
```

### Response (success)

```json
{"id":"req-1","version":1,"result":{"message":"Welcome to LearnTree"}}
```

### Response (error)

```json
{"id":"req-1","version":1,"error":{"code":"unknown_method","message":"Unknown method 'nope'"}}
```

Exactly one of `result` or `error` is present. `id` is echoed for correlation.

## End-to-end: `system_welcome`

1. **UI** (`apps/lt-desktop/src/App.tsx`)

   ```ts
   const message = await invoke<string>("system_welcome");
   ```

2. **Rust command** (`src-tauri/src/lib.rs`) locks the backend handle and calls `Backend::call("system.welcome", {})`.

3. **Rust transport** (`src-tauri/src/backend.rs`)
   - Writes the request line to the child’s stdin
   - Reads one response line from stdout
   - Checks `id` matches, maps `error` to a `Err(String)`, otherwise returns `result`

4. **C# Host** (`backend/Host/Program.cs`)
   - Deserializes the line (source-generated JSON, Native AOT safe)
   - Dispatches `system.welcome` → `WelcomeService` in `backend/Application`
   - Serializes `WelcomeResult` back as one stdout line

5. **UI** renders the returned string under the logo.

## Process lifecycle

- Spawn order: `LEARN_TREE_BACKEND` (explicit path) → AOT publish binary (`backend/Host/bin/Release/net10.0/osx-arm64/publish/LearnTree.Host`) → Debug apphost → `dotnet LearnTree.Host.dll`.
- The backend is started during Tauri `setup`, before the window loads the app.
- If spawn fails, the UI still starts; `system_welcome` returns `backend unavailable: …` instead of crashing the shell.
- When the shell exits, the child is killed (see `Drop` in `backend.rs`).

## Error behavior

| Failure | Where detected | What the UI sees |
| --- | --- | --- |
| Binary missing | Rust `resolve_backend_command` | `backend unavailable: …` |
| Unknown method | C# Host | `unknown_method: …` |
| Unsupported `version` | C# Host | `unsupported_version: …` |
| Malformed line | C# Host | `bad_request: …` |
| Child died / closed stdout | Rust read | `Backend closed stdout…` |
| Correlation `id` mismatch | Rust | `Backend response id mismatch` |

Errors are structured on the wire (`code` + `message`); Rust flattens them to a string for Tauri `invoke`.

## Running and verifying

```bash
# Build the backend
dotnet build backend/Host/Host.csproj

# Optional: standalone AOT binary (preferred at runtime)
dotnet publish backend/Host/Host.csproj -c Release -r osx-arm64

# Desktop app (spawns backend automatically)
cd apps/lt-desktop && pnpm tauri dev
```

Manual protocol smoke test:

```bash
printf '%s\n' '{"id":"req-1","version":1,"method":"system.welcome","params":{}}' \
  | backend/Host/bin/Debug/net10.0/LearnTree.Host
# → {"id":"req-1","version":1,"result":{"message":"Welcome to LearnTree"}}
```

## Rules

- Versioned requests; bump `version` on breaking changes and teach the dispatcher both.
- Correlate every response with `id`.
- Keep Rust as a **transport adapter** — no domain logic.
- C# owns domain behavior; keep it independent of Tauri and the UI.
- No privileged OS/filesystem access from the renderer.
- stdout is protocol-only; anything else breaks framing.
