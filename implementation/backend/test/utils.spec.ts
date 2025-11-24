import { cellCodeToID, cellIDToCode } from "../src/utils";

describe("Utility Functions", () => {
  it("should convert a cell code to ID", () => {
    expect(cellCodeToID("A2")).toEqual([1, 0]);
  });

  it("should convert a cell ID to code", () => {
    expect(cellIDToCode(1, 0)).toEqual("A2");
  });
});
