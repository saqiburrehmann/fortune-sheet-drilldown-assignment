import type { WorkbookMap } from "../../types/sheetTypes";
import { evaluateFormula } from "../formula/evaluateFormula";
import { collectFormulaCells, createFormulaCell, extractFormula, readCellFromSheet, readNumericCellValue, updateWorkbookCell } from "./cellHelpers";

export const recalculateWorkbookFormulas = (workbookMap: WorkbookMap): WorkbookMap => {
  const formulaCells = collectFormulaCells(workbookMap);
  
  if (formulaCells.length === 0) {
    return workbookMap;
  }

  let nextMap = workbookMap;
  const maxPasses = Math.max(1, formulaCells.length);

  for (let pass = 0; pass < maxPasses; pass += 1) {
    let hasChanges = false;

    for (const location of formulaCells) {
      const sheet = nextMap[location.workbookKey]?.[location.sheetIndex];
      const currentCell = readCellFromSheet(sheet, location.row, location.col);
      const formula = extractFormula(currentCell);

      if (!formula) {
        continue;
      }

      const evaluationResult = evaluateFormula(formula, {
        workbookMap: nextMap,
        currentWorkbookKey: location.workbookKey,
        sheetIndex: location.sheetIndex,
        readNumericCellValue,
      });

      const nextCell = createFormulaCell(currentCell, formula, evaluationResult);
      const updatedMap = updateWorkbookCell(nextMap, location, nextCell);

      if (updatedMap !== nextMap) {
        hasChanges = true;
        nextMap = updatedMap;
      }
    }

    if (!hasChanges) {
      break;
    }
  }

  return nextMap;
};

