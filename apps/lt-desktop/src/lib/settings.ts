export type VaultEntry = {
  name: string;
  path: string;
};

export type AppSettings = {
  vaults: VaultEntry[];
};

export type VaultInfo = VaultEntry & {
  exists: boolean;
};

export type VaultListResult = {
  vaults: VaultInfo[];
};
