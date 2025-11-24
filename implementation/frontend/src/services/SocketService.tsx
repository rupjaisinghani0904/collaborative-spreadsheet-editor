import {
  Adjustment,
  AdjustMessage,
  Axis,
  CellSelectionMessage,
  MessageMethod,
  SaveAsMessage,
  SpreadsheetMessage,
  UpdateMessage,
} from "../models/Messages";
import { SpreadsheetJSON } from "../models/Spreadsheet";
import { UserProfile, UserSelection } from "../models/User";
import { generateRandomColor } from "../utils";

export class WebSocketService {
  private socket: WebSocket | null = null;
  private token: string | null = null;
  private user: UserProfile | null = null;
  private userColors: Map<string, string> = new Map();
  private onOpenCallbacks: (() => void)[] = [];
  private onCloseCallbacks: (() => void)[] = [];
  private onMessageCallbacks: ((message: any) => void)[] = [];
  private spreadsheetCallback: ((spreadsheet: SpreadsheetJSON) => void) | null =
    null;
  private rowsCallback: ((rows: number) => void) | null = null;
  private colsCallback: ((cols: number) => void) | null = null;
  private selectCallback: ((sheetIds: string[]) => void) | null = null;
  private cellSelectionCallback: ((user: UserSelection) => void) | null = null;

  setToken(token: string) {
    this.token = token;
  }

  connect(url: string) {
    if (!this.token) {
      console.error("No token set. Please authenticate first.");
      return;
    }

    // Append token to URL as a query parameter
    this.socket = new WebSocket(`${url}?token=${this.token}`);
    console.log("Trying to connect");

    this.socket.onopen = () => {
      console.log("WebSocket connection opened");
      this.onOpenCallbacks.forEach((callback) => callback());
    };

    this.socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      console.log(message);
      this.onMessageCallbacks.forEach((callback) => callback(""));
      this.handleMessage(message);
    };

    this.socket.onclose = () => {
      console.log("WebSocket connection closed");
      this.onCloseCallbacks.forEach((callback) => callback());
    };
  }

  onOpen(callback: () => void) {
    this.onOpenCallbacks.push(callback);
  }

  onClose(callback: () => void) {
    this.onCloseCallbacks.push(callback);
  }

  sendMessage(message: Object) {
    const str: string = JSON.stringify(message);
    if (this.socket) {
      this.socket.send(str);
    }
  }

  private handleMessage(message: any) {
    switch (message.method) {
      case MessageMethod.WELCOME:
        console.log(message);
        this.user = {
          username: message.user,
        };
        localStorage.setItem("user", JSON.stringify(this.user));
        if (this.selectCallback) {
          this.selectCallback(message.sheetIds);
        }
        break;
      case MessageMethod.SHEET:
        if (
          this.spreadsheetCallback &&
          this.rowsCallback &&
          this.colsCallback
        ) {
          let sheet: SpreadsheetJSON = message.spreadsheet;
          this.spreadsheetCallback(sheet);
          this.rowsCallback(sheet.cells.length);
          this.colsCallback(sheet.cells[0].length);
        }
        break;
      case MessageMethod.IDS:
        if (this.selectCallback) {
          this.selectCallback(message.sheetIds);
        }
        break;
      case MessageMethod.CELL_SELECTION:
        if (!this.userColors.has(message.user.username)) {
          this.userColors.set(message.user.username, generateRandomColor());
        }
        if (this.cellSelectionCallback) {
          this.cellSelectionCallback({
            user: message.user,
            row: message.cell[0],
            col: message.cell[1],
            color: this.userColors.get(message.user.username)!,
            sheetId: message.sheetId,
          });
        }
        break;
      default:
        console.log("Unknown method:", message);
        break;
    }
  }

  onMessage(callback: (message: any) => void) {
    this.onMessageCallbacks.push(callback);
  }

  setSpreadsheetCallback(callback: (spreadsheet: SpreadsheetJSON) => void) {
    try {
      this.spreadsheetCallback = callback;
      return true;
    } catch {
      return false;
    }
  }

  setRowsCallback(callback: (rows: number) => void) {
    try {
      this.rowsCallback = callback;
      return true;
    } catch {
      return false;
    }
  }

  setColsCallback(callback: (cols: number) => void) {
    try {
      this.colsCallback = callback;
      return true;
    } catch {
      return false;
    }
  }

  setSelectCallback(callback: (sheetIds: string[]) => void) {
    try {
      this.selectCallback = callback;
      return true;
    } catch {
      return false;
    }
  }

  setCellSelectionCallback(callback: (user: UserSelection) => void) {
    try {
      this.cellSelectionCallback = callback;
      return true;
    } catch {
      return false;
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket !== null && this.socket.readyState === WebSocket.OPEN;
  }

  getSpreadsheet(sheetId: string) {
    const message: SpreadsheetMessage = {
      user: this.user!,
      sheetId,
      timestamp: String(Date.now()),
      method: MessageMethod.SHEET,
    };
    this.sendMessage(message);
  }

  adjustSize(
    sheetId: string,
    adjustment: Adjustment,
    axis: Axis,
    index: number
  ) {
    const message: AdjustMessage = {
      user: this.user!,
      sheetId,
      timestamp: String(Date.now()),
      method: MessageMethod.ADJUST,
      adjustment,
      axis,
      index,
    };
    this.sendMessage(message);
  }

  updateCell(sheetId: string, row: number, col: number, value: string) {
    const message: UpdateMessage = {
      user: this.user!,
      sheetId,
      timestamp: String(Date.now()),
      method: MessageMethod.UPDATE,
      cell: [row, col],
      data: value,
    };
    this.sendMessage(message);
  }

  saveSheetAs(newId: string, sheetId: string) {
    const message: SaveAsMessage = {
      user: this.user!,
      sheetId,
      timestamp: String(Date.now()),
      method: MessageMethod.SAVE,
      newId,
    };
    this.sendMessage(message);
  }

  selectCell(sheetId: string, row: number, col: number) {
    const message: CellSelectionMessage = {
      user: this.user!,
      sheetId,
      timestamp: String(Date.now()),
      method: MessageMethod.CELL_SELECTION,
      cell: [row, col],
    };
    this.sendMessage(message);
  }
}

export const wsService = new WebSocketService();
