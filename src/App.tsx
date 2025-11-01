import { Suspense, useState, useEffect } from "react";
import GridView from "./components/GridView";
import { WorkgridState } from "./state/workgrid";

export default function App() {
  const [state, setState] = useState<WorkgridState>(WorkgridState.DEFAULT);

  // Allow keyboard toggle for quick testing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "1") setState(WorkgridState.INTRO);
      if (e.key === "2") setState(WorkgridState.DEFAULT);
      if (e.key === "0") setState(WorkgridState.RESET);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="header">
        <span className="dot" aria-hidden />
        <h1>Phantom-style Grid</h1>
        <small>drag to pan • ambient parallax • flat/curved shader</small>
      </header>

      <div className="canvas-wrap">
        {/* Hairline fallback grid so something is visible instantly */}
        <div className="fallback-grid" />
        <Suspense fallback={null}>
          <GridView workgridState={state} />
        </Suspense>
      </div>

      <div className="hud">
        <button onClick={() => setState(WorkgridState.INTRO)}>Flat</button>
        <button onClick={() => setState(WorkgridState.DEFAULT)}>Curved</button>
        <button onClick={() => setState(WorkgridState.RESET)}>Reset</button>
      </div>
    </>
  );
}
