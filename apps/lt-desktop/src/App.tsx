import { useEffect, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { FileBrowser } from "@/components/FileBrowser";
import { VaultList } from "@/components/VaultList";
import { LearnTreeLogo } from "@/components/LearnTreeLogo";
import { Button } from "@/components/ui/button";
import { systemWelcome, vaultsList } from "@/lib/api";
import type { VaultInfo } from "@/lib/settings";
import "./App.css";

type FileNode = {
  name: string;
  path: string;
  kind: "file" | "folder";
};

function App() {
  const [welcome, setWelcome] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [vaults, setVaults] = useState<VaultInfo[]>([]);
  const [vaultsError, setVaultsError] = useState<string | null>(null);
  const [selected, setSelected] = useState<FileNode | null>(null);

  useEffect(() => {
    systemWelcome()
      .then(setWelcome)
      .catch((err) => setError(String(err)));
    vaultsList()
      .then((r) => {
        setVaults(r.vaults);
        setVaultsError(null);
      })
      .catch((err) => setVaultsError(String(err)));
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.classList.toggle("dark", media.matches);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader className="border-b border-sidebar-border">
            <div className="flex items-center gap-2 px-2 py-1.5">
              <LearnTreeLogo width={120} />
            </div>
          </SidebarHeader>
          <SidebarContent>
            <VaultList vaults={vaults} error={vaultsError} />
            <FileBrowser selectedPath={selected?.path ?? null} onSelect={setSelected} />
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <header className="flex h-12 items-center gap-2 border-b border-border px-4">
            <SidebarTrigger />
            <span className="text-sm text-muted-foreground truncate">
              {selected ? selected.path : "No note selected"}
            </span>
          </header>
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            {selected ? (
              <div className="text-center">
                <h1 className="text-xl font-semibold">{selected.name}</h1>
                <p className="mt-1 text-sm text-muted-foreground">Editor coming soon</p>
              </div>
            ) : (
              <>
                <LearnTreeLogo width={280} />
                <p className="welcome">
                  {welcome ?? (error ? `Backend error: ${error}` : "…")}
                </p>
                <Button variant="outline">Ready</Button>
              </>
            )}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

export default App;
