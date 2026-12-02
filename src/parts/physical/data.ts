/** All numbers used on the Physical stage. The footer under a step cites the study it draws on. */

/** One study, in MLA style without page numbers. `authors` ends with its period; `doi` has no URL prefix. */
export type Citation = { authors: string; title: string; journal: string; issue: string; doi: string };

const LEE: Citation = {
  authors: "Lee, Kuan Ken, et al.",
  title: "Sex-Specific Thresholds of High-Sensitivity Troponin in Patients With Suspected Acute Coronary Syndrome",
  journal: "Journal of the American College of Cardiology",
  issue: "vol. 74, no. 16, 2019",
  doi: "10.1016/j.jacc.2019.07.082",
};
const SHEIKH: Citation = {
  authors: "Sheikh, Hassan, et al.",
  title: "Temporal Trends of Enrollment by Sex and Race in Major Cardiovascular Randomized Clinical Trials",
  journal: "CJC Open",
  issue: "vol. 6, no. 2, 2024",
  doi: "10.1016/j.cjco.2023.10.015",
};

// Illustrative lab values (ng/L) — the story is a composite case, not a real patient.
export const TROPONIN = { man: 45, woman: 25 };
/** The man’s level after treatment (illustrative). */
export const TROPONIN_MAN_TREATED = 32;
export const THRESHOLD = { single: 40, men: 34, women: 16 };

// Women’s share of participants in the average cardiovascular trial
// (Sheikh et al., CJC Open, 2024, Table 1; 44.7% from the paper’s introduction). Last period is partial: Jan 2021–Jul 2023.
export const TRIAL_SHARES = [
  { period: "1986–90", value: 20.3 },
  { period: "1991–95", value: 23.5 },
  { period: "1996–2000", value: 26.0 },
  { period: "2001–05", value: 22.8 },
  { period: "2006–10", value: 30.7 },
  { period: "2011–15", value: 29.3 },
  { period: "2016–20", value: 28.8 },
  { period: "2021–23", value: 24.6 },
];
export const DISEASE_BURDEN_SHARE_WOMEN = 44.7;

// Type 1 heart attacks identified (Lee et al., JACC, 2019, Figure 1)
export const IDENTIFIED = {
  women: { before: 1609, after: 2010 },
  men: { before: 2904, after: 3018 },
};

/** One entry per scroll step, in order. `title` is optional. Step indexes are named in PhysicalStage.tsx (`S`). */
export const STEPS: {
  title?: string;
  body: string;
  variant: "dark" | "light" | "veil";
  source?: Citation;
  /**
   * Scroll distance (in screens) over which this step's animation plays. The text card arrives at its
   * reading position when the animation is complete. 0 = the graphic does not change. Bigger = slower.
   */
  run: number;
  /** Wide screens: the card rests a little lower, to stay clear of the graphic above it. */
  low?: boolean;
}[] = [
  {
    variant: "dark",
    run: 0,
    body: "A man and a woman arrive at the emergency room with the same heart attack symptoms. Both get the same blood test.",
  },
  {
    variant: "dark",
    run: 0.8,
    body: "The blood test measures troponin, a marker of heart damage.",
  },
  {
    variant: "dark",
    run: 0.6,
    body: "The cutoff for diagnosing a heart attack is 40 ng/L. Because his level was above it, the man was judged a high-risk patient.",
    source: LEE,
  },
  {
    variant: "dark",
    run: 1,
    body: "The man gets emergency treatment. The woman is sent home.",
  },
  {
    variant: "dark",
    run: 0.9,
    body: "Then, the man recovers. The woman does not.",
  },
  {
    variant: "light",
    run: 0,
    low: true,
    title: "Why did this happen?",
    body: "Same symptoms. Same test. Different outcome. So what went wrong? Let’s investigate.",
  },
  {
    variant: "light",
    run: 0.9,
    title: "Where do these thresholds come from?",
    body: "Medical standards are built on clinical trials. Decades of them. Here is who took part in cardiovascular trials from 1986 to 1990.",
    source: SHEIKH,
  },
  {
    variant: "light",
    run: 1.3,
    title: "Look closer",
    body: "But look closer. In the average trial, only about 1 in 5 participants was a woman. That is almost four men for every woman.",
    source: SHEIKH,
  },
  {
    variant: "light",
    run: 1.5,
    title: "And it didn’t go away",
    body: "This pattern has continued up to recent years. Across eight periods, from 1986 to 2023, women never made up more than a third of participants in the average trial.",
    source: SHEIKH,
  },
  {
    variant: "light",
    run: 0.7,
    title: "Does one number fit everyone?",
    body: "So the evidence behind medical standards came mostly from men. Yet one cutoff, 40 nanograms per liter, was applied to everyone. Was that ever tested on enough women? Let’s find out.",
    source: LEE,
  },
  {
    variant: "light",
    run: 1.4,
    low: true,
    title: "What if we adjust by sex?",
    body: "Researchers established and tested sex-specific thresholds, setting thresholds at 16 ng/L for women and 34 ng/L for men.",
    source: LEE,
  },
  {
    variant: "light",
    run: 1.4,
    low: true,
    title: "Who had been missed?",
    body: "With sex-specific thresholds, 25 percent more women and 4 percent more men were identified as at risk of experiencing a heart attack.",
    source: LEE,
  },
  {
    variant: "veil", // closing text: no graphic behind it
    run: 0.5,
    title: "The same standard does not mean the same care",
    body: "As a result, although one cutoff for everyone looked fair, it concealed who was being missed. To close the gap, we have to ask not just whether patients receive the same test, but whether the standard behind it was tested on people like them.",
  },
];
