# ClaimProof

[![CI](https://github.com/Sharif899/claimproof/actions/workflows/ci.yml/badge.svg)](https://github.com/Sharif899/claimproof/actions/workflows/ci.yml)

![ClaimProof cover](media/cover.webp)

Check every claim before you publish.

ClaimProof is a free open source workbench that helps journalists test
whether an AI answer, summary or draft is actually supported by its
sources before publication. Paste the source material and the draft.
ClaimProof splits the draft into claims, matches each claim to its
closest evidence sentence, and flags invented numbers, missing names,
flipped negation and quotes that are not in the source.

Live: https://sharif899.github.io/claimproof/

Tests: 13 passed.

## Why it exists

Newsrooms now use AI to summarise documents, draft explainers and
answer research questions. The danger is a fluent answer with invented
citations, unsupported claims or a confident tone that hides weak
evidence. ClaimProof shows evidence strength and uncertainty so a human
editor can decide. It never declares a story true.

## What it does

1. Claim extraction from AI summaries, drafts and research answers.
2. Source grounding with supported, partly supported, unsupported and
   contradicted labels, each with its evidence sentence.
3. Exact checks for numbers and named people and places, because
   fluent text invents detail there first.
4. Negation clash detection, so a flipped denial reads as contradicted
   instead of supported.
5. Quote verification against the source text.
6. Blind review mode. Verdicts stay hidden until a reviewer grades
   each claim, then agreement between reviewer and engine is scored.
   That agreement record is judge calibration evidence.
7. Editor report export in Markdown and JSON, with a SHA 256 report
   fingerprint computed in the browser.
8. Three labelled sample cases so anyone can see it work in seconds.

## Privacy and security

Everything runs in the browser. There is no server, no account and no
model call, so sensitive reporting material never leaves the page.
All pasted text is escaped before rendering, so hostile markup in a
draft cannot run as code. The engine is deterministic: the same input
always gives the same verdict, and the same engine file runs in the
browser and in the Node test suite.

## Honest limits

ClaimProof measures evidence strength against the source you provide.
It cannot know whether the source itself is true. Word overlap can
miss deep paraphrase, so partly supported claims need a human check.
English is the launch language. Yoruba and Nigerian Pidgin proof
cases come after the English core passes blind calibration.

## Run it

Open index.html in a browser, or serve the folder with any static
host. There are no dependencies and no build step.

Run the tests with Node 20 or newer:

```bash
npm test
```

## Roadmap

1. Blind calibration study with working journalists and published
   agreement numbers by claim type.
2. Citation passage matching for numbered references.
3. Open benchmark dataset of journalism claim checking cases with
   synthetic and consented material clearly labelled.
4. Yoruba and Nigerian Pidgin proof cases after English calibration.
5. Self host packaging for newsrooms with sensitive material.

## Built by

Sherif Olabode, Senior AI Evaluator and Software Engineer in Lagos.
ClaimProof extends the evaluation discipline of evalforgeservice:
blind review, judge calibration, release gates and honest limits.

GitHub: https://github.com/Sharif899
Portfolio: https://0xninofi.vercel.app

MIT licensed. Contributions welcome. See CONTRIBUTING.md.

## Star And Contribute

ClaimProof helps journalists and editors check whether a draft is supported by its sources before publishing. If it helps your newsroom or your learning, star the repo so other editors can find it.

New contributors can start with a scoped issue labelled `good first issue`. Comment on the issue first so work is not duplicated.

