import { useEffect, useRef, useState } from "react";
import type { Sheet } from "@fortune-sheet/core";
import { buildDrilldownSheetData, buildSummarySheetData, createMockTransactions } from "../utils/generateData";

export const useDrilldown = () => {
  const [transactions] = useState(() => createMockTransactions(140));
  const [data, setData] = useState<Sheet[]>(() => [createSummarySheet(transactions)]);
  const drilldownPendingRef = useRef(false);
  const [version, setVersion] = useState(0);
  const [mode, setMode] = useState<"same" | "new">("new");

  useEffect(() => {
    console.log("[Drilldown] Mode changed", { mode });
  }, [mode]);

  const handleDrillDown = (row: number, col: number) => {
    console.log("[Drilldown] click received", { row, col, mode, pending: drilldownPendingRef.current });

    if (row === 0 && col === 0 && !drilldownPendingRef.current) {
      drilldownPendingRef.current = true;

      // Run after FortuneSheet completes internal mouse cycle to avoid revoked proxy errors.
      setTimeout(() => {
        if (mode === "same") {
          sameSheetDrilldown();
        } else {
          newSheetDrilldown();
        }

        drilldownPendingRef.current = false;
      }, 100);
    } else {
      console.log("[Drilldown] Ignored click (target is only cell 0,0)");
    }
  };

  const sameSheetDrilldown = () => {
    console.log("[Drilldown] Applying same-sheet detail data");

    setData([
      {
        id: `sheet-${Date.now()}`,
        name: "Drilldown",
        status: 1,
        order: 0,
        column: 10,
        row: 50,
        defaultColWidth: 130,
        celldata: buildDrilldownSheetData(transactions),
        luckysheet_select_save: [DEFAULT_SELECTION],
        luckysheet_selection_range: [DEFAULT_SELECTION],
      },
    ]);
    setVersion((v) => v + 1);
  };

  const newSheetDrilldown = () => {
    const timestamp = Date.now();

    console.log("[Drilldown] Creating new detail sheet", { timestamp });

    const newSheet: Sheet = {
      id: `drilldown-${timestamp}`,
      name: `Drilldown ${new Date(timestamp).toLocaleTimeString()}`,
      status: 1, 
      order: 0,  
      column: 10,
      row: 50,
      defaultColWidth: 130,
      celldata: buildDrilldownSheetData(transactions),
      luckysheet_select_save: [
        {
          row: [0, 0],
          column: [0, 0],
        },
      ],
      luckysheet_selection_range: [
        {
          row: [0, 0],
          column: [0, 0],
        },
      ],
    };

    setData((prev) => {
      const updatedSheets: Sheet[] = prev.map((sheet, index) => ({
        ...sheet,
        status: 0,          
        order: index + 1,   
      }));

      return [newSheet, ...updatedSheets]; 
    });

    setVersion((v) => v + 1); 
  };

  return {
    data,
    version,
    mode,
    setMode,
    resetDemo: () => {
      setMode("new");
      setData([createSummarySheet(transactions)]);
      console.log("[Drilldown] Demo reset to Summary + New Sheet mode");
    },
    handleDrillDown,
  };
};

const createSummarySheet = (transactions: ReturnType<typeof createMockTransactions>): Sheet => ({
  id: "sheet-1",
  name: "Summary",
  status: 1,
  order: 0,
  column: 10,
  row: 40,
  defaultColWidth: 130,
  luckysheet_select_save: [DEFAULT_SELECTION],
  luckysheet_selection_range: [DEFAULT_SELECTION],
  celldata: buildSummarySheetData(transactions),
});

const DEFAULT_SELECTION = {
  row: [1, 1] as [number, number],
  column: [1, 1] as [number, number],
};
