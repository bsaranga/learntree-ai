# Plan: settings.json vault configuration

## Goal
App config lives in **`settings.json`**, **validated against a real JSON Schema** with **unknown fields rejected**. v1 surface: `vaults[]` of `{ name, path }`. UI lists vaults; the app may add entries later. User can edit the file by hand.

## Architecture

```
schemas/settings.schema.json   ← canonical contract
settings.json  →  strict parse + validate  →  FileSettingsStore  →  SettingsService  →  Host NDJSON
                                                                                         ↑
React  ←  invoke("vaults_list")  ←  Rust bridge
```

**Owner:** C# owns the settings file. React never touches the filesystem.

### File location (confirmed)
`~/Library/Application Support/LearnTree/settings.json`

First run: create folder + file with defaults if missing.

---

## Schema contract

### Canonical file — `schemas/settings.schema.json` (draft 2020-12)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://learntree.ai/schemas/settings.schema.json",
  "title": "LearnTree settings",
  "type": "object",
  "additionalProperties": false,
  "required": ["vaults"],
  "properties": {
    "vaults": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["name", "path"],
        "properties": {
          "name": { "type": "string", "minLength": 1 },
          "path": { "type": "string", "minLength": 1 }
        }
      }
    }
  }
}
```

- **`additionalProperties: false`** at every level → unknown fields are invalid.
- **No `schemaVersion` in v1.** Breaking changes later can add `schemaVersion` **with** a schema bump (both files together).
- Document schema in `docs/settings.md` (optional).

### Default file (first run)
```json
{ "vaults": [] }
```

### Type rules (beyond JSON Schema)
| Field | Extra rules (C# validator) |
| --- | --- |
| `vaults[].name` | Trimmed non-empty |
| `vaults[].path` | Absolute after `~` expansion; no `..` segments; duplicate paths rejected (case-insensitive) |

---

## Runtime validation (AOT-safe)

Native AOT cannot rely on reflection-heavy schema libraries. Two layers:

1. **Strict deserialize (enforces `additionalProperties: false`)**  
   `System.Text.Json` with source-gen context and **`JsonUnmappedMemberHandling.Disallow`** — any unknown property → parse error. Same effect as the schema for extra fields.

2. **Typed checks** (`SettingsFile.Load`): required fields present, `name`/`path` rules above. On failure: structured error (`bad_request` / `io_error`); **never overwrite** the user file.

**Optional full JSON Schema evaluation** (if we want 100% schema parity in CI or the app): `JsonSchema.Net` in a **tests project** first (not in AOT Host unless the package verifies Native AOT). Host stays on strict STJ.

| Layer | Tool | Where |
| --- | --- | --- |
| Canonical contract | `schemas/settings.schema.json` | repo |
| Editor hint | `$schema` comment in docs; VS Code can point at it | human |
| Runtime (AOT) | source-gen STJ + `UnmappedMemberHandling.Disallow` + C# validators | Host |
| CI / tests | JSON Schema validation of fixtures (e.g. `JsonSchema.Net` in `LearnTree.Tests`) | tests |

### C# types
```csharp
public sealed record AppSettings(
    [property: JsonPropertyName("vaults")] IReadOnlyList<VaultEntry> Vaults);

public sealed record VaultEntry(
    [property: JsonPropertyName("name")] string Name,
    [property: JsonPropertyName("path")] string Path);

public sealed record VaultInfo(
    [property: JsonPropertyName("name")] string Name,
    [property: JsonPropertyName("path")] string Path,
    [property: JsonPropertyName("exists")] bool Exists);
```

Registered on **`ProtocolJsonContext`** (or a dedicated `SettingsJsonContext` with the same options).

### TypeScript mirror
```ts
export type VaultEntry = { name: string; path: string };
export type AppSettings = { vaults: VaultEntry[] };
export type VaultInfo = VaultEntry & { exists: boolean };
```

---

## Protocol (NDJSON v1)
| Method | Params | Result |
| --- | --- | --- |
| `vaults.list` | — | `{ vaults: VaultInfo[] }` |
| `vaults.add` | `{ name, path }` | `{ vault: VaultInfo }` |

Errors: `bad_request` (schema/validation), `io_error`, `already_exists`, `not_found`.

### Tauri
`vaults_list()`, `vaults_add(name, path)`, `dialog_pick_folder()`.

---

## Implementation step 1 (only this)

**Objective.** Ship the schema + strict loader + `vaults.list` in the UI.

**Files**
1. `schemas/settings.schema.json` — canonical schema (above).
2. C# `AppSettings` / `VaultEntry` / `VaultInfo` + `SettingsFile` (create-if-missing, **strict** parse, validate, `GetVaults()`).
3. Host: `vaults.list` + JSON context (`JsonUnmappedMemberHandling.Disallow`).
4. Rust `vaults_list`.
5. TS types + vault list in the sidebar.
6. Tests: fixture that rejects unknown fields / bad shapes (schema + loader).

**Out of scope:** `vaults.add`, picker, vault open, notes, SQLite.

**Verification**
1. Missing file → run → `{ "vaults": [] }` created.
2. Two valid vaults in the file → UI lists names.
3. **`"extra": true` or unknown vault key → `bad_request` (or clear load error); file untouched.**
4. `"vaults": {}` / empty `name` → validation error.
5. Protocol smoke + `tsc` / `pnpm build` / `cargo check` clean.
6. Test project validates sample files against `settings.schema.json`.

## Risks
| Risk | Mitigation |
| --- | --- |
| AOT + schema libs | Host uses strict STJ only; JsonSchema.Net stays in tests until proven AOT-safe |
| Strict unknown-field policy | Documented; breaking shape = new contract + migration |
| `~` / relative paths | Absolute required after `~` expand |
| Corrupt JSON | Never overwrite on parse failure |
