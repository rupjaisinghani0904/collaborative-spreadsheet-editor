import { Cell } from "../src/spreadsheet/cell/cell";
import { FormulaEvaluator } from "../src/spreadsheet/cell/formula/evaluator";
import { Spreadsheet } from "../src/spreadsheet/spreadsheet";
import { cellIDToCode } from "../src/utils";

describe("Formala Parser", () => {
  let spreadsheet: Spreadsheet;
  let selected: Cell;
  let parser: FormulaEvaluator;
  beforeEach(() => {
    spreadsheet = new Spreadsheet();
    parser = spreadsheet.getParser();
  });

  it("should parse arithmetic", () => {
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("1 + (2 * 3)");
    expect(parser.evaluate(selected)).toEqual(7);
  });

  it("should have correct order of operations", () => {
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("2 + 1 * (2 + 3)");
    expect(parser.evaluate(selected)).toEqual(7);
  });

  it("should parse cell references", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("100");
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("REF(A3) + 1");
    expect(parser.evaluate(selected)).toEqual(101);
  });

  it("should update cell references", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("100");
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("REF(A3) + 1");
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("10");
    selected = spreadsheet.selectCell(0, 0);
    expect(parser.evaluate(selected)).toEqual(11);
  });

  it("should parse sumFunctions", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("2");
    selected = spreadsheet.selectCell(3, 0);
    selected.updateData("5");
    selected = spreadsheet.selectCell(2, 1);
    selected.updateData("5");
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("SUM(A3..B5)");
    expect(parser.evaluate(selected)).toEqual(12);
  });

  it("should parse avgFunctions", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("2");
    selected = spreadsheet.selectCell(3, 0);
    selected.updateData("5");
    selected = spreadsheet.selectCell(2, 1);
    selected.updateData("5");
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("AVG(A3..B5)");
    spreadsheet.removeColumn(1);
    expect(parser.evaluate(selected)).toEqual(3.5);
  });

  it("should not parse range expressions alone", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("2");
    selected = spreadsheet.selectCell(3, 0);
    selected.updateData("5");
    selected = spreadsheet.selectCell(2, 1);
    selected.updateData("5");
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("A3..B5");
    expect(parser.evaluate(selected)).toEqual(undefined);
  });

  it("should parse formulas containing sumFunctions coorectly", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("2");
    selected = spreadsheet.selectCell(3, 0);
    selected.updateData("5");
    selected = spreadsheet.selectCell(2, 1);
    selected.updateData("5");
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("2/SUM(A3..B5) * 3");
    expect(parser.evaluate(selected)).toEqual(0.5);
  });

  it("should parse formulas containing avgFunctions coorectly", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("2");
    selected = spreadsheet.selectCell(3, 0);
    selected.updateData("5");
    selected = spreadsheet.selectCell(2, 1);
    selected.updateData("5");
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("2/AVG(A3..B5) * 3");
    expect(parser.evaluate(selected)).toEqual(1.5);
  });

  it("should parse avgFunctions correctly when no values in range", () => {
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("AVG(A3..A5)");
    expect(parser.evaluate(selected)).toEqual("#DIV/0!");
  });

  it("should parse sumFunctions coorectly when no values in range", () => {
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("SUM(A3..A5)");
    expect(parser.evaluate(selected)).toEqual(0);
  });

  it("should parse sumFunctions coorectly when string values in range", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("2");
    selected = spreadsheet.selectCell(3, 0);
    selected.updateData("5");
    selected = spreadsheet.selectCell(2, 1);
    selected.updateData('"Hello"');
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("SUM(A3..B5)");
    expect(parser.evaluate(selected)).toEqual(7);
  });

  it("should parse string concatenation correctly", () => {
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData('"hello" + " " + "world"');
    expect(parser.evaluate(selected)).toEqual("hello world");
  });

  it("should parse string concatenation through references correctly", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData('"hello "');
    selected = spreadsheet.selectCell(3, 0);
    selected.updateData('"world"');
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("REF(A3) + REF(A4)");
    expect(parser.evaluate(selected)).toEqual("hello world");
  });

  it("should parse string concatenation through references correctly", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData('"hello "');
    selected = spreadsheet.selectCell(3, 0);
    selected.updateData('"world"');
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("REF(A3) + REF(A4)");
    expect(parser.evaluate(selected)).toEqual("hello world");
  });

  it("should parse string concatenation through both methods correctly", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData('"hello "');
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData('REF(A3) + "world"');
    expect(parser.evaluate(selected)).toEqual("hello world");
  });

  it("should throw circular reference error when refering to selected cell", () => {
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("REF(A1)");
    expect(parser.evaluate(selected)).toEqual("#CIRC");
  });

  it("should throw circular reference error", () => {
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("REF(A2)");
    selected = spreadsheet.selectCell(1, 0);
    selected.updateData("REF(A1)");
    expect(parser.evaluate(selected)).toEqual("#CIRC");
  });

  it("should recursively update dependencies", () => {
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("3");
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("REF(A3) + 1");
    selected = spreadsheet.selectCell(1, 0);
    selected.updateData("REF(A1) + 1");
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("4");
    selected = spreadsheet.selectCell(1, 0);
    expect(parser.evaluate(selected)).toEqual(6);
  });

  it("should display an error when a reference is removed", () => {
    selected = spreadsheet.selectCell(4, 0);
    selected.updateData("3");
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("REF(A5)");
    spreadsheet.removeRow(4);
    expect(parser.evaluate(selected)).toEqual("#REF");
  });

  it("should display an error when a reference is removed", () => {
    selected = spreadsheet.selectCell(0, 4);
    selected.updateData("3");
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("REF(E1)");
    spreadsheet.removeColumn(4);
    expect(parser.evaluate(selected)).toEqual("#REF");
  });

  it("should display an error when a range reference is removed", () => {
    selected = spreadsheet.selectCell(0, 4);
    selected.updateData("3");
    selected = spreadsheet.selectCell(0, 3);
    selected.updateData("5");
    selected = spreadsheet.selectCell(0, 0);
    selected.updateData("AVG(D1..E1)");
    spreadsheet.removeColumn(4);
    expect(parser.evaluate(selected)).toEqual("#REF");
  });

  it("should relatively address when rows are added and removed", () => {
    selected = spreadsheet.selectCell(3, 2);
    selected.updateData("3");
    selected = spreadsheet.selectCell(3, 3);
    selected.updateData("REF(C4)");
    expect(parser.evaluate(selected)).toEqual(3);
    spreadsheet.removeRow(0);
    spreadsheet.addRow(0);
    expect(parser.evaluate(selected)).toEqual(3);
    expect(selected.getData()).toEqual("REF(C4)");
  });

  it("should relatively address when columns are added and removed", () => {
    selected = spreadsheet.selectCell(3, 2);
    selected.updateData("3");
    selected = spreadsheet.selectCell(3, 3);
    selected.updateData("REF(C4)");
    expect(parser.evaluate(selected)).toEqual(3);
    spreadsheet.removeColumn(0);
    spreadsheet.addColumn(0);
    expect(parser.evaluate(selected)).toEqual(3);
    expect(selected.getData()).toEqual("REF(C4)");
  });

  it("should relatively address when columns are added and removed", () => {
    selected = spreadsheet.selectCell(3, 0);
    selected.updateData("3");
    expect(parser.evaluate(selected)).toEqual(3);
    spreadsheet.addColumn(0);
    selected = spreadsheet.selectCell(3, 0);
    expect(parser.evaluate(selected)).toEqual(undefined);
  });

  it("should relatively address when a row is added between a cell and its reference", () => {
    selected = spreadsheet.selectCell(4, 0);
    selected.updateData("3");
    selected = spreadsheet.selectCell(3, 1);
    selected.updateData("REF(A5)");
    spreadsheet.addRow(4);
    selected = spreadsheet.selectCell(5, 0);
    expect(parser.evaluate(selected)).toEqual(3);
    selected = spreadsheet.selectCell(3, 1);
    expect(selected.getData()).toEqual("REF(A6)");
  });
});
