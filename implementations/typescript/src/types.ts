/**
 * The Canonical Information Model (CIM) for a .mem document.
 */
export interface Document {
  formatVersion: string;
  sections: Section[];
}

export interface Section {
  name: string;
  parameter?: string;
  children: Node[];
}

export type Node = PropertyNode | DirectiveNode | TextLineNode;

export interface PropertyNode {
  type: "property";
  key: string;
  value: string;
}

export interface DirectiveNode {
  type: "directive";
  text: string;
}

export interface TextLineNode {
  type: "textLine";
  text: string;
}
