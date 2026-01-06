import { useState } from "react";
import { SetupPage } from "./pages/SetupPage";
import { FocusPage } from "./pages/FocusPage";

function App() {
  const [config, setConfig] = useState<{
    total: number;
    study: number;
    rest: number;
    options: { alarm: boolean; mentions: boolean };
  } | null>(null);

  return (
    <main className="w-full h-screen">
      {!config ? (
        <SetupPage onStart={setConfig} />
      ) : (
        <FocusPage config={config} onExit={() => setConfig(null)} />
      )}
    </main>
  );
}

export default App;
