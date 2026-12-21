"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const engine = require("../engine.js");
const { SAMPLES } = require("../samples.js");

const SOURCE =
  "The city council approved a road repair budget of 4 million " +
  "dollars on Tuesday. Officials said the budget does not include " +
  "the river bridge. Work begins in March.";

test("supported claim matches its source sentence", () => {
  const r = engine.analyse(
    SOURCE, "The city council approved 4 million dollars for road repairs."
  );
  assert.equal(r.total, 1);
  assert.equal(r.claims[0].verdict, "supported");
  assert.ok(r.claims[0].evidence.includes("city council"));
});

test("invented number is flagged and cannot be supported", () => {
  const r = engine.analyse(
    SOURCE, "The city council approved 9 million dollars for road repairs."
  );
  assert.notEqual(r.claims[0].verdict, "supported");
  assert.ok(r.claims[0].flags.some((f) => f.kind === "number"));
});

test("negation clash is contradicted", () => {
  const r = engine.analyse(
    SOURCE, "Officials said the budget includes the river bridge."
  );
  assert.equal(r.claims[0].verdict, "contradicted");
});

test("claim with no source support is unsupported", () => {
  const r = engine.analyse(
    SOURCE, "The mayor promised a new airport for the whole region."
  );
  assert.equal(r.claims[0].verdict, "unsupported");
  assert.equal(r.risk, "high");
});

test("missing named place is flagged", () => {
  const r = engine.analyse(
    SOURCE,
    "The city council approved road repairs across Lagos district."
  );
  assert.ok(r.claims[0].flags.some((f) => f.kind === "name"));
});

test("trust score weights partial claims at half", () => {
  const r = engine.analyse(
    SOURCE,
    "Work begins in March. The mayor promised a new airport " +
    "for the whole region."
  );
  assert.equal(r.total, 2);
  assert.equal(r.trust, 50);
});

test("empty draft gives an honest empty result", () => {
  const r = engine.analyse(SOURCE, "");
  assert.equal(r.total, 0);
  assert.equal(r.trust, 0);
  assert.equal(r.risk, "none");
});

test("real quote found and invented quote caught", () => {
  const found = engine.checkQuotes(
    'Officials said "the budget does not include the river bridge" today.',
    SOURCE
  );
  assert.equal(found[0].found, true);
  const invented = engine.checkQuotes(
    'Officials said "every bridge will be rebuilt this year" today.',
    SOURCE
  );
  assert.equal(invented[0].found, false);
});

test("citation marks are counted", () => {
  assert.equal(
    engine.checkCitations("Roads improve [1]. Work starts (source report).")
      .length,
    2
  );
});

test("blind review agreement counts only graded claims", () => {
  const r = engine.analyse(
    SOURCE,
    "Work begins in March. The mayor promised a new airport " +
    "for the whole region."
  );
  const a = engine.agreement(["supported", null], r.claims);
  assert.equal(a.graded, 1);
  assert.equal(a.rate, 100);
});

test("editor report carries verdicts and the human limit", () => {
  const r = engine.analyse(SOURCE, "Work begins in March.");
  const md = engine.reportMarkdown(r, { when: "today" });
  assert.ok(md.includes("Trust score"));
  assert.ok(md.includes("journalist remains"));
});

test("every sample runs and finds at least one risky claim", () => {
  for (const sample of SAMPLES) {
    const r = engine.analyse(sample.source, sample.draft);
    assert.ok(r.total >= 3, sample.name);
    assert.ok(
      r.counts.unsupported + r.counts.contradicted +
        r.counts.partial >= 1,
      sample.name
    );
  }
});

test("hostile markup stays plain text through the engine", () => {
  const r = engine.analyse(
    SOURCE,
    "<script>alert(1)</script> Work begins in March this year."
  );
  assert.ok(r.total >= 1);
  assert.ok(r.claims[0].claim.includes("Work begins"));
});
