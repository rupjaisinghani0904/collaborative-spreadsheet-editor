import { UserProfile } from "./User";

export type Cell = {
  id: [number, number];
  data: string;
  display: string;
};

export type SpreadsheetJSON = {
  cells: Cell[][];
  selected: Map<UserProfile, [number, number]>;
};
