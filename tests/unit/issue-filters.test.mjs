import { test } from "node:test";
import assert from "node:assert/strict";
import { choices, matchingIssues } from "../../mods/issues/filters.js";

const issues = [
  { number: 7, state: "OPEN", title: "Test preview", author: { login: "sam" }, labels: [{ name: "help wanted" }], assignees: [{ login: "jo" }, { login: "pat" }] },
  { number: 8, state: "OPEN", title: "Other", author: { login: "sam" }, labels: [], assignees: [] },
  { number: 9, state: "CLOSED", title: "No author", author: null, labels: [{ name: "bug" }], assignees: [{ login: "pat" }] },
];
const shown = (filters, extra = {}) => matchingIssues(issues, { query: "", state: "OPEN", me: "jo", filters, ...extra }).map(i => i.number);

test("filter choices deduplicate names, include co-assignees and skip missing authors", () => {
  assert.deepEqual(choices(issues, "author"), ["sam"]);
  assert.deepEqual(choices(issues, "assignee"), ["jo", "pat"]);
  assert.deepEqual(choices(issues, "label"), ["bug", "help wanted"]);
});
test("issue filters combine with title, number, Mine and open or closed state", () => {
  const all = { author: "sam", label: "help wanted", assignee: "pat" };
  assert.deepEqual(shown(all, { mine: true, query: "PREVIEW" }), [7]);
  assert.deepEqual(shown({ author: "sam" }, { query: "#8" }), [8]);
  assert.deepEqual(shown({ ...all, label: "bug" }), []);
  assert.deepEqual(shown({ ...all, author: "other" }), []);
  assert.deepEqual(shown({ ...all, assignee: "other" }), []);
  assert.deepEqual(shown({ label: "bug" }, { state: "CLOSED" }), [9]);
  assert.deepEqual(shown({}, { state: "CLOSED", mine: true }), []);
  assert.deepEqual(shown({}), [7, 8]);
});
