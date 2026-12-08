import type { ReactNode } from "react";
import { ScrollySection, ScrollyStep, TextOverlay } from "@/components";
import { SITE_TITLE } from "@/lib/parts";
import { StoryTone } from "./StoryTone";
import { TitleArt } from "./TitleArt";
import styles from "./Story.module.css";

/**
 * The story around the three parts: title screen, intro, the connecting cards between parts,
 * the conclusion and the reference list. All copy lives in this file so it can be reworded in one place.
 * None of these sections is a header-nav target (no `part`), so the nav highlight only follows the three parts.
 */

const BYLINE = "by Mel Kwon, Doris Wang and Sujin Han";

/**
 * The black pages. The whole screen fades to black gradually (see StoryTone): a "fade zone" of half a screen
 * sits before each black page (to black) and after it (back to clear). The zones are empty and opaque, which also
 * hides the pinned graphic of the part before (it hangs about a screen past its section). They sit outside the
 * section on purpose, so the section starts exactly at its first text
 * (the header progress bar uses `#conclusion` as the start of the Outro).
 */
function Fade({ direction }: { direction: "in" | "out" }) {
  return (
    <div className={direction === "in" ? styles.fadeIn : styles.fadeOut} data-story-fade={direction} aria-hidden="true" />
  );
}

/** One black page per text: white text on black, one screen each. */
function BlackPages({
  id,
  cards,
  fadeIn = true,
  fadeOut = true,
  cta,
}: {
  id: string;
  cards: string[];
  fadeIn?: boolean;
  fadeOut?: boolean;
  /** A last, larger page with the key message (the conclusion's call to action). */
  cta?: { lead: string; text: string };
}) {
  return (
    <>
      {fadeIn && <Fade direction="in" />}
      <ScrollySection id={id} className={styles.black}>
        {cards.map((text) => (
          <ScrollyStep key={text} className={styles.onTop}>
            <TextOverlay variant="darkveil">
              <p>{text}</p>
            </TextOverlay>
          </ScrollyStep>
        ))}
        {cta && (
          <ScrollyStep className={`${styles.onTop} ${styles.ctaStep}`}>
            <div className={styles.cta}>
              <p className={`t-display ${styles.ctaLead}`}>{cta.lead}</p>
              <p className="t-body-lg">{cta.text}</p>
            </div>
          </ScrollyStep>
        )}
      </ScrollySection>
      {fadeOut && <Fade direction="out" />}
    </>
  );
}

/** First screen: the title over the artwork, then (scrolling) fade out, zoom into the shadow, black. */
export function TitleScreen() {
  return (
    <>
      <StoryTone />
      <section className={styles.title} aria-label="Title" data-story-title>
        <div className={styles.stage}>
          <TitleArt />
          <h1 className={styles.titleText}>{SITE_TITLE}</h1>
          <div className={styles.byline}>
            <p className="t-body">{BYLINE}</p>
            <p className="t-caption">© 2026</p>
          </div>
        </div>
      </section>
    </>
  );
}

/** Between the title and Part 1 (Physical). */
export function Intro() {
  return (
    <BlackPages
      id="intro"
      fadeIn={false} // the zoom into the shadow already ends in black
      cards={[
        "Ladies, did you know the diagnosis and treatment you received might actually have been wrong, and that women haven’t been a priority in medical research for decades?",
        "When women and men receive the same care, can we expect the same results? Let’s begin with two patients arriving at an emergency room.",
      ]}
    />
  );
}

/** Between Part 1 (Physical) and Part 2 (Mental). */
export function PhysicalToMental() {
  return (
    <BlackPages
      id="between-physical-mental"
      cards={[
        "A blood test can miss what it was meant to detect when the same cutoff is applied to everyone. What happens when the tool is a questionnaire, and the symptoms are harder to see?",
      ]}
    />
  );
}

/** Between Part 2 (Mental) and Part 3 (Funding). */
export function MentalToFunding() {
  return (
    <BlackPages
      id="between-mental-funding"
      cards={[
        "These examples raise questions about how we recognize women’s health needs. But recognition also depends on what we choose to study and which research receives funding.",
      ]}
    />
  );
}

/** Closing text: white text on a black page. The black continues through the reference list. */
export function Conclusion() {
  return (
    <BlackPages
      id="conclusion"
      fadeOut={false}
      cards={[
        "Across blood tests, mental health screening, and research funding, assessing health broadly can cause important differences to be missed or hidden. However, highlighting those differences by interrogating the data can surface key findings that can save lives.",
      ]}
      cta={{
        lead: "Count women in.",
        text: "Next time you read a test result, a health survey or a research budget, ask who it was built for. Women’s health needs data that looks at women, not just at the average.",
      }}
    />
  );
}

/**
 * One entry per source used in the story (MLA style, like the source notes under the charts).
 * Lee and Sheikh are the two studies cited in Part 1, Mirin in Part 3, Bovin in Part 2.
 */
const REFERENCES: { id: string; text: ReactNode; doi: string }[] = [
  {
    id: "lee",
    text: (
      <>
        Lee, Kuan Ken, et al. “Sex-Specific Thresholds of High-Sensitivity Troponin in Patients With Suspected Acute
        Coronary Syndrome.” <em>Journal of the American College of Cardiology</em>, vol. 74, no. 16, 2019,
      </>
    ),
    doi: "10.1016/j.jacc.2019.07.082",
  },
  {
    id: "sheikh",
    text: (
      <>
        Sheikh, Hassan, et al. “Temporal Trends of Enrollment by Sex and Race in Major Cardiovascular Randomized
        Clinical Trials.” <em>CJC Open</em>, vol. 6, no. 2, 2024,
      </>
    ),
    doi: "10.1016/j.cjco.2023.10.015",
  },
  {
    id: "bovin",
    text: (
      <>
        Bovin, Michelle J., et al. “Diagnostic Accuracy and Acceptability of the Primary Care Posttraumatic Stress
        Disorder Screen for the Diagnostic and Statistical Manual of Mental Disorders (Fifth Edition) Among US
        Veterans.” <em>JAMA Network Open</em>, vol. 4, no. 2, 2021,
      </>
    ),
    doi: "10.1001/jamanetworkopen.2020.36733",
  },
  {
    id: "mirin",
    text: (
      <>
        Mirin, Arthur A. “Gender Disparity in the Funding of Diseases by the U.S. National Institutes of Health.”{" "}
        <em>Journal of Women’s Health</em>, vol. 30, no. 7, 2021, pp. 956–963,
      </>
    ),
    doi: "10.1089/jwh.2020.8682",
  },
];

/** The end of the page: the list of sources. */
export function References() {
  return (
    <section id="references" className={styles.references} aria-labelledby="references-title">
      <div className={styles.referencesInner}>
        <h2 id="references-title" className="t-h1">
          References
        </h2>
        <ul className={styles.list}>
          {REFERENCES.map((r) => (
            <li key={r.id} className="t-body">
              {r.text}{" "}
              <a href={`https://doi.org/${r.doi}`} target="_blank" rel="noopener noreferrer">
                https://doi.org/{r.doi}
              </a>
              .
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
