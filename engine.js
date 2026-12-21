"use strict";
/*
ClaimProof engine. Deterministic claim grounding with no model call
and no network. The same file runs in the browser and in Node tests,
so the numbers a journalist sees are the numbers the tests prove.

Method in plain words. A draft is split into claims. Each claim is
matched to the source sentence that shares the most meaning words.
Numbers, named places and people, and negation are checked exactly,
because those are where fluent AI text most often invents detail.
The verdict is evidence strength for a human editor. It is never a
declaration that a story is true.
*/

const STOP = new Set((
  "the a an and or but if then else when while of at by for with " +
  "about into through after over between out against during without " +
  "before under around among is are was were be been being have has " +
  "had having do does did doing would should could ought i you he " +
  "she it we they them his her its our their this that these those " +
  "am an as to in on from than too very can will just said says say " +
  "according also more most other some such only own same so"
).split(" "));

const NEGATIONS = [
  "not", "no", "never", "none", "nobody", "nothing", "neither",
  "nor", "cannot", "cant", "couldnt", "didnt", "doesnt", "dont",
  "isnt", "arent", "wasnt", "werent", "wont", "wouldnt", "without",
  "denied", "denies", "refused", "refuses", "failed", "fails",
  "banned", "blocked", "rejected", "cancelled", "canceled"
];

function normalise(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9%.\s']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stem(word) {
  let w = word.replace(/'s$/, "").replace(/'$/, "");
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith("es")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s")) w = w.slice(0, -1);
  if (w.length > 4 && w.endsWith("e")) w = w.slice(0, -1);
  return w;
}

function contentWords(text) {
  return normalise(text)
    .split(" ")
    .map((w) => w.replace(/^\.+|\.+$/g, ""))
    .filter((w) => w.length > 2 && !STOP.has(w) && !/^\d/.test(w))
    .map(stem);
}

function splitSentences(text) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const parts = clean.match(/[^.!?]+[.!?]+["'”’)]*|[^.!?]+$/g) || [];
  return parts.map((p) => p.trim()).filter((p) => p.length > 0);
}

function splitClaims(draft) {
  return splitSentences(draft).filter(
    (s) => contentWords(s).length >= 3
  );
}

function numbersIn(text) {
  const found = String(text || "").match(
    /\d[\d,]*\.?\d*\s*(?:%|percent|million|billion|thousand)?/gi
  ) || [];
  return found.map((n) =>
    n.toLowerCase().replace(/,/g, "").replace(/\s+/g, " ").trim()
  );
}

function bareNumber(token) {
  return token.replace(/\s*(%|percent|million|billion|thousand)$/, "");
}

function namedThings(text) {
  const words = String(text || "").split(/\s+/);
  const out = [];
  words.forEach((raw, i) => {
    const w = raw.replace(/[^A-Za-z]/g, "");
    if (!w || i === 0) return;
    if (/^[A-Z][a-z]+$/.test(w) || /^[A-Z]{2,}$/.test(w)) out.push(w);
  });
  return [...new Set(out)];
}

function hasNegation(text) {
  const words = normalise(text).replace(/'/g, "").split(" ");
  return words.some((w) => NEGATIONS.includes(w));
}

function overlapScore(claimWords, sourceWords) {
  if (!claimWords.length) return 0;
  const sourceSet = new Set(sourceWords);
  const hits = claimWords.filter((w) => sourceSet.has(w)).length;
  return hits / claimWords.length;
}

function scoreClaim(claim, sourceSentences, sourceText) {
  const claimWords = [...new Set(contentWords(claim))];
  let best = null;
  let bestScore = 0;
  for (const sentence of sourceSentences) {
    const score = overlapScore(
      claimWords, [...new Set(contentWords(sentence))]
    );
    if (score > bestScore) {
      bestScore = score;
      best = sentence;
    }
  }

  const flags = [];
  const claimNumbers = numbersIn(claim);
  const sourceNumbers = numbersIn(sourceText).map(bareNumber);
  const missingNumbers = claimNumbers.filter(
    (n) => !sourceNumbers.includes(bareNumber(n))
  );
  if (missingNumbers.length) {
    flags.push({
      kind: "number",
      detail: "Number not found in source: " +
        missingNumbers.join(", ")
    });
  }

  const sourceLower = normalise(sourceText);
  const missingNames = namedThings(claim).filter(
    (name) => !sourceLower.includes(name.toLowerCase())
  );
  if (missingNames.length) {
    flags.push({
      kind: "name",
      detail: "Name not found in source: " + missingNames.join(", ")
    });
  }

  const claimNeg = hasNegation(claim);
  const bestNeg = best ? hasNegation(best) : false;
  const polarityClash = bestScore >= 0.35 && claimNeg !== bestNeg;
  if (polarityClash) {
    flags.push({
      kind: "negation",
      detail: "Negation differs from the closest source sentence"
    });
  }

  let verdict;
  if (polarityClash && bestScore >= 0.5) verdict = "contradicted";
  else if (bestScore >= 0.62 && !missingNumbers.length &&
           !missingNames.length) verdict = "supported";
  else if (bestScore >= 0.38) verdict = "partial";
  else verdict = "unsupported";

  if (verdict === "unsupported") {
    flags.push({
      kind: "grounding",
      detail: "No source sentence carries this claim"
    });
  } else if (verdict === "partial") {
    flags.push({
      kind: "grounding",
      detail: "Only part of this claim is carried by the source"
    });
  }

  return {
    claim,
    verdict,
    support: Math.round(bestScore * 100),
    evidence: bestScore >= 0.2 ? best : null,
    flags
  };
}

function checkQuotes(draft, sourceText) {
  const quotes = String(draft || "").match(
    /["“]([^"”]{12,})["”]/g
  ) || [];
  const sourceNorm = normalise(sourceText);
  return quotes.map((raw) => {
    const inner = raw.slice(1, -1);
    return {
      quote: inner,
      found: sourceNorm.includes(normalise(inner))
    };
  });
}

function checkCitations(draft) {
  const marks = String(draft || "").match(
    /\[\d+\]|\((?:source|report|study|official)[^)]*\)/gi
  ) || [];
  return marks;
}

const WEIGHTS = {
  supported: 1, partial: 0.5, unsupported: 0, contradicted: 0
};

function analyse(sourceText, draftText) {
  const sourceSentences = splitSentences(sourceText);
  const claims = splitClaims(draftText).map((claim) =>
    scoreClaim(claim, sourceSentences, sourceText)
  );
  const counts = {
    supported: 0, partial: 0, unsupported: 0, contradicted: 0
  };
  claims.forEach((c) => { counts[c.verdict] += 1; });
  const total = claims.length;
  const trust = total
    ? Math.round(
        (claims.reduce((sum, c) => sum + WEIGHTS[c.verdict], 0) /
          total) * 100
      )
    : 0;
  const risky = counts.unsupported + counts.contradicted;
  const risk = total === 0 ? "none"
    : risky === 0 && counts.partial === 0 ? "low"
    : risky / total >= 0.34 ? "high" : "medium";
  const quotes = checkQuotes(draftText, sourceText);
  return {
    claims,
    counts,
    total,
    trust,
    risk,
    sourceSentences: sourceSentences.length,
    quotes,
    badQuotes: quotes.filter((q) => !q.found).length,
    citations: checkCitations(draftText).length
  };
}

function agreement(reviewerGrades, claims) {
  let graded = 0;
  let agreed = 0;
  claims.forEach((claim, i) => {
    const grade = reviewerGrades[i];
    if (!grade) return;
    graded += 1;
    if (grade === claim.verdict) agreed += 1;
  });
  return {
    graded,
    agreed,
    rate: graded ? Math.round((agreed / graded) * 100) : null
  };
}

function reportMarkdown(result, meta) {
  const when = (meta && meta.when) || "";
  const lines = [
    "# ClaimProof editor report",
    "",
    "Generated " + when,
    "",
    "Trust score " + result.trust + " of 100. Risk " + result.risk +
      ". Claims checked " + result.total + ".",
    "",
    "Supported " + result.counts.supported +
      ". Partly supported " + result.counts.partial +
      ". Unsupported " + result.counts.unsupported +
      ". Contradicted " + result.counts.contradicted + ".",
    ""
  ];
  result.claims.forEach((c, i) => {
    lines.push("## Claim " + (i + 1) + " " + c.verdict +
      " support " + c.support + " percent");
    lines.push("");
    lines.push(c.claim);
    lines.push("");
    lines.push("Evidence: " + (c.evidence || "none found"));
    c.flags.forEach((f) => lines.push("Flag: " + f.detail));
    lines.push("");
  });
  lines.push(
    "ClaimProof shows evidence strength. The journalist remains " +
    "the editor and decides what publishes."
  );
  return lines.join("\n");
}

const api = {
  analyse, splitClaims, splitSentences, scoreClaim, checkQuotes,
  checkCitations, agreement, reportMarkdown, contentWords,
  numbersIn, namedThings, hasNegation
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = api;
}
if (typeof window !== "undefined") {
  window.ClaimProof = api;
}
