# The `.mem` Format Specification

**Version:** 1.0.0  
**Status:** Active  
**License:** MIT  
**Filename Extension:** `.mem`  
**Provisional Media Type:** `text/x-mem`  

## 1. Introduction

The `.mem` format is a lightweight, plain-text specification designed to provide persistent, structured memory for AI systems. 

By standardizing memory as a human-readable file, the `.mem` format ensures that context survives session boundaries and agent handoffs. This format acts as a portable memory layer that works across AI assistants, enabling interoperability while allowing implementations to reduce the amount of information transmitted to AI systems by representing structured knowledge in a compact form.

### 1.1. Design Principles

The `.mem` format is designed around five core principles:
1. **Human-readable:** The format must be easily readable and editable by humans without specialized tooling.
2. **Machine-parseable:** The structure must allow for strict, deterministic parsing without complex heuristics.
3. **Git-friendly:** Because it is pure text, it is natively understood by version control. Diffs are readable, and merge conflicts are easily resolved.
4. **AI-efficient:** It encourages structural shorthand that implementations can use to increase information density and often reduce token usage.
5. **Tool-independent:** It is a universal protocol, not tied to any single CLI, IDE extension, or AI model.

### 1.2. Scope

This specification defines the syntax and parsing behavior of `.mem` documents.

It does **not** define:
*   How AI systems reason over memory
*   How implementations store memory internally
*   Transport protocols
*   Synchronization mechanisms

### 1.3. Conformance

A parser is conformant if it correctly parses all required constructs defined by this specification and preserves unknown sections and directives without modification.

### 1.4. Terminology

The key words "MUST", "MUST NOT", "REQUIRED", "SHALL", "SHALL NOT", "SHOULD", "SHOULD NOT", "RECOMMENDED", "MAY", and "OPTIONAL" in this document are to be interpreted as described in RFC 2119.

---

## 2. Lexical Grammar and Parser Behavior

A `.mem` file is an indentation-sensitive, line-oriented document.

### 2.1. Encoding and Line Endings
*   `.mem` files MUST be UTF-8 encoded. Implementations MUST preserve Unicode input without forced normalization.
*   Files MUST use LF (`\n`) or CRLF (`\r\n`) line endings. Parsers MUST handle both transparently.
*   The maximum line length is explicitly unlimited.

### 2.2. Whitespace and Indentation
*   Section headers (`!`) MUST begin at column 0. No leading whitespace is permitted.
*   Indented lines belong to the current active section.
*   Parsers MUST support both Space (`\x20`) and Tab (`\x09`) characters for indentation. Tabs SHOULD be treated as 2 spaces for alignment purposes.
*   Blank lines (lines containing only whitespace or no characters) MUST be ignored by the parser.

### 2.3. Comments
*   Any line where the first non-whitespace character is a hash (`#`) is a comment.
*   Comments MUST be completely ignored by the parser.
*   Inline comments (e.g., `key = value # comment`) are NOT supported. The `#` must be the first non-whitespace character on the line.

### 2.4. Parse Errors
A parser MUST reject documents when:
*   The `!format` declaration is missing.
*   The `!format` declaration is not the first non-comment line.
*   The format version string is an invalid semantic version.
*   Reserved syntax is malformed.

---

## 3. File Structure

### 3.1. The Format Declaration
The first non-blank, non-comment line of any valid `.mem` file MUST be a format declaration.

*   **Syntax:** `!format <semver>`
*   **Example:** `!format 1.0.0`
*   Parsers MUST strictly validate the Semantic Versioning string (e.g., `\d+(?:\.\d+\.\d+)?`). Variations like `v1` or `1.x` MUST trigger a parse error.

### 3.2. Sections
Information is divided into distinct, top-level sections using the `!` prefix at column 0.

*   **Syntax:** `!<section_name> [optional parameters]`
*   Section names MUST be strictly case-sensitive.
*   Everything following a section header, until the next `!` header, is considered the content of that section.

### 3.3. Reserved Sections
The following section names are officially reserved by this specification:
*   `!meta`: Project metadata and environmental context.
*   `!state`: The active state of the project (e.g., current task).
*   `!files`: Key files relevant to the current objective.
*   `!arch`: Architectural decisions and project structure.
*   `!deps`: External dependencies and libraries.
*   `!rules`: Coding conventions and behavioral directives.
*   `!mem [YYYY-MM-DD]`: Chronological session logs.

**Namespace Reservation:** Section names beginning with `!_` (e.g., `!_custom`) are explicitly reserved for future standard extensions.

**Reserved `!meta` Fields:** Under the `!meta` section, the following keys are reserved for common properties: `name`, `description`, `version`, `created`, `updated`, `author`, `license`, `repository`. Tools SHOULD converge on these keys when writing metadata.

Future versions MAY define additional reserved sections. 
Implementations MUST parse and securely preserve unknown sections, even if they do not natively understand them.

### 3.4. Directives
Directives are immediate instructions or rules aimed directly at the AI agent reading the file.
*   **Syntax:** `!!<instruction>`
*   **Example:** `!!never commit directly to main`
*   Directives MAY be placed anywhere within a section to provide high-priority, localized context.

### 3.5. Key-Value Pairs
Standard property assignment within sections.
*   **Syntax:** `[indent]<key> = <value>`
*   Keys MUST be strictly case-sensitive.
*   **Escaping:** No complex escaping is required. The key is defined as all text before the first `=` character, trimmed of leading/trailing whitespace. The value is defined as all text after the first `=` character until the end of the line, trimmed. For example, in `task = Hello:World = true`, the key is `task` and the value is `Hello:World = true`.

---

## 4. Implementation Guidelines

Building a robust ecosystem around the `.mem` format relies on separating responsibilities. Tool builders SHOULD structure their implementations around distinct layers, using `.mem` as an Intermediate Representation (IR):

1.  **Parser:** Reads the `.mem` text file and produces an Abstract Syntax Tree (AST) or structured object.
2.  **Renderer:** Transforms the parsed structure into an optimized text payload (e.g., a system prompt block for an AI assistant).
3.  **Loader:** Orchestrates injecting the Renderer output into the target application or workflow.

### 4.1. Informative Example: Text-Based Prompts
Example prompt-based implementations MAY wrap the rendered memory inside an implementation-specific container to clearly separate project memory from surrounding prompt text.

Example container:

```xml
<project_memory>
!format 1.0.0
!state
  task = Fix the authentication race condition
!mem 2026-07-09
  - Implemented Tier 4 tests
</project_memory>
```

**Instruction for AI Agents:**
When rendered into an AI's context, tools generally instruct the AI system to treat the injected memory block as read-only ground truth, and prompt the AI not to attempt to modify the contents of the block directly in conversational responses. The `.mem` format itself does not mandate how AI systems internalize these instructions; it only mandates how the document is structured.

---

## 5. Versioning & Compatibility

The `.mem` format is explicitly designed to be extensible. Tool authors MAY define custom section headers (e.g., `!mytarget`) as long as they adhere to the section syntax regex and do not use the reserved `!_` prefix.

### 5.1. Versioning
The format adheres to Semantic Versioning expectations:
*   **1.x.x:** Backward-compatible additions (e.g., adding a new standard reserved section).
*   **2.0.0:** May introduce breaking syntax changes.

### 5.2. Compatibility
To ensure forward compatibility, parsers MUST adhere to the following rules:
*   Future versions MUST NOT break valid 1.x documents without a major version increment.
*   Unknown sections MUST be preserved.
*   Unknown directives MUST be preserved.
*   Unknown metadata keys MUST be preserved.

### 5.3. Governance
The canonical specification is maintained in the public `mem-spec` repository.

---

## 6. Minimal Valid Example

The following is a complete, valid `.mem` document demonstrating the format:

```text
!format 1.0.0

# This is a comment and will be ignored
!state
  task = Fix authentication race condition
  did = Implemented Tier 4 tests

!meta
  name = Awesome App
  version = 1.0.0
  framework = react
  runtime = node

!files
  auth/login.ts
  auth/session.ts

!arch
  Use JWT tokens stored in HttpOnly cookies
  Never log sensitive user data

!mem 2026-07-09
  - Completed auth flow refactor
  - Next: Integrate with payment API
```

---

## Appendix A (Informative): Loader Examples

When a target AI tool uses JSON or YAML configurations, the tool loader MAY inject a root-level property pointing to the memory file, rather than embedding the entire text body, if supported by the tool's architecture.

The path SHOULD be resolved relative to the project root.

**JSON:**
```json
{
  "project_memory_path": "./project.mem"
}
```
