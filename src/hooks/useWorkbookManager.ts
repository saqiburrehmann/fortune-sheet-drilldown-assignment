import { useCallback, useMemo, useState } from "react";
import type { Sheet } from "@fortune-sheet/core";
import type { WorkbookMap } from "../types/sheetTypes";
import { recalculateWorkbookFormulas } from "../utils/crossWorkbook";
import { normalizeSheetModel } from "../utils/workbook/cellHelpers";

type WorkbookVersionMap = Record<string, number>;

type UseWorkbookManagerArgs = {
  initialWorkbooks: WorkbookMap;
};

type UseWorkbookManagerResult = {
  workbooks: WorkbookMap;
  workbookVersions: WorkbookVersionMap;
  handleWorkbookChange: (workbookKey: string, sheets: Sheet[]) => void;
};

const createVersionMap = (workbooks: WorkbookMap): WorkbookVersionMap =>
  Object.keys(workbooks).reduce<WorkbookVersionMap>((accumulator, key) => {
    accumulator[key] = 0;
    return accumulator;
  }, {});

export const useWorkbookManager = ({
  initialWorkbooks,
}: UseWorkbookManagerArgs): UseWorkbookManagerResult => {
  const stableInitialWorkbooks = useMemo(() => initialWorkbooks, [initialWorkbooks]);
  const [workbooks, setWorkbooks] = useState<WorkbookMap>(() =>
    recalculateWorkbookFormulas(stableInitialWorkbooks)
  );
  const [workbookVersions, setWorkbookVersions] = useState<WorkbookVersionMap>(() =>
    createVersionMap(stableInitialWorkbooks)
  );

  const handleWorkbookChange = useCallback((workbookKey: string, sheets: Sheet[]) => {
    setWorkbooks((previousWorkbooks) => {
      const normalizedSheets = sheets.map((sheet) => normalizeSheetModel(sheet));
      const incomingMap: WorkbookMap = {
        ...previousWorkbooks,
        [workbookKey]: normalizedSheets,
      };
      const recalculatedMap = recalculateWorkbookFormulas(incomingMap);

      const externallyChangedWorkbooks = Object.keys(recalculatedMap).filter(
        (key) => key !== workbookKey && recalculatedMap[key] !== previousWorkbooks[key]
      );

      if (externallyChangedWorkbooks.length > 0) {
        setWorkbookVersions((previousVersions) => {
          const nextVersions = { ...previousVersions };

          externallyChangedWorkbooks.forEach((key) => {
            nextVersions[key] = (nextVersions[key] ?? 0) + 1;
          });

          return nextVersions;
        });
      }

      return recalculatedMap;
    });
  }, []);

  return {
    workbooks,
    workbookVersions,
    handleWorkbookChange,
  };
};