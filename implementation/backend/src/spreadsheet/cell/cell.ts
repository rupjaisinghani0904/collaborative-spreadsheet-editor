import { CellJSON } from "../../models/spreadsheet";
import { Adjustment, Axis, FormulaEvaluator } from "./formula/evaluator";
import { CircularReferenceError } from "./formula/formulaErrors";

/**
 * Cell
 *
 * Represents a cell in a spreadsheet.
 * Keeps track of location, formula and display data, dependencies, referneces, and the parser of the spreadsheet it's in.
 */
export class Cell {
  data: string;
  display: string;
  id: [number, number];
  dependencies: Set<Cell>;
  references: Set<Cell>;
  parser: FormulaEvaluator;

  constructor(row: number, col: number, parser: FormulaEvaluator) {
    this.data = "";
    this.display = "";
    this.id = [row, col];
    this.dependencies = new Set<Cell>();
    this.references = new Set<Cell>();
    this.parser = parser;
  }

  // ID
  public getID(): [number, number] {
    return this.id;
  }

  // DATA
  public getData() {
    return this.data;
  }

  public updateData(data: string) {
    this.data = data;
    this.executeFormula();
  }

  public executeFormula() {
    let val = this.parser.evaluate(this);
    this.setDisplay(val ? String(val) : "");
    this.notifyDependencies();
  }

  setDisplay(value: string) {
    this.display = value;
  }

  public getDisplay() {
    return this.display;
  }

  // REFERENCES
  public addReference(ref: Cell): void {
    this.references.add(ref);
    ref.addDependency(this);
    if (this.detectCircularReferences()) {
      this.removeReference(ref);
      ref.removeDependency(this);
      throw new CircularReferenceError("Circular reference detected");
    }
  }

  detectCircularReferences(): boolean {
    const visited = new Set<Cell>();
    const stack: Cell[] = [];

    stack.push(this);

    while (stack.length > 0) {
      const currentCell = stack[stack.length - 1];
      if (!visited.has(currentCell)) {
        visited.add(currentCell);
        if (currentCell.getReferences()) {
          for (const ref of currentCell.getReferences()) {
            if (stack.includes(ref) && visited.has(ref)) {
              return true;
            }
            if (!visited.has(ref)) {
              stack.push(ref);
            }
          }
        }
      } else {
        stack.pop();
      }
    }
    return false;
  }

  public removeReference(ref: Cell): void {
    this.references.delete(ref);
  }

  public getReferences(): Cell[] {
    return Array.from(this.references);
  }

  public addDependency(dep: Cell): void {
    this.dependencies.add(dep);
  }

  public removeDependency(dep: Cell): void {
    this.dependencies.delete(dep);
  }

  public notifyDependencies(): void {
    this.dependencies.forEach((cell) => cell.executeFormula());
  }

  public relativeAddress(adjustment: Adjustment, axis: Axis, index: number) {
    let val = this.parser.relativeAddress(this, adjustment, axis, index);
    this.updateData(val ? val : "");
  }

  public incRow(): void {
    this.id[0]++;
  }

  public incCol(): void {
    this.id[1]++;
  }

  public decRow(): void {
    this.id[0]--;
  }

  public decCol(): void {
    this.id[1]--;
  }

  public toJSON(): CellJSON {
    return {
      id: this.id,
      data: this.data,
      display: this.display,
    };
  }
}
