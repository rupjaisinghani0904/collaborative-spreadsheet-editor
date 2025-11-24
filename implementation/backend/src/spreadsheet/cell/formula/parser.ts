import { CstParser } from "chevrotain";
import {
  AdditionOperator,
  allTokens,
  AvgFunc,
  Comma,
  LParen,
  MultiplicationOperator,
  NumberLiteral,
  PowerFunc,
  RangeOperator,
  CellToken,
  RefFunc,
  RParen,
  StringLiteral,
  SumFunc,
  Plus,
  FunctionToken,
} from "./lexer";

// ----------------- parser -----------------
// Note that this is a Pure grammar, it only describes the grammar
// Not any actions (semantics) to perform during parsing.

class FormulaPure extends CstParser {
  expression: any;
  concatenationExpression: any;
  additionExpression: any;
  multiplicationExpression: any;
  atomicExpression: any;
  parenthesisExpression: any;
  functionExpr: any;
  sumFunction: any;
  avgFunction: any;
  powerFunction: any;
  refFunction: any;
  rangeExpression: any;

  constructor() {
    super(allTokens);

    const $ = this;

    $.RULE("expression", () => {
      $.OR([{ ALT: () => $.SUBRULE($.additionExpression) }]);
    });

    // lowest precedence thus it is first in the rule chain
    // The precedence of binary expressions is determined by how far down the Parse Tree
    // The binary expression appears.
    $.RULE("additionExpression", () => {
      $.SUBRULE($.multiplicationExpression, { LABEL: "lhs" });
      $.MANY(() => {
        // consuming 'AdditionOperator' will consume either Plus or Minus as they are subclasses of AdditionOperator
        $.CONSUME(AdditionOperator);
        //  the index "2" in SUBRULE2 is needed to identify the unique position in the grammar during runtime
        $.SUBRULE2($.multiplicationExpression, { LABEL: "rhs" });
      });
    });

    $.RULE("multiplicationExpression", () => {
      $.SUBRULE($.atomicExpression, { LABEL: "lhs" });
      $.MANY(() => {
        $.CONSUME(MultiplicationOperator);
        $.SUBRULE2($.atomicExpression, { LABEL: "rhs" });
      });
    });

    $.RULE("atomicExpression", () =>
      $.OR([
        { ALT: () => $.SUBRULE($.parenthesisExpression) },
        { ALT: () => $.SUBRULE($.functionExpr) },
        { ALT: () => $.CONSUME(NumberLiteral) },
        { ALT: () => $.CONSUME(StringLiteral) },
      ])
    );

    $.RULE("functionExpr", () => {
      $.OR([
        { ALT: () => $.SUBRULE($.refFunction) },
        { ALT: () => $.SUBRULE($.sumFunction) },
        { ALT: () => $.SUBRULE($.powerFunction) },
        { ALT: () => $.SUBRULE($.avgFunction) },
      ]);
    });

    $.RULE("refFunction", () => {
      $.CONSUME(RefFunc);
      $.CONSUME(LParen);
      $.CONSUME(CellToken);
      $.CONSUME(RParen);
    });

    $.RULE("parenthesisExpression", () => {
      $.CONSUME(LParen);
      $.SUBRULE($.expression);
      $.CONSUME(RParen);
    });

    $.RULE("powerFunction", () => {
      $.CONSUME(PowerFunc);
      $.CONSUME(LParen);
      $.SUBRULE($.expression, { LABEL: "base" });
      $.CONSUME(Comma);
      $.SUBRULE2($.expression, { LABEL: "exponent" });
      $.CONSUME(RParen);
    });

    // New rule for SUM function
    $.RULE("sumFunction", () => {
      $.CONSUME(SumFunc);
      $.CONSUME(LParen);
      $.SUBRULE($.rangeExpression);
      $.CONSUME(RParen);
    });

    // New rule for AVG function
    $.RULE("avgFunction", () => {
      $.CONSUME(AvgFunc);
      $.CONSUME(LParen);
      $.SUBRULE($.rangeExpression);
      $.CONSUME(RParen);
    });

    // New rule for range expressions
    $.RULE("rangeExpression", () => {
      $.CONSUME1(CellToken);
      $.CONSUME(RangeOperator);
      $.CONSUME2(CellToken);
    });
    // very important to call this after all the rules have been defined.
    // otherwise the parser may not work correctly as it will lack information
    // derived during the self analysis phase.
    this.performSelfAnalysis();
  }
}

// wrapping it all together
// reuse the same parser instance.
export const FormulaParser = new FormulaPure();
