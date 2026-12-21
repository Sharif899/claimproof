# Contributing to ClaimProof

Thank you for helping journalists check claims before publication.

## Ground rules

1. Real work only. No placeholder features and no invented numbers.
2. Every engine change ships with a test that proves it.
3. Honest limits stay in the copy. ClaimProof shows evidence strength
   and never declares a story true.
4. Sample cases stay invented and labelled. Never add real people or
   real events to samples without consent.
5. Light interface only, accessible labels on every control.

## Start

```bash
npm test
```

Open index.html in a browser to try your change. The engine file is
shared between the browser and the tests, so keep it dependency free.

## Good first contributions

1. New labelled sample cases with tricky negation or numbers.
2. Better sentence splitting for abbreviations and decimals.
3. Accessibility checks with a screen reader.
4. Calibration case packs for blind review studies.
