import type { CellWithRowAndCol } from "@fortune-sheet/core";

export type Transaction = {
  id: string;
  region: "East" | "West" | "North" | "South";
  paymentType: "Direct Debit" | "Credit Card" | "Cash" | "Bank Transfer";
  customer: string;
  salesPerson: string;
  date: string;
  amount: number;
};

export const TARGET_REGION: Transaction["region"] = "East";
export const TARGET_PAYMENT: Transaction["paymentType"] = "Direct Debit";
export const TARGET_TOTAL = 58800;

const REGIONS: Transaction["region"][] = ["East", "West", "North", "South"];
const PAYMENTS: Transaction["paymentType"][] = [
  "Direct Debit",
  "Credit Card",
  "Cash",
  "Bank Transfer",
];
const CUSTOMERS = [
  "Apex Mart",
  "Blue Ocean LLC",
  "Metro Traders",
  "Summit Stores",
  "Nova Retail",
  "Prime Wholesale",
  "Orbit Market",
  "Urban Choice",
];
const SALES_PEOPLE = ["Ali", "Sara", "Hamza", "Ayesha", "Bilal", "Hina"];

export const createMockTransactions = (count = 120): Transaction[] => {
  const rows: Transaction[] = [];
  const targetAmounts = [6400, 7200, 5800, 6900, 5300, 6700, 7500, 6100, 6900];

  // Deterministic target set: 9 rows summing to 58,800 (similar to the transcript example).
  for (let i = 0; i < targetAmounts.length; i += 1) {
    rows.push({
      id: `TX-${10000 + i}`,
      region: TARGET_REGION,
      paymentType: TARGET_PAYMENT,
      customer: CUSTOMERS[i % CUSTOMERS.length],
      salesPerson: SALES_PEOPLE[i % SALES_PEOPLE.length],
      date: randomDateInLastDays(90),
      amount: targetAmounts[i],
    });
  }

  for (let i = rows.length; i < count; i += 1) {
    const pair = randomNonTargetPair();
    rows.push({
      id: `TX-${10000 + i}`,
      region: pair.region,
      paymentType: pair.paymentType,
      customer: CUSTOMERS[randomInt(0, CUSTOMERS.length - 1)],
      salesPerson: SALES_PEOPLE[randomInt(0, SALES_PEOPLE.length - 1)],
      date: randomDateInLastDays(90),
      amount: randomInt(500, 15000),
    });
  }

  return rows;
};

export const buildSummarySheetData = (transactions: Transaction[]): CellWithRowAndCol[] => {
  const targetRows = transactions.filter(
    (row) => row.region === TARGET_REGION && row.paymentType === TARGET_PAYMENT,
  );
  const targetTotal = targetRows.reduce((sum, row) => sum + row.amount, 0);

  const matrix: Array<Array<string | number>> = [
    [targetTotal, "", "", ""],
    ["Target Region", TARGET_REGION, "", ""],
    ["Target Payment", TARGET_PAYMENT, "", ""],
    ["Action", "Click A1 (cell 0,0) to open drilldown", "", ""],
    ["Count", targetRows.length, "Expected", formatCurrency(TARGET_TOTAL)],
    [""],
    ["Region", "Payment Type", "Total Amount", "Transaction Count"],
    ...buildSummaryRows(transactions),
  ];

  return matrix.flatMap((row, rowIndex) =>
    row.map((value, colIndex) => ({
      r: rowIndex,
      c: colIndex,
      v: {
        v: value,
        m:
          typeof value === "number" && (rowIndex === 0 || rowIndex >= 6)
            ? formatCurrency(value)
            : undefined,
        bl: rowIndex === 0 || rowIndex === 4 ? 1 : 0,
        bg:
          rowIndex === 0 && colIndex === 0
            ? "#fde68a"
            : rowIndex <= 4 || rowIndex === 6
              ? "#f1f5f9"
              : undefined,
        ht: rowIndex === 0 ? 1 : 0,
        fs: rowIndex === 0 && colIndex === 0 ? 16 : undefined,
        fc: rowIndex === 0 && colIndex === 0 ? "#111827" : undefined,
      },
    })),
  );
};

export const buildDrilldownSheetData = (transactions: Transaction[]): CellWithRowAndCol[] => {
  const details = transactions
    .filter((row) => row.region === TARGET_REGION && row.paymentType === TARGET_PAYMENT)
    .sort((a, b) => b.amount - a.amount);

  const headerRows: Array<Array<string | number>> = [
    ["Drilldown Details", `${TARGET_REGION} / ${TARGET_PAYMENT}`],
    ["Generated At", new Date().toLocaleString()],
    [""],
    ["Txn ID", "Date", "Region", "Payment", "Customer", "Sales Person", "Amount"],
  ];

  const detailRows = details.map((row) => [
    row.id,
    row.date,
    row.region,
    row.paymentType,
    row.customer,
    row.salesPerson,
    row.amount,
  ]);

  return [...headerRows, ...detailRows].flatMap((row, rowIndex) =>
    row.map((value, colIndex) => ({
      r: rowIndex,
      c: colIndex,
      v: {
        v: value,
        m: typeof value === "number" ? formatCurrency(value) : value,
        bl: rowIndex === 0 || rowIndex === 3 ? 1 : 0,
        bg: rowIndex === 0 || rowIndex === 1 || rowIndex === 3 ? "#f8fafc" : undefined,
      },
    })),
  );
};

const buildSummaryRows = (transactions: Transaction[]): Array<Array<string | number>> => {
  return REGIONS.flatMap((region) =>
    PAYMENTS.map((payment) => {
      const filtered = transactions.filter(
        (row) => row.region === region && row.paymentType === payment,
      );
      const total = filtered.reduce((sum, row) => sum + row.amount, 0);

      return [region, payment, total, filtered.length];
    }),
  );
};

const randomDateInLastDays = (days: number): string => {
  const now = Date.now();
  const maxOffsetMs = days * 24 * 60 * 60 * 1000;
  const timestamp = now - randomInt(0, maxOffsetMs);
  return new Date(timestamp).toISOString().slice(0, 10);
};

const randomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const formatCurrency = (value: number): string => {
  return value.toLocaleString("en-US");
};

const randomNonTargetPair = (): {
  region: Transaction["region"];
  paymentType: Transaction["paymentType"];
} => {
  while (true) {
    const region = REGIONS[randomInt(0, REGIONS.length - 1)];
    const paymentType = PAYMENTS[randomInt(0, PAYMENTS.length - 1)];
    if (!(region === TARGET_REGION && paymentType === TARGET_PAYMENT)) {
      return { region, paymentType };
    }
  }
};
