import { SpreadsheetJSON } from "../models/spreadsheet";
import { UserProfile } from "../models/user";
import {
  getSheetIds,
  getSpreadsheet,
  saveSpreadsheet,
} from "../services/storageService";
import { Adjustment, Axis } from "../spreadsheet/cell/formula/evaluator";
import { Spreadsheet } from "../spreadsheet/spreadsheet";
import { loadJSON } from "../utils";

/**
 * CollaborativeEditor
 *
 * A singleton class which acts as a service layer between our WebSocketServer, Spreadsheet objects, and Redis.
 * Modifies Spreadsheet objects and saves them to Redis.
 * Maps sheetIds to Spreadsheets and maps Users to sheetIds.
 */
export class CollaborativeEditor {
  static #instance: CollaborativeEditor;
  private spreadsheets: Map<string, Spreadsheet>;
  private users: Map<UserProfile, string>;

  private constructor() {
    this.spreadsheets = new Map();
    this.users = new Map();
    this.loadSpreadsheets();
  }

  public static get instance(): CollaborativeEditor {
    if (!CollaborativeEditor.#instance) {
      CollaborativeEditor.#instance = new CollaborativeEditor();
    }
    return CollaborativeEditor.#instance;
  }

  public addUser(user: UserProfile) {
    this.users.set(user, "");
  }

  public selectSheet(user: UserProfile, sheetId: string): SpreadsheetJSON {
    this.users.set(user, sheetId);
    let spreadsheet = this.spreadsheets.get(sheetId);
    if (!spreadsheet) {
      throw new Error(`Sheet ID: ${sheetId} not found`);
    }
    return spreadsheet.toJSON();
  }

  public adjustSize(
    sheetId: string,
    adjustment: Adjustment,
    axis: Axis,
    index: number
  ): SpreadsheetJSON {
    let spreadsheet = this.spreadsheets.get(sheetId);
    if (adjustment == Adjustment.ADD) {
      if (axis == Axis.ROW) {
        spreadsheet.addRow(index);
      } else {
        spreadsheet.addColumn(index);
      }
    } else {
      if (axis == Axis.ROW) {
        spreadsheet.removeRow(index);
      } else {
        spreadsheet.removeColumn(index);
      }
    }
    return spreadsheet.toJSON();
  }

  public updateCell(
    sheetId: string,
    cell: [number, number],
    data: string
  ): SpreadsheetJSON {
    let spreadsheet = this.spreadsheets.get(sheetId);
    let selected = spreadsheet.selectCell(cell[0], cell[1]);
    selected.updateData(data);
    return spreadsheet.toJSON();
  }

  public saveAs(sheetId: string, newId: string): string[] {
    let spreadsheet = this.spreadsheets.get(sheetId);
    this.spreadsheets.set(newId, spreadsheet);
    saveSpreadsheet(newId, spreadsheet.toJSON());
    return this.getSheetIds();
  }

  private loadSpreadsheets() {
    this.newSpreadsheet();
    let sheetIds: string[];
    getSheetIds()
      .then((res) => {
        console.log(res);
        sheetIds = res;
        sheetIds.forEach(async (sheetId) => {
          let json: SpreadsheetJSON;
          getSpreadsheet(sheetId)
            .then((res) => {
              json = res;
              let spreadsheet: Spreadsheet = loadJSON(json);
              this.spreadsheets.set(sheetId, spreadsheet);
            })
            .catch((err) => console.log(err));
        });
      })
      .catch((err) => console.log(err));
  }

  public getSheetIds(): string[] {
    return Array.from(this.spreadsheets.keys());
  }

  private newSpreadsheet(rows?: number, cols?: number): void {
    const id = "untitled";
    let sheet: Spreadsheet;
    if (rows && cols) {
      sheet = new Spreadsheet(rows, cols);
    } else {
      sheet = new Spreadsheet();
    }
    this.spreadsheets.set(id, sheet);
  }
}
