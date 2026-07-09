# Design Decisions

## 1. Single-Level Indentation
The specification natively recognizes only one level of indentation (membership within a section). We decided against nested indentation (like YAML) to keep the parser implementation trivial and to force users to keep state flat and readable.

## 2. Duplicate Keys and Sections
We allow duplicate keys and duplicate sections rather than throwing parse errors. This shifts the merging logic to the downstream application (e.g., an IDE might merge them, a linter might flag them), keeping the base parser incredibly fast and simple.

## 3. Directives (`!!`)
Directives are a first-class citizen because the primary initial use-case for `.mem` involved injecting constraints into AI agent prompts. By giving directives distinct syntax, parsers can isolate them from normal state variables.
