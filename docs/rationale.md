# Rationale

The `.mem` format was created to solve a specific problem in the AI and tooling ecosystem: **persistent, portable project state**.

## Why not JSON?
JSON is excellent for machines but terrible for humans to read and edit manually, especially when dealing with multi-line text, comments, and instructions.

## Why not YAML?
YAML is human-readable but famously complex to parse securely and deterministically. It has dozens of edge cases.

## Why not Markdown?
Markdown is great for prose, but extracting structured, typed data (like key-value pairs or distinct state parameters) requires complex heuristics and error-prone regex.

## The `.mem` Solution
`.mem` bridges the gap. It provides strict, predictable sections (`!`) and key-value properties (`=`) that are trivially easy for a machine to parse into an AST, while remaining completely plain-text and human-friendly for version control and manual editing.
