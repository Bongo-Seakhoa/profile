export const workExamples = {
  "metapos-app-data-management": {
    type: "AI & access control",
    title: "MetaPOS Mind",
    question: "Can we announce a new returns page?",
    choices: [
      ["Project member", "Wait for the release lead"],
      ["Outside the project", "No project records"],
    ],
    action: "Try the access demo",
    anchor: "request-demo",
    heading: "",
    steps: [],
  },
  "best-eleven": {
    type: "Sports analytics",
    title: "Best Eleven",
    question: "Why can the best individual player be the wrong first pick?",
    choices: [
      ["Choose a keeper first", "A weaker pair"],
      ["Fill both roles together", "A stronger pair"],
    ],
    action: "Try the team selector",
    anchor: "team-selector",
    heading: "How I select a full XI",
    steps: [
      [
        "Delivery by delivery",
        "I used Python to process ball-by-ball Cricsheet records into Parquet files. I combined them with player information and exported smaller JSON files for the browser.",
        "01 / Source",
      ],
      [
        "A fairer comparison",
        "I estimated the run value of each delivery and adjusted ratings for opposition and match context. Other formats can provide evidence for players with a shorter record.",
        "02 / Ratings",
      ],
      [
        "Fill the whole team",
        "I used min-cost flow in JavaScript. Think of one ticket per player and one seat per role. Each player takes one seat, and the solver finds the highest total score that fills every required seat.",
        "03 / Selection",
      ],
    ],
  },
  omnimind: {
    type: "AI engineering",
    title: "OmniMind",
    question: "What was missing from the first graphics review?",
    choices: [
      ["First selection", "Missing shader"],
      ["Revised selection", "Drawing code included"],
    ],
    action: "Inspect the evidence",
    anchor: "evidence-demo",
    heading: "How I choose what to pass on",
    steps: [
      [
        "Start with a task",
        "I designed the tool to start with a question and a specific project. A proposal can explain intent, but only current source can establish what the program does.",
        "01 / Scope",
      ],
      [
        "Select evidence",
        "I set a size limit and made gaps visible so a reviewer can request the missing evidence. The selection records what was included and excludes files that may contain credentials.",
        "02 / Selection",
      ],
      [
        "Keep decisions usable",
        "A handoff carries the decision, its supporting references and unresolved questions to another session. The next reviewer can check the source again if the work changes.",
        "03 / Continuity",
      ],
    ],
  },
  "fxpm-validation-system": {
    type: "Decision systems",
    title: "FXPM",
    question: "How surprising is a winning streak after many attempts?",
    choices: [
      ["One attempt", "Rare by chance"],
      ["Many attempts", "More chances to get lucky"],
    ],
    action: "Try the coin experiment",
    anchor: "coin-experiment",
    heading: "How I evaluate a candidate",
    steps: [
      [
        "Separate comparisons",
        "I grouped strategy comparisons by market conditions and saved the search state between runs. The development scope covered 50 strategies and four market regimes.",
        "01 / Selection",
      ],
      [
        "Question a winner",
        "I investigated how testing many alternatives and reusing related observations can distort the evidence. Controlled simulations help isolate an effect. Historical data shows what occurred under recorded conditions.",
        "02 / Validation",
      ],
      [
        "Allow a decision to stop",
        "I linked selection evidence to readiness checks. A selected candidate can stay in simulation or be blocked by broker, position size, spread or margin checks. The system can also return no eligible candidate.",
        "03 / Readiness",
      ],
    ],
  },
} as const;
export type Example = (typeof workExamples)[keyof typeof workExamples];

export function exampleFor(id: string) {
  return Object.hasOwn(workExamples, id)
    ? workExamples[id as keyof typeof workExamples]
    : undefined;
}

export const archive = {
  "fxpm-1-4-forex-portfolio-manager": {
    name: "FxPM 1.4",
    scope: "Archived system · Python and JavaScript",
    question: "Where can someone see signals, exposure and risk together?",
    input: "Signals, open positions and risk information.",
    method:
      "A Python service supplies a JavaScript dashboard that brings the information into a single view.",
    output:
      "A person can check the portfolio state without stitching separate reports together.",
    credit:
      "This is an earlier monitoring project. The newer FXPM selection research belongs to a separate case study.",
  },
  "streamlit-recommender-system": {
    name: "Movie recommender",
    scope: "Team coursework · Streamlit",
    question: "Why might two recommendation lists disagree?",
    input:
      "A viewer’s preferences, ratings from other viewers and movie descriptions.",
    method:
      "One method looks for similar viewers. The other compares movie content. Someone who likes a space drama could get another drama from one list and a space film from the other.",
    output:
      "Two sets of suggestions that a user can compare. The movie example is illustrative.",
    credit:
      "The team worked from an academy template. The record establishes the group workflow without assigning the full implementation to one contributor.",
  },
  "regression-predict-api": {
    name: "Regression Predict API",
    scope: "Coursework fork · Flask",
    question:
      "How does a trained model answer a request from another application?",
    input:
      "A structured message containing a timestamp and weather categories.",
    method:
      "The Flask service converts time and category values into the numeric inputs the trained model expects.",
    output:
      "The caller receives an estimated energy shortfall in a structured JSON response.",
    credit:
      "This course exercise uses a fork of the academy repository. Its history credits the original contributors and does not establish my individual changes.",
  },
  "visualizing-filters-cnn": {
    name: "CNN filter visualisation",
    scope: "Guided project · TensorFlow",
    question: "What kind of pattern activates a particular image filter?",
    input: "A random starting image and one filter from a VGG16 vision model.",
    method:
      "The exercise keeps the model fixed and adjusts the input image a little at a time to increase the chosen filter’s response.",
    output:
      "A picture of a pattern the filter responds to. This does not explain an entire classification.",
    credit: "I followed a guided exercise with a starter notebook.",
  },
  "airqo-environmental-data": {
    name: "AirQo sensor analysis",
    scope: "Exploratory analysis · Jupyter",
    question: "Would a gap in the data distort an air-quality comparison?",
    input: "Time-stamped air-quality sensor readings.",
    method:
      "The notebook checks missing readings, unusual values and relationships between measurements before fitting an example model.",
    output:
      "Diagnostic plots help a reviewer spot gaps and investigate whether an apparent pattern comes from the measurements.",
    credit:
      "The work used a shared starter notebook. The record does not establish independent model accuracy.",
  },
  "mql5-expert-advisor": {
    name: "MQL5 Expert Advisor",
    scope: "Community contribution · MQL5",
    question: "How do you make a chart observation repeatable?",
    input: "Historical prices and a moving range called Bollinger Bands.",
    method:
      "The code expresses a mean-reversion idea as explicit comparisons with that range, so another person can inspect the conditions.",
    output:
      "A reproducible rule that can be compared with the earlier code and notebook.",
    credit:
      "I contributed code and documentation to a community project. This record makes no performance claim.",
  },
  "fxpm-backtester": {
    name: "FxPM Backtester",
    scope: "Archived tool · Python",
    question: "How do you inspect a rule before integrating it?",
    input: "Archived currency prices and a defined set of rules.",
    method:
      "Python replays the observations in order and evaluates the conditions against the historical data.",
    output:
      "A view of when the rules would have applied, useful for inspecting behavior before integration.",
    credit:
      "This historical replay tool predates the validation system. Historical behavior cannot establish future results.",
  },
  "institutional-ls-sr-trading-ea": {
    name: "Price pattern detection",
    scope: "Implementation contribution · MQL5",
    question: "Can two reviewers agree that a chart pattern occurred?",
    input: "A sequence of historical prices near previously marked levels.",
    method:
      "In the break-and-retest example, the code checks whether the price crossed a marked level and later returned to test it. A separate rule covers liquidity sweeps.",
    output:
      "A matching sequence that reviewers can trace in code instead of relying on a visual impression.",
    credit:
      "I contributed implementation and documentation. No independently verified live results are claimed.",
  },
  "openai-trader-experiment": {
    name: "OpenAI Trader Experiment",
    scope: "Experiment developer · Python",
    question: "What can a language model describe from a price history?",
    input: "Historical price examples supplied through a Python script.",
    method:
      "The experiment passes examples to a language model and collects its descriptions of possible decisions.",
    output:
      "A script and notebook let a reviewer compare the explanation with the supplied observations.",
    credit:
      "I built an exploratory prototype. A plausible explanation does not establish predictive accuracy.",
  },
} as const;

export function snapshotFor(id: string) {
  return Object.hasOwn(archive, id)
    ? archive[id as keyof typeof archive]
    : undefined;
}
