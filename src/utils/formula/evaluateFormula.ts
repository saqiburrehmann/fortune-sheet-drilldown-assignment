import type { FormulaResult, SpreadsheetError, WorkbookMap } from "../../types/sheetTypes";
import { tokenizeFormula } from "./tokenizeFormula";
import type { FormulaToken } from "./types";

type EvaluateContext = {
  workbookMap: WorkbookMap;
  currentWorkbookKey: string;
  sheetIndex: number;
  readNumericCellValue: (
    workbookMap: WorkbookMap,
    workbookKey: string,
    sheetIndex: number,
    row: number,
    col: number
  ) => FormulaResult;
};

const resolveWorkbookKey = (workbookMap: WorkbookMap, key: string): string | null => {
  if (workbookMap[key]) {
    return key;
  }

  const found = Object.keys(workbookMap).find(
    (candidate) => candidate.toUpperCase() === key.toUpperCase()
  );

  return found ?? null;
};

const evaluateBinaryOperator = (
  left: FormulaResult,
  right: FormulaResult,
  operator: "+" | "-" | "*" | "/"
): FormulaResult => {
  if (left.kind === "error") {
    return left;
  }

  if (right.kind === "error") {
    return right;
  }

  let value = 0;

  if (operator === "+") {
    value = left.value + right.value;
  } else if (operator === "-") {
    value = left.value - right.value;
  } else if (operator === "*") {
    value = left.value * right.value;
  } else {
    value = left.value / right.value;
  }

  return Number.isFinite(value)
    ? { kind: "number", value }
    : { kind: "error", error: "#ERROR!" };
};

const evaluateFormulaTokens = (
  tokens: FormulaToken[],
  context: EvaluateContext
): FormulaResult => {
  let index = 0;

  const parseExpression = (): FormulaResult => {
    let result = parseTerm();

    while (index < tokens.length) {
      const token = tokens[index];
      if (token.type !== "operator" || (token.value !== "+" && token.value !== "-")) {
        break;
      }

      index += 1;
      const right = parseTerm();
      result = evaluateBinaryOperator(result, right, token.value);
    }

    return result;
  };

  const parseTerm = (): FormulaResult => {
    let result = parseUnary();

    while (index < tokens.length) {
      const token = tokens[index];
      if (token.type !== "operator" || (token.value !== "*" && token.value !== "/")) {
        break;
      }

      index += 1;
      const right = parseUnary();
      result = evaluateBinaryOperator(result, right, token.value);
    }

    return result;
  };

  const parseUnary = (): FormulaResult => {
    const token = tokens[index];
    if (!token) {
      return { kind: "error", error: "#ERROR!" };
    }

    if (token.type === "operator" && (token.value === "+" || token.value === "-")) {
      index += 1;
      const operand = parseUnary();
      if (operand.kind === "error") {
        return operand;
      }

      return token.value === "-" ? { kind: "number", value: -operand.value } : operand;
    }

    return parsePrimary();
  };

  const parsePrimary = (): FormulaResult => {
    const token = tokens[index];
    if (!token) {
      return { kind: "error", error: "#ERROR!" };
    }

    if (token.type === "number") {
      index += 1;
      return { kind: "number", value: token.value };
    }

    if (token.type === "reference") {
      index += 1;
      const rawWorkbookKey = token.value.workbookKey ?? context.currentWorkbookKey;
      const workbookKey = resolveWorkbookKey(context.workbookMap, rawWorkbookKey);

      if (!workbookKey) {
        return { kind: "error", error: "#REF!" };
      }

      return context.readNumericCellValue(
        context.workbookMap,
        workbookKey,
        context.sheetIndex,
        token.value.row,
        token.value.col
      );
    }

    if (token.type === "lparen") {
      index += 1;
      const nested = parseExpression();
      const closer = tokens[index];

      if (!closer || closer.type !== "rparen") {
        return { kind: "error", error: "#ERROR!" };
      }

      index += 1;
      return nested;
    }

    return { kind: "error", error: "#ERROR!" };
  };

  const result = parseExpression();
  return index === tokens.length ? result : { kind: "error", error: "#ERROR!" };
};

export const evaluateFormula = (
  formula: string,
  context: EvaluateContext
): FormulaResult => {
  if (!formula.startsWith("=")) {
    return { kind: "error", error: "#ERROR!" };
  }

  const expression = formula.slice(1).trim();
  if (expression.length === 0) {
    return { kind: "error", error: "#ERROR!" };
  }

  const tokensOrError = tokenizeFormula(expression);
  if (!Array.isArray(tokensOrError)) {
    const spreadsheetError: SpreadsheetError = tokensOrError;
    return { kind: "error", error: spreadsheetError };
  }

  return evaluateFormulaTokens(tokensOrError, context);
};