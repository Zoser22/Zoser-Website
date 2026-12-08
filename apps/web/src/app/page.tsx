import { HeroScroll } from "@/components/home/02-hero/HeroScroll";
import { heroItems } from "@/components/home/02-hero/items";
import { Collection } from "@/components/home/03-collection/Collection";
import { SplitRange } from "@/components/home/04-ranges/SplitRange";
import { splitPanels } from "@/components/home/04-ranges/panels";
import { Company } from "@/components/home/05-company/Company";

export default function Home() {
  return (
    <>
      <HeroScroll items={heroItems} />
      <Collection />
      <SplitRange panels={splitPanels} />
      <Company />
    </>
  );
}
