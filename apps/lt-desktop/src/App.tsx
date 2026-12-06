import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { LearnTreeLogo } from "./components/LearnTreeLogo";
import "./App.css";

function App() {
  const [welcome, setWelcome] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    invoke<string>("system_welcome")
      .then(setWelcome)
      .catch((err) => setError(String(err)));
  }, []);

  return (
    <main className="shell">
      <LearnTreeLogo width={320} />
      <p className="welcome">{welcome ?? (error ? `Backend error: ${error}` : "…")}</p>
    </main>
  );
}

export default App;
