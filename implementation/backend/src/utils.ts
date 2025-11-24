import { SpreadsheetJSON } from "./models/spreadsheet";
import { Spreadsheet } from "./spreadsheet/spreadsheet";

export function cellCodeToID(code: string): [number, number] {
  const match = code.match(/^([A-Z]+)(\d+)$/);
  if (!match) {
    throw new Error(`Invalid cell code format: ${code}`);
  }
  const [_, colStr, rowStr] = match;

  const col =
    colStr
      .split("")
      .reduce(
        (acc, char) => acc * 26 + char.charCodeAt(0) - "A".charCodeAt(0) + 1,
        0
      ) - 1;

  const row = parseInt(rowStr) - 1;

  if (row < 0) {
    throw new Error(`Invalid row number in cell code: ${code}`);
  }

  return [row, col];
}

export function cellIDToCode(row: number, col: number): string {
  if (row < 0 || col < 0) {
    throw new Error(`Invalid coordinates: row=${row}, col=${col}`);
  }

  // Convert column number to letter code
  let colStr = "";
  let colNum = col + 1;
  while (colNum > 0) {
    colNum--;
    colStr = String.fromCharCode("A".charCodeAt(0) + (colNum % 26)) + colStr;
    colNum = Math.floor(colNum / 26);
  }

  // Convert row to 1-based string
  return `${colStr}${row + 1}`;
}

export function loadJSON(json: SpreadsheetJSON): Spreadsheet {
  const rows = json.cells.length;
  const cols = json.cells[0].length;
  const spreadsheet = new Spreadsheet(rows, cols);
  json.cells.forEach((row) =>
    row.forEach((cell) => {
      let selected = spreadsheet.selectCell(cell.id[0], cell.id[1]);
      selected.updateData(cell.data);
    })
  );
  spreadsheet.notifyAllReferences();
  return spreadsheet;
}
