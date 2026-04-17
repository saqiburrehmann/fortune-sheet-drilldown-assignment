import type { Cell, CellWithRowAndCol, Sheet } from "@fortune-sheet/core";
import type { FormulaCellLocation, FormulaResult, SpreadsheetError, WorkbookMap } from "../../types/sheetTypes";

const SPREADSHEET_ERRORS: ReadonlyArray<SpreadsheetError> = ["#REF!", "#ERROR!", "#VALUE!"];

export const isSpreadsheetError = (value: unknown): value is SpreadsheetError => {
  return typeof value === "string" && SPREADSHEET_ERRORS.includes(value as SpreadsheetError);
};

export const extractFormula = (cell: Cell | null): string | null => {
  if (!cell) {
    return null;
  }

  if (typeof cell.f === "string") {
    return cell.f.startsWith("=") ? cell.f : `=${cell.f}`;
  }

  if (typeof cell.v === "string" && cell.v.startsWith("=")) {
    return cell.v;
  }

  if (typeof cell.m === "string" && cell.m.startsWith("=")) {
    return cell.m;
  }

  return null;
};

export const cloneCell = (cell: Cell): Cell => ({ ...cell });

export const areCellsEqual = (left: Cell | null, right: Cell): boolean => {
  if (!left) {
    return false;
  }

  return left.f === right.f && left.v === right.v && left.m === right.m;
};

const cloneMatrixCell = (cell: Cell | null): Cell | null => (cell ? cloneCell(cell) : null);

export const dataToCelldata = (data: Sheet["data"]): CellWithRowAndCol[] => {
  if (!Array.isArray(data)) {
    return [];
  }

  const celldata: CellWithRowAndCol[] = [];

  data.forEach((row, rowIndex) => {
    if (!Array.isArray(row)) {
      return;
    }

    row.forEach((cell, colIndex) => {
      if (!cell) {
        return;
      }

      celldata.push({
        r: rowIndex,
        c: colIndex,
        v: cloneCell(cell),
      });
    });
  });

  return celldata;
};

export const celldataToData = (celldata: CellWithRowAndCol[] | undefined): Sheet["data"] => {
  if (!Array.isArray(celldata) || celldata.length === 0) {
    return [];
  }

  const maxRow = Math.max(...celldata.map((entry) => entry.r));
  const maxCol = Math.max(...celldata.map((entry) => entry.c));
  const matrix: NonNullable<Sheet["data"]> = Array.from({ length: maxRow + 1 }, () =>
    Array.from({ length: maxCol + 1 }, () => null)
  );

  celldata.forEach((entry) => {
    matrix[entry.r][entry.c] = entry.v ? cloneCell(entry.v) : null;
  });

  return matrix;
};

const readFromData = (sheet: Sheet, row: number, col: number): Cell | null => {
  if (!Array.isArray(sheet.data) || !Array.isArray(sheet.data[row])) {
    return null;
  }

  return sheet.data[row]?.[col] ?? null;
};

const readFromCelldata = (sheet: Sheet, row: number, col: number): Cell | null => {
  if (!Array.isArray(sheet.celldata)) {
    return null;
  }

  const item = sheet.celldata.find((entry) => entry.r === row && entry.c === col);
  return item?.v ?? null;
};

export const readCellFromSheet = (sheet: Sheet | undefined, row: number, col: number): Cell | null => {
  if (!sheet) {
    return null;
  }

  const cellFromData = readFromData(sheet, row, col);
  if (cellFromData) {
    return cellFromData;
  }

  return readFromCelldata(sheet, row, col);
};

export const normalizeSheetModel = (sheet: Sheet): Sheet => {
  if (Array.isArray(sheet.data)) {
    return {
      ...sheet,
      celldata: dataToCelldata(sheet.data),
    };
  }

  if (Array.isArray(sheet.celldata)) {
    return {
      ...sheet,
      data: celldataToData(sheet.celldata),
    };
  }

  return sheet;
};

const upsertData = (data: Sheet["data"], row: number, col: number, nextCell: Cell): Sheet["data"] => {
  if (!Array.isArray(data)) {
    return data;
  }

  const nextData = [...data];
  const sourceRow = Array.isArray(nextData[row]) ? nextData[row] : [];
  const nextRow = [...sourceRow];

  while (nextRow.length <= col) {
    nextRow.push(null);
  }

  const current = nextRow[col];
  if (areCellsEqual(current ?? null, nextCell)) {
    return data;
  }

  nextRow[col] = cloneCell(nextCell);
  nextData[row] = nextRow;
  return nextData;
};

export const setCellInSheet = (sheet: Sheet, row: number, col: number, nextCell: Cell): Sheet => {
  const currentCell = readCellFromSheet(sheet, row, col);
  if (areCellsEqual(currentCell, nextCell)) {
    return sheet;
  }

  const sourceData: NonNullable<Sheet["data"]> = Array.isArray(sheet.data)
    ? sheet.data
    : (celldataToData(sheet.celldata) ?? []);
  const normalizedData = sourceData.map((rowCells) =>
    Array.isArray(rowCells) ? rowCells.map((cell) => cloneMatrixCell(cell)) : []
  );
  const nextData = upsertData(normalizedData, row, col, nextCell);
  const nextCelldata = dataToCelldata(nextData);

  if (nextData === sheet.data && nextCelldata === sheet.celldata) {
    return sheet;
  }

  return {
    ...sheet,
    data: nextData,
    celldata: nextCelldata,
  };
};

export const updateWorkbookCell = (
  workbookMap: WorkbookMap,
  location: FormulaCellLocation,
  nextCell: Cell
): WorkbookMap => {
  const workbook = workbookMap[location.workbookKey];
  if (!workbook) {
    return workbookMap;
  }

  const sheet = workbook[location.sheetIndex];
  if (!sheet) {
    return workbookMap;
  }

  const updatedSheet = setCellInSheet(sheet, location.row, location.col, nextCell);
  if (updatedSheet === sheet) {
    return workbookMap;
  }

  const nextWorkbook = [...workbook];
  nextWorkbook[location.sheetIndex] = updatedSheet;

  return {
    ...workbookMap,
    [location.workbookKey]: nextWorkbook,
  };
};

export const readNumericCellValue = (
  workbookMap: WorkbookMap,
  workbookKey: string,
  sheetIndex: number,
  row: number,
  col: number
): FormulaResult => {
  const workbook = workbookMap[workbookKey];
  if (!workbook) {
    return { kind: "error", error: "#REF!" };
  }

  const sheet = workbook[sheetIndex] ?? workbook[0];
  if (!sheet) {
    return { kind: "error", error: "#REF!" };
  }

  const cell = readCellFromSheet(sheet, row, col);
  if (!cell) {
    return { kind: "number", value: 0 };
  }

  const rawValue = cell.v ?? cell.m;
  if (rawValue == null || rawValue === "") {
    return { kind: "number", value: 0 };
  }

  if (isSpreadsheetError(rawValue)) {
    return { kind: "error", error: rawValue };
  }

  if (typeof rawValue === "number") {
    return Number.isFinite(rawValue)
      ? { kind: "number", value: rawValue }
      : { kind: "error", error: "#VALUE!" };
  }

  if (typeof rawValue === "string") {
    const parsed = Number(rawValue.trim());
    return Number.isFinite(parsed)
      ? { kind: "number", value: parsed }
      : { kind: "error", error: "#VALUE!" };
  }

  return { kind: "error", error: "#VALUE!" };
};

export const createFormulaCell = (
  currentCell: Cell | null,
  formula: string,
  result: FormulaResult
): Cell => {
  const baseCell = currentCell ? cloneCell(currentCell) : {};

  if (result.kind === "error") {
    return {
      ...baseCell,
      f: formula,
      v: result.error,
      m: result.error,
    };
  }

  return {
    ...baseCell,
    f: formula,
    v: result.value,
    m: String(result.value),
  };
};

export const collectFormulaCells = (workbookMap: WorkbookMap): FormulaCellLocation[] => {
  const locations: FormulaCellLocation[] = [];

  Object.entries(workbookMap).forEach(([workbookKey, sheets]) => {
    sheets.forEach((sheet, sheetIndex) => {
      if (Array.isArray(sheet.data)) {
        sheet.data.forEach((row, rowIndex) => {
          if (!Array.isArray(row)) {
            return;
          }

          row.forEach((cell, colIndex) => {
            if (!extractFormula(cell ?? null)) {
              return;
            }

            locations.push({
              workbookKey,
              sheetIndex,
              row: rowIndex,
              col: colIndex,
            });
          });
        });
        return;
      }

      if (!Array.isArray(sheet.celldata)) {
        return;
      }

      sheet.celldata.forEach((entry) => {
        if (!extractFormula(entry.v ?? null)) {
          return;
        }

        locations.push({
          workbookKey,
          sheetIndex,
          row: entry.r,
          col: entry.c,
        });
      });
    });
  });

  return locations;
};