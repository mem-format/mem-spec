# The `.mem` Format Specification

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

This repository contains the canonical specification, formal grammar, and official test suite for the `.mem` file format.

The `.mem` format is a lightweight, plain-text specification designed to provide persistent, structured memory for AI systems. It acts as a portable memory layer that works across AI assistants, enabling interoperability and reducing token usage.

## Resources

- [**SPEC.md**](SPEC.md): The official specification document detailing syntax, parser behavior, and integration guidelines.
- [**grammar/mem.ebnf**](grammar/mem.ebnf): The formal Extended Backus-Naur Form (EBNF) grammar.
- [**tests/**](tests/): The official conformance test suite for `.mem` parsers.

## Conformance

A parser is conformant if it correctly parses all required constructs defined by this specification and passes all tests in the `tests/` directory.

## Governance

The canonical specification is maintained in this public repository.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
