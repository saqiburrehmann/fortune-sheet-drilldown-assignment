import React from "react";

interface Props {
  mode: "same" | "new";
  setMode: (mode: "same" | "new") => void;
  onReset: () => void;
}

const Controls: React.FC<Props> = ({ mode, setMode, onReset }) => {
  return (
    <div style={{ marginBottom: "10px" }}>
      <button onClick={() => setMode("same")}>
        Same Sheet Mode
      </button>

      <button onClick={() => setMode("new")} style={{ marginLeft: "10px" }}>
        New Sheet Mode
      </button>
      <button onClick={onReset} style={{ marginLeft: "10px" }}>
        Reset Demo
      </button>

      <p style={{ margin: "10px 0 4px" }}>Current Mode: {mode}</p>
      <p style={{ margin: 0 }}>
        Trigger: click cell (0,0) on Summary sheet. That cell contains East + Direct Debit total.
      </p>
    </div>
  );
};

export default Controls;
