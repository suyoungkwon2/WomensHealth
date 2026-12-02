import { Header } from "@/components";
import { PhysicalPart } from "@/parts/Physical";
import { MentalPart } from "@/parts/Mental";
import { FundingPart } from "@/parts/Funding";
import {
  Conclusion,
  Intro,
  MentalToFunding,
  PhysicalToMental,
  References,
  TitleScreen,
} from "@/parts/story/Story";

/**
 * One-page story. Each part lives in its own file under src/parts/ so that
 * three people can work in parallel without merge conflicts.
 * Section ids (physical / mental / funding) drive the header nav — don't rename.
 */
export default function Home() {
  return (
    <>
      <Header />
      <main id="top" style={{ paddingTop: "var(--header-h)" }}>
        <TitleScreen />
        <Intro />
        <PhysicalPart />
        <PhysicalToMental />
        <MentalPart />
        <MentalToFunding />
        <FundingPart />
        <Conclusion />
        <References />
      </main>
    </>
  );
}
