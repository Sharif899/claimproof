"use strict";
/* Sample cases are invented for demonstration and labelled as such
in the interface. They never describe real people or real events. */
const SAMPLES = [
  {
    name: "City budget summary",
    source:
      "The city council approved a road repair budget of 4 million " +
      "dollars on Tuesday. The mayor said work begins in March and " +
      "covers twelve streets in the north district. Officials said " +
      "the budget does not include the river bridge. A public " +
      "report will be published every month until the work ends.",
    draft:
      "The city council approved 4 million dollars for road repairs. " +
      "Work begins in March across twelve streets in the north " +
      "district. The budget also covers the river bridge. " +
      "The mayor promised every road in the city will be fixed " +
      "within six weeks. Officials will publish a public report " +
      "every month."
  },
  {
    name: "Health study summary",
    source:
      "Researchers followed 800 adults for two years. People who " +
      "walked daily reported better sleep than people who did not. " +
      "The study found no clear change in blood pressure. The " +
      "authors said more research is needed before giving medical " +
      "advice.",
    draft:
      "A study of 800 adults found daily walking improved sleep. " +
      "Walking also lowered blood pressure for most people. " +
      "Doctors now recommend walking instead of medicine. " +
      "The authors said more research is needed."
  },
  {
    name: "Election claim check",
    source:
      "The electoral commission said voting opens at 8 in the " +
      "morning and closes at 6 in the evening. Results will be " +
      "announced after counting finishes at each centre. The " +
      "commission denied reports that voting had been postponed.",
    draft:
      "Voting opens at 8 in the morning and closes at 6 in the " +
      "evening. The commission postponed voting in three states. " +
      "Results will be announced after counting finishes."
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { SAMPLES };
}
if (typeof window !== "undefined") {
  window.ClaimProofSamples = SAMPLES;
}
