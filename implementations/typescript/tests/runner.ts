import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { parse } from "../src/index.js";

const TESTS_DIR = path.resolve(process.cwd(), "../../tests");
const VALID_DIR = path.join(TESTS_DIR, "valid");
const INVALID_DIR = path.join(TESTS_DIR, "invalid");

test("Valid .mem files parse successfully", async (t) => {
  const validFiles = fs.readdirSync(VALID_DIR).filter(f => f.endsWith('.mem'));
  for (const file of validFiles) {
    await t.test(file, () => {
      const content = fs.readFileSync(path.join(VALID_DIR, file), "utf8");
      // Should not throw
      const doc = parse(content);
      assert.ok(doc);
      assert.ok(doc.formatVersion);
      assert.ok(Array.isArray(doc.sections));
    });
  }
});

test("Invalid .mem files throw ParseError", async (t) => {
  const invalidFiles = fs.readdirSync(INVALID_DIR).filter(f => f.endsWith('.mem'));
  for (const file of invalidFiles) {
    await t.test(file, () => {
      const content = fs.readFileSync(path.join(INVALID_DIR, file), "utf8");
      // Should throw
      assert.throws(() => {
        parse(content);
      }, (err: any) => err.name === "ParseError", `Expected ${file} to throw a ParseError`);
    });
  }
});
