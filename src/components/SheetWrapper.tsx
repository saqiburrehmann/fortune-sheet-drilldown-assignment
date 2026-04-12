import { Workbook } from "@fortune-sheet/react";
import "@fortune-sheet/react/dist/index.css";
import type { Sheet } from "@fortune-sheet/core";

interface Props {
  data: Sheet[];
  version: number;
  onCellClick: (row: number, col: number) => void;
}

const SheetWrapper: React.FC<Props> = ({ data, version, onCellClick }) => {
  return (
    <div style={{ height: "80vh" }}>
      <Workbook
        key={version}
        data={data}
        showSheetTabs
        showToolbar
        showFormulaBar
        hooks={{
          beforeCellMouseDown: (_cell, cellInfo) => {
            const row = cellInfo?.row;
            const col = cellInfo?.column;

            if (typeof row !== "number" || typeof col !== "number") {
              return true;
            }

            onCellClick(row, col);
            return true;
          },
        }}
      />
    </div>
  );
};

export default SheetWrapper;
