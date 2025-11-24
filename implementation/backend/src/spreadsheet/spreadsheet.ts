import { SpreadsheetJSON } from "../models/spreadsheet";
import { Cell } from "./cell/cell";
import { Adjustment, Axis, FormulaEvaluator } from "./cell/formula/evaluator";

/**
 * Spreadsheet
 *
 * Represents a spreadsheet using a 2D array of Cells.
 * Has a FormulaEvaluator passed to cells and used to parse and evaluate formulas.
 * Keeps track of a selected cell which can be modified.
 * Dimensions of the cells array can be modified.
 */
export class Spreadsheet {
  private cells: Cell[][];
  private selected?: Cell;
  private parser: FormulaEvaluator;

  constructor(rows: number = 5, cols: number = 5) {
    this.parser = new FormulaEvaluator((row: number, col: number): Cell => {
      return this.cells[row][col];
    });
    this.cells = [];
    for (let i = 0; i < rows; i++) {
      let row = [];
      for (let j = 0; j < cols; j++) {
        row.push(new Cell(i, j, this.parser));
      }
      this.cells.push(row);
    }
    this.selected = undefined;
  }

  public selectCell(row: number, col: number): Cell {
    this.selected = this.cells[row][col];
    return this.selected;
  }

  public getSelected(): Cell {
    if (this.selected) {
      return this.selected;
    } else {
      throw new Error("No cell selected");
    }
  }

  public addRow(index?: number) {
    let row: Cell[] = [];
    const numRows = this.numRows();
    if (index > numRows || index < 0) {
      throw new Error(`Invalid index: ${index}`);
    }
    const insertR = index || index == 0 ? index : numRows;

    // insert row at the given index
    for (let c = 0; c < this.numCols(); c++) {
      row.push(new Cell(insertR, c, this.parser));
    }
    this.cells.splice(insertR, 0, row);

    // update cell IDs and relative addresses
    this.cells.map((row, r) =>
      row.map((cell) => {
        if (r > insertR) {
          cell.incRow();
        }
        cell.relativeAddress(Adjustment.ADD, Axis.ROW, index);
      })
    );

    // notify all references of changes
    this.notifyAllReferences();
  }

  public addColumn(index?: number) {
    if (index > this.numCols() || index < 0) {
      throw new Error(`Invalid index: ${index}`);
    }
    const insertC = index || index == 0 ? index : this.numCols();

    this.cells.map((row, r) => {
      // insert column at the given index
      row.splice(insertC, 0, new Cell(r, insertC, this.parser));

      // update cell IDs and relative addresses
      row.map((cell, c) => {
        if (c > insertC) {
          cell.incCol();
        }
        cell.relativeAddress(Adjustment.ADD, Axis.COL, insertC);
      });
    });

    // notify all references of changes
    this.notifyAllReferences();
  }

  public removeRow(index: number = this.numRows() - 1) {
    if (index >= this.numRows() || index < 0) {
      throw new Error(`Invalid index: ${index}`);
    }

    // remove the row at the given index
    this.cells.splice(index, 1);

    // update cell IDs and relative addresses
    this.cells.map((row, r) =>
      row.map((cell) => {
        if (r >= index) {
          cell.decRow();
        }
        cell.relativeAddress(Adjustment.REMOVE, Axis.ROW, index);
      })
    );

    // notify all references of changes
    this.notifyAllReferences();
  }

  public removeColumn(index: number = this.numCols() - 1) {
    if (index >= this.numCols() || index < 0) {
      throw new Error(`Invalid index: ${index}`);
    }

    // remove row at the given index
    this.cells.map((row) => row.splice(index, 1));

    // update cell IDs and relative addresses
    this.cells.map((row) =>
      row.map((cell, c) => {
        if (c >= index) {
          cell.decCol();
        }
        cell.relativeAddress(Adjustment.REMOVE, Axis.COL, index);
      })
    );

    // notify all references of changes
    this.notifyAllReferences();
  }

  public notifyAllReferences() {
    this.cells.forEach((row) =>
      row.forEach((cell) => {
        cell.notifyDependencies();
      })
    );
  }

  public getSize(): object {
    return { rows: this.cells.length, cols: this.cells[0].length };
  }

  public numRows(): number {
    return this.cells.length;
  }

  public numCols(): number {
    return this.cells[0].length;
  }

  public getCells(): Cell[][] {
    return this.cells;
  }

  public getCellIDs(): [number, number][][] {
    return this.cells.map((row) => row.map((cell) => cell.getID()));
  }

  public getCellDisplays(): string[][] {
    return this.cells.map((row) => row.map((cell) => cell.getDisplay()));
  }

  public getCellData(): string[][] {
    return this.cells.map((row) => row.map((cell) => cell.getData()));
  }

  public getCellRefs(): any {
    return this.cells.map((row) =>
      row.map((cell) =>
        Array.from(cell.references).map((cell) => JSON.stringify(cell.getID()))
      )
    );
  }

  public getParser(): FormulaEvaluator {
    return this.parser;
  }

  public toJSON(): SpreadsheetJSON {
    let jsonCells = this.cells;
    return { cells: jsonCells.map((r) => r.map((c) => c.toJSON())) };
  }
}
