import { UserProfile } from "./User";

export enum MessageMethod {
  WELCOME = "welcome",
  SHEET = "spreadsheet",
  ADJUST = "adjust",
  UPDATE = "update",
  SAVE = "save",
  IDS = "ids",
  CELL_SELECTION = "cell_selection",
}

export enum Axis {
  ROW,
  COL,
}

export enum Adjustment {
  ADD,
  REMOVE,
}

type MessageHeader = {
  user: UserProfile;
  sheetId: string;
  timestamp: string;
  method: MessageMethod;
};

export type SpreadsheetMessage = MessageHeader;

export type AdjustMessage = MessageHeader & {
  adjustment: Adjustment;
  axis: Axis;
  index?: number;
};

export type UpdateMessage = MessageHeader & {
  cell: [number, number];
  data: string;
};

export type SaveAsMessage = MessageHeader & {
  newId: string;
};

export type IdsMessage = {
  method: MessageMethod.IDS;
  timestamp: string;
  sheetIds: string[];
};

export type CellSelectionMessage = MessageHeader & {
  cell: [number, number];
};
