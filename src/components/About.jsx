import { Hammer, Wrench } from "lucide-react";
import { builderStack, labels, section, toolsAtWork } from "../data/career";
import { useFadeIn } from "../hooks/useFadeIn";
import AppsShippedCard from "./about/AppsShippedCard";
import BuildsCard from "./about/BuildsCard";
import CareerCard from "./about/CareerCard";
import HookCard from "./about/HookCard";
import PatternCard from "./about/PatternCard";
import ToolsCard from "./about/ToolsCard";

// From lg, three rows: the career on the left two thirds, after hours on the right. Below lg
// everything stacks in this order.
export default function About() {
  const headerRef = useFadeIn();

  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-border-subtle px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div ref={headerRef} className="fade-in-section">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent">{section.eyebrow}</p>
          <h2 id="about-title" className="mb-8 text-3xl font-extrabold text-text-primary md:text-4xl">
            {section.title}
          </h2>
        </div>

        {/* A hair wider than plain thirds on the left, which keeps each featured card's tags on one
            line at full width. */}
        <div className="grid grid-cols-1 gap-[10px] lg:grid-cols-[minmax(0,381fr)_minmax(0,381fr)_minmax(0,370fr)]">
          <HookCard />
          <AppsShippedCard />

          <CareerCard />
          <div className="flex min-w-0 flex-col gap-[10px]">
            <BuildsCard />
            <PatternCard />
          </div>

          <ToolsCard
            label={labels.toolsAtWork}
            icon={Wrench}
            groups={toolsAtWork}
            headingBasis="basis-[128px]"
            listBasis="basis-[260px]"
            className="lg:col-span-2"
          />
          <ToolsCard
            label={labels.builderStack}
            icon={Hammer}
            groups={builderStack}
            headingBasis="basis-[116px]"
            listBasis="basis-[180px]"
          />
        </div>
      </div>
    </section>
  );
}
