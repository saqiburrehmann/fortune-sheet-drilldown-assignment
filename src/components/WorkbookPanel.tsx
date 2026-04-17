import { memo, useCallback } from "react";
import { Workbook } from "@fortune-sheet/react";
import type { Sheet } from "@fortune-sheet/core";

type WorkbookPanelProps = {
  title: string;
  workbookKey: string;
  sheets: Sheet[];
  version: number;
  onChange: (workbookKey: string, sheets: Sheet[]) => void;
};

const WorkbookPanelComponent = ({
  title,
  workbookKey,
  sheets,
  version,
  onChange,
}: WorkbookPanelProps) => {
  const handleChange = useCallback(
    (nextSheets: Sheet[]) => {
      onChange(workbookKey, nextSheets);
    },
    [onChange, workbookKey]
  );

  return (
    <section className="panel">
      <h2>{title}</h2>
      <div className="sheetHost">
        <Workbook
          key={`${workbookKey}-${version}`}
          data={sheets}
          onChange={handleChange}
          showFormulaBar
          showToolbar
          showSheetTabs={false}
        />
      </div>
    </section>
  );
};

export const WorkbookPanel = memo(WorkbookPanelComponent);
