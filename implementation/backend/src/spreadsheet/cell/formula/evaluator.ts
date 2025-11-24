import { Cell } from "../cell";
import { FormulaParser } from "./parser";
import { FormulaLexer } from "./lexer";
import { FormulaInterpreter, RelativeAddresser } from "./interpreter";
import {
  CircularReferenceError,
  DivisionError,
  OperationError,
  ReferenceError,
} from "./formulaErrors";

export enum Axis {
  ROW,
  COL,
}

export enum Adjustment {
  ADD,
  REMOVE,
}

export class FormulaEvaluator {
  private _lexer = FormulaLexer;
  private _parser = FormulaParser;
  private _visitor: FormulaInterpreter;
  private _addresser: RelativeAddresser;
  constructor(callback: (row: number, col: number) => any) {
    this._visitor = new FormulaInterpreter(callback);
    this._addresser = new RelativeAddresser();
  }

  evaluate(cell: Cell) {
    this._parser.reset();
    let lexResult = this._lexer.tokenize(cell.getData());
    if (lexResult.errors.length > 0) {
      return "#NOQUOTE";
    }
    this._parser.input = lexResult.tokens;
    let value = this._parser["expression"]();
    let evaluated: any;
    try {
      this._visitor.visitCell(cell);
      evaluated = this._visitor.visit(value);
      this._visitor.finishVisit();
    } catch (error) {
      if (error instanceof ReferenceError) {
        return "#REF";
      } else if (error instanceof CircularReferenceError) {
        return "#CIRC";
      } else if (error instanceof DivisionError) {
        return "#DIV/0!";
      } else if (error instanceof OperationError) {
        return "#BADOP";
      }
    }
    return evaluated;
  }

  relativeAddress(
    cell: Cell,
    adjustment: Adjustment,
    axis: Axis,
    index: number
  ) {
    this._parser.reset();
    let lexResult = this._lexer.tokenize(cell.getData());
    if (lexResult.errors.length > 0) {
      throw new Error(
        `Error tokenizing result: ${JSON.stringify(lexResult.errors)}`
      );
    }
    this._parser.input = lexResult.tokens;
    let value = this._parser["expression"]();
    this._addresser.setAdjustment(adjustment);
    this._addresser.setAxis(axis);
    this._addresser.setIndex(index);
    let addressed = this._addresser.visit(value);
    this._addresser.resetParams();
    return addressed;
  }
}
