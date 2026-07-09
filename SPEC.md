# The `.mem` Format Specification

**Version:** 1.0.0  
**Status:** Active  
**License:** MIT  
**Filename Extension:** `.mem`  
**Provisional Media Type:** `text/x-mem`  
**Status:** Unregistered  
**Namespace URI:** `https://memformat.org/ns/1`  

*(Note: Future versions MAY register an official media type with IANA.)*

## 1. Introduction (Normative)

The `.mem` format is a lightweight, plain-text specification designed to provide a portable project-state interchange format.

By standardizing project state as a human-readable file, the `.mem` format ensures that context survives session boundaries and tool handoffs. This format acts as a common state layer that works across IDEs, linters, CI tools, documentation generators, and AI assistants, enabling interoperability while representing structured knowledge in a compact form.

### 1.1. Design Principles

The `.mem` format is designed around five core principles:
1. **Human-readable:** The format must be easily readable and editable by humans without specialized tooling.
2. **Machine-parseable:** The structure must allow for strict, deterministic parsing without complex heuristics.
3. **Git-friendly:** Because it is pure text, it is natively understood by version control. Diffs are readable, and merge conflicts are easily resolved.
4. **Compact:** The format minimizes syntactic overhead while remaining human-readable.
5. **Tool-independent:** It is a universal protocol, not tied to any single ecosystem.

### 1.2. Scope

This specification defines the syntax and parsing behavior of `.mem` documents.

It does **not** define:
*   How downstream systems reason over memory
*   How implementations store memory internally
*   Transport protocols
*   Synchronization mechanisms

### 1.3. Conformance

We define two classes of conformance:

**Parser Conformance**
A conforming parser MUST expose information equivalent to the canonical information model (CIM) defined in Section 4. It MUST correctly parse all required constructs defined by this specification. Parsers MUST preserve semantic content.

**Editor Conformance**
A conforming editor MUST preserve the original formatting, comments, section ordering, and whitespace of unknown constructs.
### 1.4. Terminology

The key words "MUST", "MUST NOT", "REQUIRED", "SHALL", "SHALL NOT", "SHOULD", "SHOULD NOT", "RECOMMENDED", "MAY", and "OPTIONAL" in this document are to be interpreted as described in RFC 2119 and RFC 8174 when, and only when, they appear in all capitals.

---

## 2. Lexical Grammar and Parser Behavior (Normative)

A `.mem` file is an indentation-sensitive, line-oriented document.

### 2.1. Encoding and Line Endings
*   `.mem` files MUST be UTF-8 encoded. Implementations MUST preserve Unicode input without forced normalization.
*   Implementations MUST NOT normalize NFC/NFD automatically.
*   Files MUST use LF (`\n`) or CRLF (`\r\n`) line endings. Parsers MUST handle both transparently.
*   The maximum line length is explicitly unlimited.

### 2.2. Whitespace and Indentation
*   Section headers (`!`) MUST begin at column 0. No leading whitespace is permitted.
*   Indented lines belong to the current active section.
*   Tabs and spaces MAY both be used for indentation.
*   Parsers MUST NOT assign semantic meaning based on indentation width or mixed characters. Only the *presence* of indentation indicates membership within the current section.
*   The specification defines only **one indentation level** inherently. Additional nesting is implementation-defined.
*   Blank lines (lines containing only whitespace or no characters) MUST be ignored by the parser.

### 2.3. Comments
*   Any line where the first non-whitespace character is a hash (`#`) is a comment.
*   Comments MUST be completely ignored by the parser, though they MAY be preserved in the canonical information model.
*   Inline comments (e.g., `key = value # comment`) are NOT supported. The `#` must be the first non-whitespace character on the line.

### 2.4. Semantic Model: Duplicates & Empty Values
*   **Duplicate Sections:** Duplicate sections are fully legal. Parsers MUST preserve all occurrences in the canonical information model. Merging logic is delegated to downstream applications.
*   **Duplicate Keys:** Duplicate keys within a section are fully legal. Parsers MUST preserve all occurrences. Merging logic is delegated to downstream applications.
*   **Empty Values:** Empty values for properties (e.g. `key = `) and empty comments (bare `#`) are legal.

### 2.5. Parse Errors and Recovery
Parse errors are fatal. Parsers MUST NOT attempt to guess intent for malformed syntax. A parser MUST reject documents when:
*   The `!format` declaration is missing.
*   The `!format` declaration is not the first non-comment line.
*   The format version string is an invalid semantic version.
*   Reserved syntax is malformed.

**Examples of Malformed Syntax:**
*   `!format` (Missing version string)
*   `!state\n=` (Property missing key)
*   `!!` (Directive missing text)

### 2.6. Version Negotiation
*   Implementations MUST reject unsupported major versions.
*   Minor versions MAY be accepted if they are forward-compatible.

### 2.7. Parser State Machine

The following state machine summarizes the expected parser behavior for evaluating a line of a `.mem` file:

```mermaid
flowchart TD
    Start --> ReadLine

    ReadLine --> Blank
    ReadLine --> Comment
    ReadLine --> Format
    ReadLine --> Section
    ReadLine --> Content

    Blank --> ReadLine
    Comment --> ReadLine
    Format --> ReadLine
    Section --> ReadLine
    Content --> ReadLine

    ReadLine --> EOF
```

---

## 3. File Structure (Normative)

### 3.1. The Format Declaration
The first non-blank, non-comment line of any valid `.mem` file MUST be a format declaration.

*   **Syntax:** `!format <semver>`
*   **Example:** `!format 1.0.0`
*   Parsers MUST strictly validate the Semantic Versioning string (e.g., `\d+(?:\.\d+\.\d+)?`). Variations like `v1` or `1.x` MUST trigger a parse error.

### 3.2. Sections
Information is divided into distinct, top-level sections using the `!` prefix at column 0.

*   **Syntax:** `!<section_name> [optional parameters]`
*   Section names MUST match the regular expression: `[a-z][a-z0-9_-]*`
*   Section names MUST be strictly case-sensitive.
*   Section parameters are considered opaque strings and MUST be preserved as-is.
*   Section order is semantically insignificant.
*   Everything following a section header, until the next `!` header, is considered the content of that section.

### 3.3. Reserved Sections
The following section names are officially reserved by this specification:
*   `!meta`: Project metadata and environmental context.
*   `!state`: The active state of the project (e.g., current task).
*   `!files`: Key files relevant to the current objective.
*   `!arch`: Architectural decisions and project structure.
*   `!deps`: External dependencies and libraries.
*   `!rules`: Coding conventions and behavioral directives.
*   `!mem`: Chronological session logs. The optional parameter SHOULD be a date in `RFC 3339 full-date (YYYY-MM-DD)` format.

**Namespace Reservation:** Reserved section names begin with `!` followed by a lowercase identifier. Section names beginning with `!_` (e.g., `!_custom`) are explicitly reserved for future standard extensions.

**Reserved `!meta` Fields:** Under the `!meta` section, the following keys are reserved for common properties: `name`, `description`, `version`, `created`, `updated`, `author`, `license`, `repository`. Tools SHOULD converge on these keys when writing metadata.

### 3.4. Directives
Directives are immediate instructions or rules aimed directly at the system reading the file.
*   **Syntax:** `!!<instruction>`
*   **Example:** `!!never commit directly to main`
*   Directives MUST contain at least one character of text. Directives MAY be placed anywhere within a section to provide high-priority, localized context.

### 3.5. Key-Value Pairs
Standard property assignment within sections.
*   **Syntax:** `[indent]<key> = <value>`
*   Keys MUST match the regular expression: `[a-z][a-z0-9_-]*`
*   **Escaping:** No complex escaping is required. The key is defined as all text before the first `=` character, trimmed of leading/trailing whitespace. Keys MUST NOT contain spaces. The value is defined as all text after the first `=` character until the end of the line, trimmed.

---

## 4. Canonical Information Model (CIM) (Normative)

A conforming parser MUST expose information equivalent to the following canonical information model:

```text
Document
 ├── FormatVersion (String)
 ├── Sections[] (Array of Section)
 └── Comments[] (Optional)

Section
 ├── Name (String)
 ├── Parameter (String, Optional)
 ├── Children[] (Array of Node)

Node (Union Type)
 ├── Property { Key: String, Value: String }
 ├── Directive { Text: String }
 └── TextLine { Text: String }
```

*Note: `TextLine` represents a section line that is neither a property nor a directive.*

### 4.1. Example

Given the following `.mem` snippet:
```text
!state
  task = Build parser
  !!never rewrite tests
```

A conforming canonical information model serialized to JSON would resemble:
```json
{
  "name": "state",
  "children": [
    {
      "type": "property",
      "key": "task",
      "value": "Build parser"
    },
    {
      "type": "directive",
      "text": "never rewrite tests"
    }
  ]
}
```

---

## 5. Canonical Serialization (Normative)

To ensure interoperability and minimize version control diffs, writers SHOULD format `.mem` files according to the following canonical serialization rules:

*   **Encoding:** UTF-8
*   **Line Endings:** LF (`\n`)
*   **Indentation:** 2 spaces per indentation level.
*   **Spacing:** Exactly one blank line between sections.
*   **Trailing Whitespace:** No trailing whitespace on any line.
*   **EOF:** Exactly one newline at the end of the file.
*   **Section Order:** Should be preserved if modifying an existing file. For new files, the recommended order is: `!meta`, `!state`, `!files`, `!deps`, `!arch`, `!rules`, `!mem`.

**Default Filename:** While the file can be named anything, the default recommended filename for project-wide memory is `project.mem`.

---

## 6. Compatibility & Unknown Content (Normative)

To ensure forward compatibility and prevent destructive edits, parsers MUST adhere to strict preservation rules:

*   Future versions MUST NOT break valid 1.x documents without a major version increment.
*   Future revisions SHOULD avoid introducing syntax that changes the interpretation of existing valid documents.
*   Parsers MUST preserve the semantic content of unknown constructs conforming to the lexical grammar.
*   Editors SHOULD preserve original formatting of unknown constructs.
*   Malformed syntax MUST generate an error.
*   Unknown sections MUST be preserved.
*   Unknown directives MUST be preserved.
*   Unknown metadata keys MUST be preserved.

---

## 7. Governance (Normative)

The canonical specification is the version published in the `mem-spec` repository.

---

## 8. Security Considerations (Informative)

`.mem` files may contain project state, credentials, architectural implementation details, or other sensitive information. Implementations SHOULD avoid automatically transmitting `.mem` files to external services or executing code embedded within them without explicit user consent.

---

## 9. IANA Considerations

This document requests no IANA actions.

---

## Appendix A (Informative): Loader Examples

When a target tool uses JSON or YAML configurations, the tool loader MAY inject a root-level property pointing to the memory file, rather than embedding the entire text body, if supported by the tool's architecture.

The path SHOULD be resolved relative to the project root.

**JSON:**
```json
{
  "project_memory_path": "./project.mem"
}
```

---

## Appendix B (Normative): EBNF Grammar

The following Extended Backus-Naur Form (EBNF) defines the formal grammar of the `.mem` format:

```ebnf
document
    = { blank_line | comment }, format_decl, { section } ;

format_decl
    = "!format", space, semver, newline ;

section
    = section_header, newline, { section_line } ;

section_header
    = "!", identifier, [ space, parameter ] ;

section_line
    = indent, ( property | directive | text ), newline
    | blank_line
    | comment ;

directive
    = "!!", printable_character, { printable_character } ;

property
    = property_key, [ space ], "=", [ space ], { printable_character } ;

property_key
    = alpha, { alphanumeric | "_" | "-" } ;

identifier
    = lowercase_alpha, { alphanumeric | "_" | "-" } ;

parameter
    = { printable_character } ;

semver
    = digit, { digit }, ".", digit, { digit }, ".", digit, { digit } ;

text
    = { printable_character } ;

indent
    = ( space | tab ), { space | tab } ;

comment
    = "#", { printable_character }, newline ;

blank_line
    = [ indent ], newline ;

lowercase_alpha = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m" | "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z" ;
uppercase_alpha = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L" | "M" | "N" | "O" | "P" | "Q" | "R" | "S" | "T" | "U" | "V" | "W" | "X" | "Y" | "Z" ;
alpha = lowercase_alpha | uppercase_alpha ;
alphanumeric = alpha | digit ;
digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" ;
space = " " ;
tab = "\t" ;
newline = "\n" | "\r\n" ;
printable_character = ? any UTF-8 printable character ? ;
```

---

## References

**Normative References**
*   **RFC 2119**: Key words for use in RFCs to Indicate Requirement Levels
*   **RFC 8174**: Ambiguity of Uppercase vs Lowercase in RFC 2119 Key Words
*   **RFC 3339**: Date and Time on the Internet: Timestamps
*   **RFC 5234**: Augmented BNF for Syntax Specifications: ABNF
*   **SemVer 2.0.0**: Semantic Versioning 2.0.0

**Informative References**
*   **Markdown**: CommonMark Specification
*   **TextMate**: Language Grammars
*   **JSON**: The JavaScript Object Notation (JSON) Data Interchange Format
*   **YAML**: YAML Ain’t Markup Language
