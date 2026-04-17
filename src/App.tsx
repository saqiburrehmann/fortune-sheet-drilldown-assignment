import { useMemo } from "react";
import "@fortune-sheet/react/dist/index.css";
import type { Sheet } from "@fortune-sheet/core";
import "./app.css";
import { WorkbookPanel } from "./components/WorkbookPanel";
import { useWorkbookManager } from "./hooks/useWorkbookManager";
import type { WorkbookMap } from "./types/sheetTypes";

const buildWorkbookASeed = (): Sheet[] => [
  {
    name: "A",
    status: 1,
    order: 0,
    row: 40,
    column: 24,
    defaultColWidth: 110,
    celldata: [
      { r: 0, c: 0, v: { v: 25, m: "25" } },
      { r: 0, c: 1, v: { f: "=B!A1 + 10", v: 110, m: "110" } },
      { r: 0, c: 2, v: { v: "B1 = B!A1 + 10", m: "B1 = B!A1 + 10" } },
      { r: 1, c: 0, v: { v: 25, m: "25" } },
      { r: 1, c: 1, v: { f: "=A1 + B!A2", v: 225, m: "225" } },
      { r: 1, c: 2, v: { v: "B2 = A1 + B!A2", m: "B2 = A1 + B!A2" } },
      { r: 2, c: 0, v: { v: "Formula demo", m: "Formula demo" } },
      { r: 2, c: 1, v: { f: "=B!A1 + B!A2 * 2", v: 500, m: "500" } },
    ],
  },
];

const buildWorkbookBSeed = (): Sheet[] => [
  {
    name: "B",
    status: 1,
    order: 0,
    row: 40,
    column: 24,
    defaultColWidth: 110,
    celldata: [
      { r: 0, c: 0, v: { v: 100, m: "100" } },
      { r: 1, c: 0, v: { v: 200, m: "200" } },
      { r: 0, c: 1, v: { f: "=A!A1 + 5", v: 30, m: "30" } },
      { r: 0, c: 2, v: { v: "B1 = A!A1 + 5", m: "B1 = A!A1 + 5" } },
    ],
  },
];

const createInitialWorkbooks = (): WorkbookMap => ({
  A: buildWorkbookASeed(),
  B: buildWorkbookBSeed(),
});

const App = () => {
  const initialWorkbooks = useMemo(() => createInitialWorkbooks(), []);
  const { workbooks, workbookVersions, handleWorkbookChange } = useWorkbookManager({
    initialWorkbooks,
  });

  return (
    <main className="app">
      <h1>Cross-Workbook Formula Demo</h1>
      <div className="grid">
        <WorkbookPanel
          title="Workbook A"
          workbookKey="A"
          sheets={workbooks.A}
          version={workbookVersions.A ?? 0}
          onChange={handleWorkbookChange}
        />
        <WorkbookPanel
          title="Workbook B"
          workbookKey="B"
          sheets={workbooks.B}
          version={workbookVersions.B ?? 0}
          onChange={handleWorkbookChange}
        />
      </div>
    </main>
  );
};

export default App;
