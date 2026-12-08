import { invoke } from "@tauri-apps/api/core";
import type { VaultListResult } from "./settings";

export async function vaultsList(): Promise<VaultListResult> {
  return invoke<VaultListResult>("vaults_list");
}

export async function systemWelcome(): Promise<string> {
  return invoke<string>("system_welcome");
}
