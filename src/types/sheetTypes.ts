import type { Sheet } from "@fortune-sheet/core";

export type WorkbookMap = Record<string, Sheet[]>;

export type SpreadsheetError = "#REF!" | "#ERROR!" | "#VALUE!";

export type FormulaResult =
  | {
      kind: "number";
      value: number;
    }
  | {
      kind: "error";
      error: SpreadsheetError;
    };

export type CellReference = {
  workbookKey?: string;
  cell: string;
  row: number;
  col: number;
};

export type FormulaCellLocation = {
  workbookKey: string;
  sheetIndex: number;
  row: number;
  col: number;
};