import { Spreadsheet } from "../src/spreadsheet/spreadsheet";

describe("Edit and read cells", () => {
  let spreadsheet: Spreadsheet;
  beforeEach(() => {
    spreadsheet = new Spreadsheet();
  });

  it("should select the correct cell ID", () => {
    spreadsheet.selectCell(1, 2);
    expect(spreadsheet.getSelected().getID()).toEqual([1, 2]);
  });

  it("should edit the data of the selected cell", () => {
    spreadsheet.selectCell(1, 1);
    let selected = spreadsheet.getSelected();
    selected.updateData('"hello"');
    expect(selected.getData()).toEqual('"hello"');
  });

  // it("should throw error if a cell is not selected", () => { // TODO: test error
  //   expect(spreadsheet.getSelected()).toThrow("No cell selected");
  // });

  //   it("should parse the cell data into a formula", () => {
  //     // TODO: add formula tests
  //     spreadsheet.selectCell(1, 1);
  //     let selected = spreadsheet.getSelected();
  //     selected.updateData("hello world");
  //     expect(selected.getFormula()).toEqual(["hello", "world"]);
  //   });
});
