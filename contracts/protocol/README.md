# LearnTree protocol (v1)

Transport: newline-delimited JSON over the backend process stdin/stdout.

## Request

```json
{"id":"req-1","version":1,"method":"system.welcome","params":{}}
```

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Correlation id, echoed in the response |
| `version` | number | Protocol version; currently `1` |
| `method` | string | e.g. `system.welcome` |
| `params` | object | Method arguments (may be omitted) |

## Response

Success:

```json
{"id":"req-1","version":1,"result":{"message":"Welcome to LearnTree"}}
```

Error:

```json
{"id":"req-1","version":1,"error":{"code":"unknown_method","message":"..."}}
```

Exactly one of `result` or `error` is present.

## Rules

- One JSON object per line. No pretty-printing across lines.
- stdout carries **only** protocol lines. Diagnostics go to stderr.
- The frontend never talks to the backend directly; the Rust bridge owns the child process and forwards requests.
