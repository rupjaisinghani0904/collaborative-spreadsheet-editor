import { CstNode, tokenMatcher } from "chevrotain";
import { cellCodeToID, cellIDToCode } from "../../../utils";
import { Cell } from "../cell";
import { Plus, Multi, NumberLiteral, StringLiteral } from "./lexer";
import { FormulaParser } from "./parser";
import { Adjustment, Axis } from "./evaluator";
import { error } from "console";
import {
  CircularReferenceError,
  DivisionError,
  OperationError,
  ReferenceError,
} from "./formulaErrors";

// ----------------- Interpreter -----------------
const BaseCstVisitor = FormulaParser.getBaseCstVisitorConstructor();

export class FormulaInterpreter extends BaseCstVisitor {
  getReferenceCell: (row: number, col: number) => Cell;
  visitingCell: Cell;
  constructor(callback: (row: number, col: number) => Cell) {
    super();
    this.getReferenceCell = callback;
    // This helper will detect any missing or redundant methods on this visitor
    this.validateVisitor();
  }

  visitCell(cell: Cell) {
    this.visitingCell = cell;
  }

  finishVisit() {
    this.visitingCell = undefined;
  }

  expression(ctx: { additionExpression: CstNode | CstNode[] }) {
    if (ctx.additionExpression) {
      return this.visit(ctx.additionExpression);
    }
  }

  additionExpression(ctx: {
    lhs: CstNode | CstNode[];
    rhs: CstNode[];
    AdditionOperator: { [x: string]: any };
  }) {
    let result = this.visit(ctx.lhs);

    // "rhs" key may be undefined as the grammar defines it as optional (MANY === zero or more).
    if (ctx.rhs) {
      ctx.rhs.forEach((rhsOperand, idx) => {
        // there will be one operator for each rhs operand
        let rhsValue = this.visit(rhsOperand);
        let operator = ctx.AdditionOperator[idx];

        if (tokenMatcher(operator, Plus)) {
          if (typeof result == typeof rhsValue) {
            result += rhsValue;
          } else {
            throw new OperationError("Cannot add constants of different types");
          }
        } else {
          // Minus
          if (typeof result == "number" && typeof rhsValue == "number") {
            result -= rhsValue;
          } else {
            throw new OperationError(
              "Substraction expressions can only contail numeric constants"
            );
          }
        }
      });
    }
    return result;
  }

  multiplicationExpression(ctx: {
    lhs: CstNode | CstNode[];
    rhs: any[];
    MultiplicationOperator: { [x: string]: any };
  }) {
    let result = this.visit(ctx.lhs);
    // "rhs" key may be undefined as the grammar defines it as optional (MANY === zero or more).
    if (ctx.rhs) {
      ctx.rhs.forEach((rhsOperand, idx) => {
        // there will be one operator for each rhs operand
        let rhsValue = this.visit(rhsOperand);
        let operator = ctx.MultiplicationOperator[idx];
        if (typeof result == "number" && typeof rhsValue == "number") {
          if (tokenMatcher(operator, Multi)) {
            result *= rhsValue;
          } else {
            // Division
            if (rhsValue == 0) {
              throw new DivisionError("Divided by zero");
            }
            result /= rhsValue;
          }
        } else {
          throw new OperationError(
            "Multiplication and Division expressions can only contain numeric constants"
          );
        }
      });
    }
    return result;
  }

  atomicExpression(ctx: {
    parenthesisExpression: CstNode | CstNode[];
    NumberLiteral: { image: string }[];
    StringLiteral: { image: string }[];
    functionExpr: CstNode | CstNode[];
  }) {
    if (ctx.parenthesisExpression) {
      // passing an array to "this.visit" is equivalent
      // to passing the array's first element
      return this.visit(ctx.parenthesisExpression);
    } else if (ctx.NumberLiteral) {
      // If a key exists on the ctx, at least one element is guaranteed
      return parseFloat(ctx.NumberLiteral[0].image);
    } else if (ctx.StringLiteral) {
      const str = ctx.StringLiteral[0].image;
      return str.slice(1, str.length - 1);
    } else if (ctx.functionExpr) {
      return this.visit(ctx.functionExpr);
    }
  }

  functionExpr(ctx: {
    refFunction: CstNode | CstNode[];
    sumFunction: CstNode | CstNode[];
    powerFunction: CstNode | CstNode[];
    avgFunction: CstNode | CstNode[];
  }) {
    if (ctx.refFunction) {
      return this.visit(ctx.refFunction);
    } else if (ctx.sumFunction) {
      return this.visit(ctx.sumFunction);
    } else if (ctx.powerFunction) {
      return this.visit(ctx.powerFunction);
    } else if (ctx.avgFunction) {
      return this.visit(ctx.avgFunction);
    }
  }

  refFunction(ctx: { CellToken: { image: string }[] }) {
    // decode reference cell
    let cellCode = ctx.CellToken[0].image;
    let [row, col] = cellCodeToID(cellCode);
    // get reference cell from callback function
    let referenceCell: Cell;
    try {
      referenceCell = this.getReferenceCell(row, col);
    } catch {
      throw new ReferenceError(`Referenced cell ${cellCode} does not exist`);
    }
    // get display value of reference cell
    let value: string;
    try {
      value = referenceCell.getDisplay();
    } catch {
      throw new ReferenceError(`Referenced cell ${cellCode} does not exist`);
    }
    // add the current cell as to the reference cells references
    try {
      this.visitingCell.addReference(referenceCell);
    } catch (error) {
      throw error;
    }
    if (value.match(/[0-9]\d*(\.\d+)?/)) {
      return parseFloat(value);
    }
    return value;
  }

  parenthesisExpression(ctx: { expression: CstNode | CstNode[] }) {
    // The ctx will also contain the parenthesis tokens, but we don't care about those
    // in the context of calculating the result.
    return this.visit(ctx.expression);
  }

  powerFunction(ctx: {
    base: CstNode | CstNode[];
    exponent: CstNode | CstNode[];
  }) {
    const base = this.visit(ctx.base);
    const exponent = this.visit(ctx.exponent);
    return Math.pow(base, exponent);
  }

  sumFunction(ctx: { rangeExpression: CstNode | CstNode[] }) {
    try {
      const values = this.visit(ctx.rangeExpression);
      return values.reduce((sum: number, val: number) => sum + val, 0);
    } catch (error) {
      throw error;
    }
  }

  avgFunction(ctx: { rangeExpression: CstNode | CstNode[] }) {
    let values: any;
    try {
      values = this.visit(ctx.rangeExpression);
    } catch (error) {
      throw error;
    }
    if (values.length === 0) {
      throw new DivisionError("No values in range");
    }
    const sum = values.reduce((acc: number, val: number) => acc + val, 0);
    return sum / values.length;
  }

  rangeExpression(ctx: { CellToken: { image: string }[] }) {
    // Get the cell references (not values)
    const [startReference, endReference] = [
      ctx.CellToken[0].image,
      ctx.CellToken[1].image,
    ]; // Split into two parts
    const [startRow, startCol] = cellCodeToID(startReference); // Convert to row/col
    const [endRow, endCol] = cellCodeToID(endReference);

    const minRow = Math.min(startRow, endRow);
    const maxRow = Math.max(startRow, endRow);
    const minCol = Math.min(startCol, endCol);
    const maxCol = Math.max(startCol, endCol);

    const values = [];

    // Iterate through the range to get values
    for (let row = minRow; row <= maxRow; row++) {
      for (let col = minCol; col <= maxCol; col++) {
        const cell = this.getReferenceCell(row, col);
        if (!cell)
          throw new ReferenceError(
            `Referenced cell ${cellIDToCode(row, col)} does not exist`
          );

        // Add to cell's references
        try {
          this.visitingCell.addReference(cell);
        } catch (error) {
          throw error;
        }

        // Get the actual value
        const value = cell.getDisplay();
        const numValue = parseFloat(value);
        if (!isNaN(numValue) && numValue.toString() === value) {
          values.push(numValue);
        }
      }
    }
    return values;
  }
}

export class RelativeAddresser extends BaseCstVisitor {
  adjustment: Adjustment;
  axis: Axis;
  index: number;
  constructor() {
    super();
    // This helper will detect any missing or redundant methods on this visitor
    this.validateVisitor();
  }

  setAdjustment(adjustment: Adjustment) {
    this.adjustment = adjustment;
  }

  setAxis(axis: Axis) {
    this.axis = axis;
  }

  setIndex(index: number) {
    this.index = index;
  }

  resetParams() {
    this.adjustment = undefined;
    this.axis = undefined;
    this.index = undefined;
  }

  expression(ctx: { additionExpression: CstNode | CstNode[] }) {
    if (ctx.additionExpression) {
      return this.visit(ctx.additionExpression);
    }
  }

  additionExpression(ctx: {
    lhs: CstNode | CstNode[];
    rhs: any[];
    AdditionOperator: { [x: string]: any };
  }) {
    let result = String(this.visit(ctx.lhs));

    // "rhs" key may be undefined as the grammar defines it as optional (MANY === zero or more).
    if (ctx.rhs) {
      ctx.rhs.forEach((rhsOperand, idx) => {
        // there will be one operator for each rhs operand
        let rhsValue = this.visit(rhsOperand);
        let operator = ctx.AdditionOperator[idx];

        if (tokenMatcher(operator, Plus)) {
          result += " + " + String(rhsValue);
        } else {
          // Minus
          result += " - " + String(rhsValue);
        }
      });
    }
    return result;
  }

  multiplicationExpression(ctx: {
    lhs: CstNode | CstNode[];
    rhs: any[];
    MultiplicationOperator: { [x: string]: any };
  }) {
    let result = String(this.visit(ctx.lhs));

    // "rhs" key may be undefined as the grammar defines it as optional (MANY === zero or more).
    if (ctx.rhs) {
      ctx.rhs.forEach((rhsOperand, idx) => {
        // there will be one operator for each rhs operand
        let rhsValue = this.visit(rhsOperand);
        let operator = ctx.MultiplicationOperator[idx];

        if (tokenMatcher(operator, Multi)) {
          result += " * " + String(rhsValue);
        } else {
          // Division
          result += " / " + String(rhsValue);
        }
      });
    }

    return result;
  }

  atomicExpression(ctx: {
    parenthesisExpression: CstNode | CstNode[];
    NumberLiteral: { image: string }[];
    StringLiteral: { image: string }[];
    functionExpr: CstNode | CstNode[];
  }) {
    if (ctx.parenthesisExpression) {
      // passing an array to "this.visit" is equivalent
      // to passing the array's first element
      return this.visit(ctx.parenthesisExpression);
    } else if (ctx.NumberLiteral) {
      // If a key exists on the ctx, at least one element is guaranteed
      return ctx.NumberLiteral[0].image;
    } else if (ctx.StringLiteral) {
      // If a key exists on the ctx, at least one element is guaranteed
      return ctx.StringLiteral[0].image;
    } else if (ctx.functionExpr) {
      return this.visit(ctx.functionExpr);
    }
  }

  functionExpr(ctx: {
    refFunction: CstNode | CstNode[];
    sumFunction: CstNode | CstNode[];
    avgFunction: CstNode | CstNode[];
    powerFunction: CstNode | CstNode[];
  }) {
    if (ctx.refFunction) {
      return this.visit(ctx.refFunction);
    } else if (ctx.sumFunction) {
      return this.visit(ctx.sumFunction);
    } else if (ctx.powerFunction) {
      return this.visit(ctx.powerFunction);
    } else if (ctx.avgFunction) {
      return this.visit(ctx.avgFunction);
    }
  }

  refFunction(ctx: { CellToken: { image: string }[] }) {
    // decode reference cell
    let cellCode = ctx.CellToken[0].image;
    let [row, col] = cellCodeToID(cellCode);

    if (this.adjustment == Adjustment.ADD) {
      if (this.axis == Axis.ROW && row >= this.index) {
        row++;
      } else if (this.axis == Axis.COL && col >= this.index) {
        col++;
      }
    } else {
      if (this.axis == Axis.ROW && row > this.index) {
        row--;
      } else if (this.axis == Axis.COL && col > this.index) {
        col--;
      }
    }

    return "REF(" + cellIDToCode(row, col) + ")";
  }

  parenthesisExpression(ctx: { expression: CstNode | CstNode[] }) {
    // The ctx will also contain the parenthesis tokens, but we don't care about those
    // in the context of calculating the result.
    return "(" + String(this.visit(ctx.expression)) + ")";
  }

  powerFunction(ctx: {
    base: CstNode | CstNode[];
    exponent: CstNode | CstNode[];
  }) {
    const base = this.visit(ctx.base);
    const exponent = this.visit(ctx.exponent);
    return `power(${base}, ${exponent})`;
  }

  rangeExpression(ctx: { CellToken: { image: string }[] }) {
    const startRef = ctx.CellToken[0].image;
    const endRef = ctx.CellToken[1].image;

    // Convert and adjust start reference
    let [startRow, startCol] = cellCodeToID(startRef);
    if (this.axis === Axis.ROW && startRow > this.index) {
      startRow--;
    } else if (this.axis === Axis.COL && startCol > this.index) {
      startCol--;
    }

    // Convert and adjust end reference
    let [endRow, endCol] = cellCodeToID(endRef);
    if (this.axis === Axis.ROW && endRow > this.index) {
      endRow--;
    } else if (this.axis === Axis.COL && endCol > this.index) {
      endCol--;
    }

    // Convert back to cell codes
    const adjustedStart = cellIDToCode(startRow, startCol);
    const adjustedEnd = cellIDToCode(endRow, endCol);

    return `${adjustedStart}..${adjustedEnd}`;
  }

  sumFunction(ctx: { rangeExpression: CstNode | CstNode[] }) {
    const range = this.visit(ctx.rangeExpression);
    return `SUM(${range})`;
  }

  avgFunction(ctx: { rangeExpression: CstNode | CstNode[] }) {
    const range = this.visit(ctx.rangeExpression);
    return `AVG(${range})`;
  }
}
