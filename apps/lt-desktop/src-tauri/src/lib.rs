mod backend;

use std::sync::Arc;

use backend::Backend;
use tauri::{Manager, State};
use tokio::sync::Mutex;

/// Backend connection, or the reason it could not be started.
type SharedBackend = Arc<Mutex<Result<Backend, String>>>;

#[tauri::command]
async fn system_welcome(backend: State<'_, SharedBackend>) -> Result<String, String> {
    let mut guard = backend.lock().await;
    let backend = guard
        .as_mut()
        .map_err(|e| format!("backend unavailable: {e}"))?;
    let result = backend.call("system.welcome", serde_json::json!({})).await?;
    result
        .get("message")
        .and_then(|v| v.as_str())
        .map(str::to_owned)
        .ok_or_else(|| "Backend welcome payload missing 'message'".to_string())
}

#[tauri::command]
async fn vaults_list(backend: State<'_, SharedBackend>) -> Result<serde_json::Value, String> {
    let mut guard = backend.lock().await;
    let backend = guard
        .as_mut()
        .map_err(|e| format!("backend unavailable: {e}"))?;
    backend.call("vaults.list", serde_json::json!({})).await
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let spawned = tauri::async_runtime::block_on(Backend::spawn());
            if let Err(err) = &spawned {
                eprintln!("C# backend failed to start: {err}");
            }
            app.manage(Arc::new(Mutex::new(spawned)) as SharedBackend);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![system_welcome, vaults_list])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
