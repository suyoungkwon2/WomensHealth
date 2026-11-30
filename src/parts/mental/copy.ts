/** All Part 2 (Mental Health / PTSD) copy lives here so wording can be swapped in one place. */

export const INTRO = {
  title: "Same questionnaire. Same chance of being recognized?",
  body:
    "A short questionnaire helps identify people who may have posttraumatic stress disorder, or PTSD. Women and men answer the same questions. But are their difficulties recognized as frequently?",
};

/** Page 2 — floating card over the questionnaire illustration. */
export const SCORE = {
  title: "How do experiences become a score?",
  body:
    "The PC-PTSD-5 introduces questions that focus on trauma exposure, followed by five yes-or-no questions about symptoms experienced during the past month. Each ‘yes’ counts as one point. Scores of 4 or higher indicate a positive screen and a possible need for further assessment.",
};

export const QUESTIONNAIRE = {
  title: "How does the questionnaire work?",
  subtitle: "PC-PTSD-5 · A brief PTSD screen",
  items: [
    "First, it asks about lifetime exposure to a traumatic event.",
    "If yes, five yes/no questions follow about symptoms experienced in the past month.",
    "Each “Yes” adds 1 point.",
    "The total score ranges from 0 to 5.",
    "In our study comparison, a score of 4 or higher counts as a positive screen.",
  ],
  note: "A positive screen suggests further assessment. It is not a diagnosis.",
  source: "Source: VA National Center for PTSD, PC-PTSD-5; Bovin et al., 2021.",
};

export const INTERVIEW = {
  title: "Missed by the questionnaire, identified in the interview",
  body:
    "Interested in learning the effectiveness of the testing instrument, researchers conducted an independent clinical interview of the tool. Comparing the results revealed that some participants with clinically confirmed PTSD had screened negative on the short questionnaire.",
  note:
    "The CAPS-5 clinical interview served as the diagnostic reference. Interview assessors did not know participants’ questionnaire results.",
};

/** One screening case (the same woman judged twice). Illustration only, not a real participant. */
export const CASE = {
  screening: { label: "Questionnaire screening", bubble: "PTSD not flagged" },
  interview: { label: "Clinical interview", bubble: "PTSD confirmed" },
  // Both ✓ mean "PTSD identified" and both ✕ mean "PTSD not identified".
  key: { yes: "PTSD identified", no: "PTSD not identified" },
  caption: "Missed by screening.",
};

/** Page 4 — floating card over the avatar chart. */
export const RESULT = {
  title: "A larger share of women were missed",
  body:
    "Among participants with clinically confirmed PTSD, the questionnaire missed about one-third of women, compared with fewer than one-fifth of men. The same questions and scoring rules missed a larger proportion of women in this sample.",
};

/** Every person in the chart has PTSD confirmed by the clinical interview. */
export const CHART = {
  eyebrow: "MENTAL HEALTH / PTSD SCREENING",
  title: ["Same questionnaire.", "Different missed-case rates."],
  subtitle:
    "Among veterans with clinically confirmed PTSD, the same screen missed a larger share of women.",
  legendMissed: "Missed by screening",
  legendDetected: "Detected by screening",
  footer: "Bovin et al., 2021 · Veteran sample · Small female PTSD subgroup",
  // Counts from the team's story document (Bovin et al., 2021).
  women: { label: "WOMEN", total: 18, missed: 6 },
  men: { label: "MEN", total: 50, missed: 9 },
};

export const AHA = {
  title: "Asking the same questions does not guarantee equal recognition",
  body:
    "A questionnaire identifies difficulties through its selected questions and scoring rules. In this study, women’s difficulties were more likely to go unrecognized than those provided by men. Evaluating a questionnaire therefore requires looking beyond overall performance to ask how well it identifies women’s needs.",
  note:
    "The study found different missed-case rates but did not establish which specific questions caused the difference.",
  question: "Who does this assessment miss?",
};
