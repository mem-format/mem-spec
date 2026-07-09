# mem-parser

The official TypeScript Reference Parser for the `.mem` open specification format.

`mem-parser` is a zero-dependency, strict line-by-line parser that implements the exact state-machine defined in the `.mem` [1.0.0 Specification](https://github.com/mem-format/mem-spec).

## Installation

```bash
npm install mem-parser
```

## Usage

```typescript
import { parse } from "mem-parser";

const memText = `!format 1.0.0

!state
  task = Parse a document
  !! directive Example
`;

const document = parse(memText);

console.log(document.formatVersion); // 1.0.0
console.log(document.sections[0].name); // "state"
console.log(document.sections[0].children[0].type); // "property"
```

## Canonical Information Model (AST)

The parser strictly generates the Canonical Information Model (CIM) output:

- `Document`
- `Section`
- `PropertyNode`
- `DirectiveNode`
- `TextLineNode`

For more information, see the full [standard repository](https://github.com/mem-format/mem-spec).
