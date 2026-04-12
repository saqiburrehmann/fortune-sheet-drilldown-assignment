export interface Cell {
  r: number;
  c: number;
  v: {
    v: string | number;
  };
}

export interface Sheet {
  name: string;
  celldata: Cell[];
}