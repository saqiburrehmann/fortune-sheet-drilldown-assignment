# Fortune Sheet Drilldown Assignment

This project demonstrates first-level drilldown behavior using:

- React + TypeScript + Vite
- `@fortune-sheet/react` version `^1.0.4`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Build for production:

```bash
npm run build
```

## Drilldown Behavior

The trigger cell is at position `(0,0)` in the **Summary** sheet.
That cell represents a pivot-style summary total for `East + Direct Debit`.

### 1) Drilldown on Same Sheet

- Select **Same Sheet Mode**
- Click cell `(0,0)`
- Current sheet data is replaced with detailed transaction rows that make up that summary total

Original data is not preserved in this mode.

### 2) Drilldown on New Sheet

- Select **New Sheet Mode**
- Click cell `(0,0)`
- A new sheet tab is created with detailed transaction rows for that same summary total
- The original sheet remains unchanged and can be revisited

## Project Notes

- Click handling is implemented through Fortune Sheet hooks (`afterCellMouseDown`).
- Mock transaction dataset includes many rows so drilldown can be tested realistically.
- Summary and detail rows are linked: detail rows correspond to the summary slice shown at `(0,0)`.
