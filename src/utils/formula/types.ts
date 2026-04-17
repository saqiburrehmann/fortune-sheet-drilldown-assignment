import type { CellReference } from "../../types/sheetTypes";

export type FormulaToken =
  | { type: "number"; value: number }
  | { type: "reference"; value: CellReference }
  | { type: "operator"; value: "+" | "-" | "*" | "/" }
  | { type: "lparen" }
  | { type: "rparen" };