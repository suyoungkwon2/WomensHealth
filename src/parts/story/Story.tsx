import type { ReactNode } from "react";
import { ScrollySection, ScrollyStep, TextOverlay } from "@/components";
import { SITE_TITLE } from "@/lib/parts";
import styles from "./Story.module.css";

/**
 * The story around the three parts: title screen, intro, the connecting cards between parts,
 * the conclusion and the reference list. All copy lives in this file so it can be reworded in one place.
 * None of these sections is a header-nav target (no `part`), so the nav highlight only follows the three parts.
 */

const BYLINE = "by Mel Kwon, Doris Wang and Sujin Han";

/** Cards that scroll through the middle of the screen, one screen each (dark card, white text). */
function CardSection({ id, cards }: { id: string; cards: string[] }) {
  return (
    <ScrollySection id={id} className={styles.plain}>
      {cards.map((text) => (
        <ScrollyStep key={text}>
          <TextOverlay variant="dark">
            <p>{text}</p>
          </TextOverlay>
        </ScrollyStep>
      ))}
    </ScrollySection>
  );
}

/** First screen: just the title and the authors. Artwork is added later. */
export function TitleScreen() {
  return (
    <section className={styles.title} aria-label="Title">
      <h1 className={`t-display ${styles.titleText}`}>{SITE_TITLE}</h1>
      <p className={`t-body ${styles.byline}`}>{BYLINE}</p>
    </section>
  );
}

/** Between the title and Part 1 (Physical). */
export function Intro() {
  return (
    <CardSection
      id="intro"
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
    <CardSection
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
    <CardSection
      id="between-mental-funding"
      cards={[
        "These examples raise questions about how we recognize women’s health needs. But recognition also depends on what we choose to study and which research receives funding.",
      ]}
    />
  );
}

/** Closing text: dark card, like the intro and connecting cards. */
export function Conclusion() {
  return (
    <ScrollySection id="conclusion" className={styles.plain}>
      <ScrollyStep>
        <TextOverlay variant="dark">
          <p>
            Across blood tests, mental health screening, and research funding, assessing health broadly can cause
            important differences to be missed or hidden. However, highlighting those differences by interrogating the
            data can surface key findings that can save lives.
          </p>
        </TextOverlay>
      </ScrollyStep>
    </ScrollySection>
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
