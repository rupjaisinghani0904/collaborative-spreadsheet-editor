export type CellJSON = {
  id: [number, number];
  data: string;
  display: string;
};

export type SpreadsheetJSON = {
  cells: CellJSON[][];
};
