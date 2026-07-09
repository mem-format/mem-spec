# The `.mem` Format Specification

**Version:** 1.0.0
**Status:** Active
**License:** MIT

## 1. Introduction

The `.mem` format is a lightweight, plain-text, Git-friendly specification designed to provide persistent, structured memory for AI systems. 

By standardizing memory as a human-readable text file, the `.mem` format ensures that context survives session boundaries and agent handoffs. Because it is pure text, it is natively understood by Git and GitHub—diffs are readable, and merge conflicts are easily resolved.

The key words "MUST", "MUST NOT", "REQUIRED", "SHALL", "SHALL NOT", "SHOULD", "SHOULD NOT", "RECOMMENDED",  "MAY", and "OPTIONAL" in this document are to be interpreted as described in RFC 2119.

---

## 2. File Structure

A `.mem` file is an indentation-sensitive, line-oriented document language. While it shares visual similarities with Markdown, it does not require Markdown's block-level elements (like tables or code blocks).

### 2.1. The Format Declaration
The first line of any valid `.mem` file MUST be a format declaration.

The `!format` declaration identifies the version of the `.mem` specification used by the document. It is part of the protocol layer and MUST appear exactly once as the first line of the file. It is not considered a data section.

*   **Syntax:** `!format <semver>`
*   **Example:** `!format 1.0.0`
*   Parsers MUST strictly validate the Semantic Versioning string (e.g., `\d+(?:\.\d+\.\d+)?`). Variations like `v1` or `1.x` MUST trigger a parse error.

### 2.2. Sections
Information is divided into distinct, top-level sections using the `!` prefix at column 0.
*   **Syntax:** `!<section_name> [optional parameters]`
*   **Common Sections:**
    *   `!state`: The current, active state of the project (What is the agent currently doing?).
    *   `!files`: Key files relevant to the current objective.
    *   `!arch`: Architectural decisions and rules.
    *   `!mem YYYY-MM-DD[THH:MM:SSZ]`: A chronological diary entry. ISO-8601 timestamps are allowed for precise ordering.
        *   Each entry SHOULD be formatted as a bullet point (`- `) or as non-empty indented lines representing a single entry.
        *   Multiple bullets per date are allowed.
*   Everything following a section header, until the next `!` header, is considered the content of that section.

### 2.3. Directives
Directives are immediate instructions or rules aimed directly at the AI agent reading the file.
*   **Syntax:** `!!<instruction>`
*   **Example:** `!!never commit directly to main`
*   Directives MAY be placed anywhere within a section to provide high-priority, localized context.

### 2.4. Key-Value Pairs & Arrays
Standard property assignment within sections.
*   **Syntax:** `[indent] <key>=<value>` (whitespace around `=` is OPTIONAL).
*   **Arrays:** Every non-empty indented line under a section or key represents one entry.
*   **Example:** 
```text
!meta
  generator = AjaxSpeaks
  version = 3.0
  created = 2026-07-09T14:22:01Z

!files
  foo.ts
  bar.ts
  baz.ts
```
This syntax relies on indentation to group properties effectively under a section header.

---

## 3. Integration & IDE Ingestion

AI tools, IDE extensions, and MCP (Model Context Protocol) servers MUST follow specific guidelines when injecting the `.mem` file into an LLM's context window.

### 3.1. XML-Based Prompts (Cline, Roo Code, Claude)
When injecting `.mem` content into standard system prompts or Markdown-based instruction files (e.g., `.clinerules`, `CLAUDE.md`), the tool MUST wrap the parsed content in a `<project_memory>` XML block. 

This prevents prompt injection and clearly delineates the memory payload from the tool's core system prompt.

```xml
<project_memory>
## Current State
Fixing the authentication race condition

## Session: 2026-07-09
- Implemented Tier 4 tests
</project_memory>
```

**Instruction for AI Agents:**
The AI agent MUST treat the contents of the `<project_memory>` block as read-only ground truth. It SHOULD NOT attempt to modify the contents of this block directly in its responses. If the agent needs to update the memory, it MUST invoke the appropriate external tool commands (e.g. `_AJAXSTATE` or `_AJAXLOGS`).

### 3.2. JSON / YAML Configurations
When the target AI tool uses JSON or YAML configurations, the tool MUST inject a root-level property pointing to the memory file, rather than embedding the entire text body, if supported by the tool's architecture.

**Path Resolution:**
The path SHOULD be resolved relative to the project root (where the configuration file resides). Absolute paths are NOT RECOMMENDED as they break portability across team members and CI/CD environments.

**JSON:**
```json
{
  "ajaxspeaks_memory_path": "./project.mem"
}
```

**YAML:**
```yaml
ajaxspeaks_memory_path: "./project.mem"
```

---

## 4. Lexical Grammar (TextMate)

A formal TextMate grammar (`mem.tmLanguage.json`) is maintained to provide robust syntax highlighting across VS Code, Cursor, and compatible IDEs. 

Implementations providing syntax support SHOULD target the following core scopes:
*   `keyword.control.section.mem` (for `!state`, `!files`)
*   `constant.numeric.version.mem` (for `1.0.0`)
*   `keyword.other.directive.mem` (for `!!`)
*   `variable.other.property.mem` (for keys in key-value pairs)
*   `keyword.operator.assignment.mem` (for `=`)

---

## 5. Extensibility & Governance

The `.mem` format is explicitly designed to be extensible. Tool authors MAY define custom section headers (e.g., `!mytarget`) as long as they adhere to the `!<word>` syntax regex: `/^\![a-z]+(?:\s+\d+(?:\.\d+\.\d+)?)?(?:\s+\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}Z)?)?$/`. Unrecognized sections MUST be parsed and preserved securely by standard tools, even if they are ignored during specific formatting operations.

### 5.1. Governance
The specification is maintained in a public repository. Governance may evolve as independent implementations emerge. Major version changes (e.g., `1.0.0` → `2.0.0`) require consensus from active tool maintainers.

---

## 6. Minimal Valid Example

The following is a complete, valid `.mem` document demonstrating the format:

```text
!format 1.0.0

!state
  task = Fix authentication race condition
  did = Implemented Tier 4 tests
  next = Review PR #142

!meta
  framework = react
  runtime = node
  language = typescript

!files
  auth/login.ts
  auth/session.ts

!arch
  Use JWT tokens stored in HttpOnly cookies
  Never log sensitive user data

!mem 2026-07-09
  - Completed auth flow refactor
  - Added test coverage for edge cases
  - Next: Integrate with payment API
```
