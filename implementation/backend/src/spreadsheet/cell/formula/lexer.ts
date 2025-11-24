import { createToken, Lexer } from "chevrotain";
import { create } from "domain";

// using the NA pattern marks this Token class as 'irrelevant' for the Lexer.
// AdditionOperator defines a Tokens hierarchy but only the leafs in this hierarchy define
// actual Tokens that can appear in the text

export const AdditionOperator = createToken({
  name: "AdditionOperator",
  pattern: Lexer.NA,
});

export const Plus = createToken({
  name: "Plus",
  pattern: /\+/,
  categories: AdditionOperator,
});

export const Minus = createToken({
  name: "Minus",
  pattern: /-/,
  categories: AdditionOperator,
});

export const MultiplicationOperator = createToken({
  name: "MultiplicationOperator",
  pattern: Lexer.NA,
});

export const Multi = createToken({
  name: "Multi",
  pattern: /\*/,
  categories: MultiplicationOperator,
});

export const Div = createToken({
  name: "Div",
  pattern: /\//,
  categories: MultiplicationOperator,
});

export const LParen = createToken({ name: "LParen", pattern: /\(/ });
export const RParen = createToken({ name: "RParen", pattern: /\)/ });
export const NumberLiteral = createToken({
  name: "NumberLiteral",
  pattern: /(?:[0-9]\d*(?:\.\d+)?)|(?:\.\d+)/,
});

export const Comma = createToken({ name: "Comma", pattern: /,/ });

export const RangeOperator = createToken({
  name: "RangeOperator",
  pattern: /\.\./,
});

// Cell Reference Tokens
export const CellToken = createToken({
  name: "CellToken",
  pattern: /[A-Z]+[1-9][0-9]*/,
});

export const StringLiteral = createToken({
  name: "StringLiteral",
  pattern: /"(?:[^\\"]|\\(?:[bfnrtv"\\/]|u[0-9a-fA-F]{4}))+"/,
});

// marking WhiteSpace as 'SKIPPED' makes the lexer skip it.
export const WhiteSpace = createToken({
  name: "WhiteSpace",
  pattern: /\s+/,
  group: Lexer.SKIPPED,
});

// Base function token (abstract)
export const FunctionToken = createToken({
  name: "FunctionToken",
  pattern: Lexer.NA,
});

export const RefFunc = createToken({
  name: "RefFunc",
  pattern: /REF/i,
  categories: FunctionToken,
});

// Function tokens
export const SumFunc = createToken({
  name: "SumFunc",
  pattern: /SUM/i,
  categories: FunctionToken,
});

export const AvgFunc = createToken({
  name: "AvgFunc",
  pattern: /AVG/i,
  categories: FunctionToken,
});

export const PowerFunc = createToken({
  name: "PowerFunc",
  pattern: /POWER/i,
  categories: FunctionToken,
});

export const allTokens = [
  WhiteSpace, // First as it's most common
  // Categories
  AdditionOperator,
  MultiplicationOperator,
  // Operators
  Plus,
  Minus,
  Multi,
  Div,
  // Parentheses
  LParen,
  RParen,
  Comma,
  // Cell References
  RangeOperator,
  CellToken,
  FunctionToken,
  RefFunc,
  // Functions
  SumFunc,
  AvgFunc,
  PowerFunc,
  // Literals
  NumberLiteral,
  StringLiteral,
];
export const FormulaLexer = new Lexer(allTokens);
