import React from "react";
import SheetWrapper from "./components/SheetWrapper";
import Controls from "./components/Controls";
import { useDrilldown } from "./hooks/useDrilldown";

const App: React.FC = () => {
  const { data, version, mode, setMode, resetDemo, handleDrillDown } = useDrilldown();

  return (
    <div style={{ padding: "20px" }}>
      <h2>Fortune Sheet Drilldown Assignment</h2>
      <p style={{ marginTop: 0 }}>
        Pivot-style demo: Summary value at (0,0) drills down into underlying transactions.
      </p>

      <Controls mode={mode} setMode={setMode} onReset={resetDemo} />

      <SheetWrapper
        data={data} 
        version={version}
        onCellClick={handleDrillDown} />
    </div>
  );
};

export default App;
