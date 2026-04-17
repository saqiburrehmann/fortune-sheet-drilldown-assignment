const A1_PATTERN = /^\$?([A-Za-z]+)\$?([1-9]\d*)$/;

const columnLettersToIndex = (columnLetters: string): number => {
  let column = 0;

  for (let index = 0; index < columnLetters.length; index += 1) {
    column = column * 26 + (columnLetters.charCodeAt(index) - 64);
  }

  return column - 1;
};

export const normalizeA1Reference = (reference: string): string => {
  return reference.trim().replace(/\$/g, "").toUpperCase();
};

export const a1ToIndexes = (reference: string): { row: number; col: number } | null => {
  const normalized = normalizeA1Reference(reference);
  const match = A1_PATTERN.exec(normalized);

  if (!match) {
    return null;
  }

  const [, columnLetters, rowText] = match;
  const row = Number(rowText) - 1;
  const col = columnLettersToIndex(columnLetters);

  return { row, col };
};