import type { VaultInfo } from "@/lib/settings";

type Props = {
  vaults: VaultInfo[];
  error: string | null;
};

export function VaultList({ vaults, error }: Props) {
  return (
    <div className="px-2 py-1">
      <div className="px-2 py-1 text-xs font-medium text-muted-foreground">Vaults</div>
      {error && (
        <p className="px-2 text-xs text-destructive">{error}</p>
      )}
      {!error && vaults.length === 0 && (
        <p className="px-2 text-xs text-muted-foreground">
          No vaults in settings.json
        </p>
      )}
      <ul className="flex flex-col gap-0.5">
        {vaults.map((v) => (
          <li key={v.path}>
            <div className="rounded-md px-2 py-1.5 text-sm hover:bg-sidebar-accent">
              <div className="truncate">{v.name}</div>
              <div className="truncate text-xs text-muted-foreground">
                {v.exists ? v.path : `${v.path} (missing)`}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
