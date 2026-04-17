import type { SpreadsheetError } from "../../types/sheetTypes";
import { a1ToIndexes, normalizeA1Reference } from "./a1";
import type { FormulaToken } from "./types";

const NUMBER_PATTERN = /^(\d+(\.\d+)?|\.\d+)/;
const IDENTIFIER_PATTERN = /^[A-Za-z][A-Za-z0-9_]*/;
const A1_WITH_ABSOLUTE_PATTERN = /^\$?[A-Za-z]+\$?[1-9]\d*/;

const isFormulaToken = (value: FormulaToken | SpreadsheetError): value is FormulaToken => {
  return typeof value === "object" && value !== null && "type" in value;
};

const parseReferenceToken = (tokenText: string, workbookKey?: string): FormulaToken | SpreadsheetError => {
  const normalized = normalizeA1Reference(tokenText);
  const indexes = a1ToIndexes(normalized);

  if (!indexes) {
    return "#REF!";
  }

  return {
    type: "reference",
    value: {
      workbookKey,
      cell: normalized,
      row: indexes.row,
      col: indexes.col,
    },
  };
};

export const tokenizeFormula = (expression: string): FormulaToken[] | SpreadsheetError => {
  const tokens: FormulaToken[] = [];
  let index = 0;

  while (index < expression.length) {
    const char = expression[index];

    if (/\s/.test(char)) {
      index += 1;
      continue;
    }

    if (char === "+" || char === "-" || char === "*" || char === "/") {
      tokens.push({ type: "operator", value: char });
      index += 1;
      continue;
    }

    if (char === "(") {
      tokens.push({ type: "lparen" });
      index += 1;
      continue;
    }

    if (char === ")") {
      tokens.push({ type: "rparen" });
      index += 1;
      continue;
    }

    if (/[0-9.]/.test(char)) {
      const numberMatch = NUMBER_PATTERN.exec(expression.slice(index));
      if (!numberMatch) {
        return "#ERROR!";
      }

      const value = Number(numberMatch[0]);
      if (!Number.isFinite(value)) {
        return "#ERROR!";
      }

      tokens.push({ type: "number", value });
      index += numberMatch[0].length;
      continue;
    }

    if (char === "$" || /[A-Za-z]/.test(char)) {
      const localReferenceMatch = A1_WITH_ABSOLUTE_PATTERN.exec(expression.slice(index));
      if (localReferenceMatch) {
        const localReferenceToken = parseReferenceToken(localReferenceMatch[0]);
        if (!isFormulaToken(localReferenceToken)) {
          return localReferenceToken;
        }

        tokens.push(localReferenceToken);
        index += localReferenceMatch[0].length;
        continue;
      }
    }

    if (!/[A-Za-z]/.test(char)) {
      return "#ERROR!";
    }

    const identifierMatch = IDENTIFIER_PATTERN.exec(expression.slice(index));
    if (!identifierMatch) {
      return "#ERROR!";
    }

    const identifier = identifierMatch[0];
    const afterIdentifier = index + identifier.length;

    if (expression[afterIdentifier] === "!") {
      const referenceMatch = A1_WITH_ABSOLUTE_PATTERN.exec(expression.slice(afterIdentifier + 1));
      if (!referenceMatch) {
        return "#REF!";
      }

      const workbookKey = identifier.toUpperCase();
      const referenceToken = parseReferenceToken(referenceMatch[0], workbookKey);
      if (!isFormulaToken(referenceToken)) {
        return referenceToken;
      }

      tokens.push(referenceToken);
      index = afterIdentifier + 1 + referenceMatch[0].length;
      continue;
    }

    const referenceToken = parseReferenceToken(identifier);
    if (!isFormulaToken(referenceToken)) {
      return referenceToken;
    }

    tokens.push(referenceToken);
    index = afterIdentifier;
  }

  return tokens;
};