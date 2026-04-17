# Fortune Sheet Cross-Workbook Formula Demo

## Project Overview
This project is a focused, production-style implementation of cross-workbook formulas using two `@fortune-sheet/react` workbooks:

- Workbook `A`
- Workbook `B`

The app supports references like `=B!A1 + 10` and recalculates dependent formulas automatically when source cells change.

## Features
- Two workbook UI layout: **Workbook A** and **Workbook B**
- Cross-workbook formulas (`B!A1`) and local references (`A1`)
- Mixed references in one formula (`=A1 + B!A2`)
- Operator precedence and parentheses
- Spreadsheet-style errors surfaced in cells:
  - `#REF!` for invalid references
  - `#ERROR!` for invalid formula syntax
  - `#VALUE!` for non-numeric arithmetic
- Formula-only recalculation (non-formula cells are not recomputed)
- Scalable workbook registry via `Record<string, Sheet[]>`

## Tech Stack
- React 18
- TypeScript
- Vite
- `@fortune-sheet/react`

## How to Run
1. Install dependencies:
```bash
npm install
```
2. Start dev server:
```bash
npm run dev
```
3. Build:
```bash
npm run build
```
4. Lint:
```bash
npm run lint
```

## Implementation Details
The codebase is separated by responsibility:

- `src/components/`
  - UI-only components (`WorkbookPanel`)
- `src/hooks/`
  - state orchestration (`useWorkbookManager`)
- `src/utils/`
  - formula parsing/evaluation and workbook recalculation (`crossWorkbook.ts`)
- `src/types/`
  - shared domain types (`WorkbookMap`, `CellReference`, `FormulaResult`, error types)

### Formula Engine
- Tokenizes formula text safely (no direct `eval`).
- Parses arithmetic with a recursive-descent parser.
- Resolves local and external references against a dynamic `WorkbookMap`.
- Recalculates only cells containing formulas.

## Formula Syntax Supported
- `=B!A1 + 10`
- `=A1 + B!A1`
- `=B!A1 + B!A2 * 2`
- Whitespace variants (for example `= B!A1   +   10`)
- Parentheses (for example `=(B!A1 + 5) * 2`)

## Demo Scenario
Initial seeded data:

- Workbook B:
  - `A1 = 100`
  - `A2 = 200`
- Workbook A:
  - `B1 = B!A1 + 10` -> `110`
  - `B2 = A1 + B!A2` -> mixed local + external result

When values in Workbook B change, Workbook A formulas are recalculated automatically.

## Manual Testing
1. Start app with `npm run dev` and open the page.
2. In **Workbook B**, confirm:
   - `A1 = 100`
   - `A2 = 200`
3. In **Workbook A**, confirm:
   - `B1` shows `110` from `=B!A1 + 10`
   - `B2` shows `225` from `=A1 + B!A2`
4. Change **Workbook B `A1`** to `150` and verify **Workbook A `B1`** updates to `160` in real time.
5. Change **Workbook B `A2`** to `50` and verify **Workbook A `B2`** updates to `75` in real time.
6. Add a formula in **Workbook B** to prove bidirectional support, for example in `B1` enter `=A!A1 + 5` and verify it calculates.
7. Test absolute-style references:
   - `=B!$A$1 + 10`
   - `=$A$1 + B!$A$2`
8. Error checks:
   - `=Z!A1 + 1` -> `#REF!`
   - `=A1 +` -> `#ERROR!`
   - If `A1` is text and formula uses arithmetic, result -> `#VALUE!`

## Limitations
- Formula language is intentionally small (arithmetic + cell references only).
- No function support (`SUM`, `IF`, etc.).
- No dependency graph optimization beyond formula-only recalculation passes.
- Circular references are not fully modeled with dedicated spreadsheet errors.

## Future Improvements
- Add explicit circular-reference detection.
- Add broader formula grammar and built-in spreadsheet functions.
- Track dependency graph for targeted recalculation of impacted formula cells only.
