//! Thin transport adapter: owns the C# backend child process and speaks
//! versioned NDJSON over stdin/stdout. No domain logic here.

use std::path::PathBuf;

use serde_json::{json, Value};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::process::{Child, ChildStdin, ChildStdout, Command};

const PROTOCOL_VERSION: u32 = 1;

pub struct Backend {
    child: Child,
    stdin: ChildStdin,
    stdout: BufReader<ChildStdout>,
    next_id: u64,
}

impl Backend {
    pub async fn spawn() -> Result<Self, String> {
        let (program, args) = resolve_backend_command()?;
        let mut child = Command::new(program)
            .args(args)
            .stdin(std::process::Stdio::piped())
            .stdout(std::process::Stdio::piped())
            .stderr(std::process::Stdio::inherit())
            .spawn()
            .map_err(|e| format!("Failed to start C# backend: {e}"))?;

        let stdin = child.stdin.take().ok_or("backend stdin unavailable")?;
        let stdout = child.stdout.take().ok_or("backend stdout unavailable")?;

        Ok(Self {
            child,
            stdin,
            stdout: BufReader::new(stdout),
            next_id: 1,
        })
    }

    pub async fn call(&mut self, method: &str, params: Value) -> Result<Value, String> {
        let id = format!("req-{}", self.next_id);
        self.next_id += 1;

        let request = json!({
            "id": id,
            "version": PROTOCOL_VERSION,
            "method": method,
            "params": params,
        });

        let mut line = serde_json::to_string(&request).map_err(|e| e.to_string())?;
        line.push('\n');
        self.stdin
            .write_all(line.as_bytes())
            .await
            .map_err(|e| format!("Failed to write to backend: {e}"))?;
        self.stdin
            .flush()
            .await
            .map_err(|e| format!("Failed to flush backend stdin: {e}"))?;

        let mut response_line = String::new();
        self.stdout
            .read_line(&mut response_line)
            .await
            .map_err(|e| format!("Failed to read from backend: {e}"))?;
        if response_line.is_empty() {
            return Err("Backend closed stdout (process exited?)".into());
        }

        let response: Value =
            serde_json::from_str(response_line.trim()).map_err(|e| format!("Bad NDJSON from backend: {e}"))?;

        if response.get("id").and_then(|v| v.as_str()) != Some(id.as_str()) {
            return Err("Backend response id mismatch".into());
        }
        if let Some(err) = response.get("error") {
            let code = err.get("code").and_then(|v| v.as_str()).unwrap_or("error");
            let message = err.get("message").and_then(|v| v.as_str()).unwrap_or("backend error");
            return Err(format!("{code}: {message}"));
        }
        response
            .get("result")
            .cloned()
            .ok_or_else(|| "Backend response had neither result nor error".to_string())
    }
}

impl Drop for Backend {
    fn drop(&mut self) {
        let _ = self.child.start_kill();
    }
}

/// Prefer LEARN_TREE_BACKEND, then the AOT publish binary, then the dev build.
fn resolve_backend_command() -> Result<(String, Vec<String>), String> {
    if let Ok(path) = std::env::var("LEARN_TREE_BACKEND") {
        return Ok((path, Vec::new()));
    }

    // CARGO_MANIFEST_DIR is apps/lt-desktop/src-tauri — climb to the repo root.
    let repo_root = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../..");
    let candidates = [
        repo_root.join("backend/Host/bin/Release/net10.0/osx-arm64/publish/LearnTree.Host"),
        repo_root.join("backend/Host/bin/Debug/net10.0/LearnTree.Host"),
    ];
    for path in &candidates {
        if path.exists() {
            return Ok((path.to_string_lossy().into_owned(), Vec::new()));
        }
    }

    let dll = repo_root.join("backend/Host/bin/Debug/net10.0/LearnTree.Host.dll");
    if dll.exists() {
        return Ok(("dotnet".into(), vec![dll.to_string_lossy().into_owned()]));
    }

    let searched = candidates
        .iter()
        .map(|p| p.display().to_string())
        .collect::<Vec<_>>()
        .join(", ");
    Err(format!(
        "C# backend binary not found (searched: {searched}). Build backend/Host or set LEARN_TREE_BACKEND."
    ))
}
