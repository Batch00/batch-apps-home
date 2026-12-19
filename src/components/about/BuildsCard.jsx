import { Hammer } from "lucide-react";
import { builds, buildsIntro, buildsLabel } from "../../data/builds";
import { buildAxis, fillIntro, shortMonth } from "../../lib/builds";
import Card from "./Card";
import CardLabel from "./CardLabel";

// Room kept under the last build's top edge for its own name and blurb.
const LAST_ROW = "40px";
const at = (position) => `calc((100% - ${LAST_ROW}) * ${position})`;

// The bar runs from just below the build's dot to just above the dot of its end month.
function Bar({ from, to }) {
  return (
    <span
      aria-hidden="true"
      className="absolute left-[75px] w-[3px] rounded-sm bg-[#3a3a3a]"
      style={{
        top: `calc((100% - ${LAST_ROW}) * ${from} + 16px)`,
        height: `calc((100% - ${LAST_ROW}) * ${to - from} - 18px)`,
      }}
    />
  );
}

function Build({ build }) {
  return (
    <li className="absolute inset-x-0 flex items-start" style={{ top: at(build.position) }}>
      <span className="w-16 shrink-0 text-xs leading-[1.45] text-text-muted">{shortMonth(build.month)}</span>
      <span
        aria-hidden="true"
        className={`relative ml-2 mr-3.5 mt-1 h-[9px] w-[9px] shrink-0 rounded-full ${
          build.highlight
            ? "bg-accent shadow-[0_0_0_3px_rgba(59,130,246,0.22),0_0_10px_rgba(59,130,246,0.6)]"
            : "border-2 border-[#555555] bg-surface"
        }`}
      />
      <span className="min-w-0">
        <span className="block text-sm font-semibold leading-[1.35] text-text-primary">{build.name}</span>
        <span
          className={`mt-0.5 block text-[12.5px] leading-[1.45] ${
            build.highlight ? "text-accent-hover" : "text-text-muted"
          }`}
        >
          {build.blurb}
        </span>
        {build.note && <span className="mt-0.5 block text-xs leading-[1.45] text-text-muted">{build.note}</span>}
      </span>
    </li>
  );
}

// Positions come from the data, so they are the one thing here set with inline styles.
export default function BuildsCard() {
  const axis = buildAxis(builds);
  return (
    <Card className="flex flex-1 flex-col p-6">
      <CardLabel icon={Hammer} className="mb-2.5">{buildsLabel}</CardLabel>
      <p className="mb-5 text-[13px] leading-[1.55] text-text-muted">{fillIntro(buildsIntro, builds)}</p>
      <div className="relative flex-1" style={{ minHeight: Math.max(560, axis.spanMonths * 52) }}>
        <span aria-hidden="true" className="absolute bottom-8 left-[76px] top-2 w-px bg-[#2a2a2a]" />
        {axis.rows
          .filter((build) => build.untilPosition !== null)
          .map((build) => (
            <Bar key={build.name} from={build.position} to={build.untilPosition} />
          ))}
        <ol>
          {axis.rows.map((build) => (
            <Build key={build.name} build={build} />
          ))}
        </ol>
      </div>
    </Card>
  );
}
