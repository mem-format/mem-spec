import { Document, Section, Node, PropertyNode, DirectiveNode, TextLineNode } from "./types.js";

class ParseError extends Error {
  constructor(message: string, public line: number) {
    super(`Parse error at line ${line}: ${message}`);
    this.name = "ParseError";
  }
}

export function parse(input: string): Document {
  const lines = input.split(/\r?\n/);
  
  let formatVersion: string | null = null;
  const sections: Section[] = [];
  
  let currentSection: Section | null = null;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const lineNum = i + 1;
    
    // Ignore blank lines
    if (rawLine.trim().length === 0) {
      continue;
    }
    
    // Ignore comments (first non-whitespace is #)
    if (rawLine.trimStart().startsWith("#")) {
      continue;
    }

    // Must have format as the first non-blank, non-comment line
    if (formatVersion === null) {
      if (!rawLine.startsWith("!format ")) {
        throw new ParseError("Document must begin with '!format <semver>'", lineNum);
      }
      
      const versionStr = rawLine.substring("!format ".length).trim();
      if (!/^\d+\.\d+\.\d+$/.test(versionStr)) {
        throw new ParseError(`Invalid semantic version: '${versionStr}'`, lineNum);
      }
      formatVersion = versionStr;
      continue;
    }

    // Section header (must be at column 0)
    if (rawLine.startsWith("!")) {
      // Directives start with !! but can be at column 0 inside a section
      if (rawLine.startsWith("!!")) {
        if (!currentSection) {
          throw new ParseError("Directive found outside of a section", lineNum);
        }
        const text = rawLine.substring(2).trim();
        if (text.length === 0) {
          throw new ParseError("Directive must contain at least one character", lineNum);
        }
        currentSection.children.push({
          type: "directive",
          text
        });
        continue;
      }
      
      // Parse section header
      const match = /^!([a-z][a-z0-9_-]*)(?:\s+(.*))?$/.exec(rawLine);
      if (!match) {
        throw new ParseError(`Malformed section header: '${rawLine}'`, lineNum);
      }
      
      const name = match[1];
      const parameter = match[2]?.trim() || undefined;
      
      currentSection = {
        name,
        parameter,
        children: []
      };
      sections.push(currentSection);
      continue;
    }

    // Section Content
    if (!currentSection) {
      throw new ParseError("Content found outside of a section", lineNum);
    }
    
    // Check if indented (presence of leading whitespace implies membership, but we don't strictly require leading whitespace for content, though the spec says "Indented lines belong to the current active section" and "Section headers MUST begin at column 0" meaning anything else belongs to the section)
    const trimmed = rawLine.trimStart();
    
    if (trimmed.startsWith("!!")) {
      const text = trimmed.substring(2).trim();
      if (text.length === 0) {
        throw new ParseError("Directive must contain at least one character", lineNum);
      }
      currentSection.children.push({
        type: "directive",
        text
      });
      continue;
    }

    // Property Assignment: <key> = <value>
    const eqIndex = rawLine.indexOf("=");
    if (eqIndex !== -1) {
      const keyStr = rawLine.substring(0, eqIndex).trim();
      const valueStr = rawLine.substring(eqIndex + 1).trim();
      
      if (/^[a-z][a-z0-9_-]*$/.test(keyStr)) {
        currentSection.children.push({
          type: "property",
          key: keyStr,
          value: valueStr
        });
        continue;
      }
      // If it doesn't match the strict property key regex, it falls through to TextLine
    }

    // TextLine (Raw)
    currentSection.children.push({
      type: "textLine",
      text: rawLine.trim() // Assuming we trim text lines, or maybe preserve? Spec says TextLine represents a line.
    });
  }

  if (formatVersion === null) {
    throw new ParseError("Empty document or missing !format declaration", lines.length);
  }

  return {
    formatVersion,
    sections
  };
}
