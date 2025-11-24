import { Cell } from "../src/spreadsheet/cell/cell";
import { Spreadsheet } from "../src/spreadsheet/spreadsheet";

describe("Create new spreadsheet", () => {
  it("should create a 5x5 spreadsheet", () => {
    const spreadsheet = new Spreadsheet();
    expect(spreadsheet.getSize()).toEqual({ rows: 5, cols: 5 });
  });

  it("should create a 3x4 spreadsheet", () => {
    const spreadsheet = new Spreadsheet(3, 4);
    expect(spreadsheet.getSize()).toEqual({ rows: 3, cols: 4 });
  });
});

describe("Add and remove rows and columns", () => {
  let spreadsheet: Spreadsheet;
  let selected: Cell;
  beforeEach(() => {
    spreadsheet = new Spreadsheet();
  });

  it("should add a row at the end of the sheet", () => {
    spreadsheet.addRow();
    expect(spreadsheet.getSize()).toEqual({ rows: 6, cols: 5 });
    let selected = spreadsheet.selectCell(5, 2);
    expect(selected.getID()).toEqual([5, 2]);
  });

  it("should add a column at the end of the sheet", () => {
    spreadsheet.addColumn();
    expect(spreadsheet.getSize()).toEqual({ rows: 5, cols: 6 });
    let selected = spreadsheet.selectCell(2, 5);
    expect(selected.getID()).toEqual([2, 5]);
  });

  it("should remove a row at the end of the sheet", () => {
    spreadsheet.removeRow();
    expect(spreadsheet.getSize()).toEqual({ rows: 4, cols: 5 });
  });

  it("should remove a column at the end of the sheet", () => {
    spreadsheet.removeColumn();
    expect(spreadsheet.getSize()).toEqual({ rows: 5, cols: 4 });
  });

  it("should add a row at a given index", () => {
    spreadsheet.addRow(2);
    expect(spreadsheet.getSize()).toEqual({ rows: 6, cols: 5 });
    let selected = spreadsheet.selectCell(5, 2);
    expect(selected.getID()).toEqual([5, 2]);
  });

  it("should add a column at a given index", () => {
    spreadsheet.addColumn(2);
    expect(spreadsheet.getSize()).toEqual({ rows: 5, cols: 6 });
    let selected = spreadsheet.selectCell(2, 5);
    expect(selected.getID()).toEqual([2, 5]);
  });

  it("should remove a row at a given index", () => {
    let selected: Cell;
    selected = spreadsheet.selectCell(1, 0);
    selected.updateData("2");
    selected = spreadsheet.selectCell(2, 0);
    selected.updateData("3");
    spreadsheet.removeRow(1);
    expect(spreadsheet.getSize()).toEqual({ rows: 4, cols: 5 });
    selected = spreadsheet.selectCell(1, 0);
    expect(selected.getData()).toEqual("3");
    expect(selected.getID()).toEqual([1, 0]);
  });

  it("should remoeve a column at a given index", () => {
    let selected: Cell;
    selected = spreadsheet.selectCell(0, 1);
    selected.updateData("2");
    selected = spreadsheet.selectCell(0, 2);
    selected.updateData("3");
    spreadsheet.removeColumn(1);
    expect(spreadsheet.getSize()).toEqual({ rows: 5, cols: 4 });
    selected = spreadsheet.selectCell(0, 1);
    expect(selected.getData()).toEqual("3");
    expect(selected.getID()).toEqual([0, 1]);
  });

  it("should relatively address references when a row is removed", () => {
    selected = spreadsheet.selectCell(3, 1);
    selected.updateData("50");

    selected = spreadsheet.selectCell(2, 2);
    selected.updateData("(1 + REF(B4)) * 2");

    expect(selected.getData()).toEqual("(1 + REF(B4)) * 2");
    expect(selected.getDisplay()).toEqual("102");

    spreadsheet.removeRow(1);

    expect(selected.getData()).toEqual("(1 + REF(B3)) * 2"); // reference updated
    expect(selected.getDisplay()).toEqual("102"); // value unchanged
  });

  it("should relatively address references when a row is removed", () => {
    selected = spreadsheet.selectCell(3, 1);
    selected.updateData("50");

    selected = spreadsheet.selectCell(2, 2);
    selected.updateData("(1 + REF(B4)) * 2");

    expect(selected.getData()).toEqual("(1 + REF(B4)) * 2");
    expect(selected.getDisplay()).toEqual("102");

    spreadsheet.removeColumn(0);

    expect(selected.getData()).toEqual("(1 + REF(A4)) * 2"); // reference updated
    expect(selected.getDisplay()).toEqual("102"); // value unchanged
  });

  it("should remove the last column if given that index", () => {
    let selected: Cell;
    selected = spreadsheet.selectCell(0, 1);
    selected.updateData("2");
    selected = spreadsheet.selectCell(0, 2);
    selected.updateData("3");
    spreadsheet.removeColumn(4);
    expect(spreadsheet.getSize()).toEqual({ rows: 5, cols: 4 });
    selected = spreadsheet.selectCell(0, 1);
    expect(selected.getData()).toEqual("2");
    selected = spreadsheet.selectCell(0, 2);
    expect(selected.getData()).toEqual("3");
    expect(selected.getID()).toEqual([0, 2]);
  });

  it("should update IDs properly on the last column index", () => {
    let selected: Cell;
    selected = spreadsheet.selectCell(0, 4);
    selected.updateData("2");
    spreadsheet.addColumn(4);
    expect(spreadsheet.getSize()).toEqual({ rows: 5, cols: 6 });
    selected = spreadsheet.selectCell(0, 5);
    expect(selected.getData()).toEqual("2");
    expect(selected.getID()).toEqual([0, 5]);
    selected = spreadsheet.selectCell(0, 4);
    expect(selected.getID()).toEqual([0, 4]);
  });

  it("should update IDs properly on the last row index", () => {
    let selected: Cell;
    selected = spreadsheet.selectCell(4, 0);
    selected.updateData("2");
    spreadsheet.addRow(4);
    expect(spreadsheet.getSize()).toEqual({ rows: 6, cols: 5 });
    selected = spreadsheet.selectCell(5, 0);
    expect(selected.getData()).toEqual("2");
    expect(selected.getID()).toEqual([5, 0]);
    selected = spreadsheet.selectCell(4, 0);
    expect(selected.getID()).toEqual([4, 0]);
  });

  it("should only relatively address the changed axis", () => {
    let selected: Cell;
    selected = spreadsheet.selectCell(1, 2);
    selected.updateData("2");
    selected = spreadsheet.selectCell(2, 2);
    selected.updateData("REF(C2)");
    spreadsheet.addRow(2);
    expect(spreadsheet.getSize()).toEqual({ rows: 6, cols: 5 });
    selected = spreadsheet.selectCell(1, 2);
    expect(selected.getData()).toEqual("2");
    selected = spreadsheet.selectCell(3, 2);
    expect(selected.getData()).toEqual("REF(C2)");
  });
});
