import { BriefcaseBusiness, Wrench } from "lucide-react";
import { labels, roles } from "../../data/career";
import { statusConfig } from "../statusConfig";
import Card from "./Card";
import CardLabel from "./CardLabel";
import WorkCard from "./WorkCard";

function RoleChip({ role }) {
  const style = statusConfig[role.current ? "Private" : "Coming Soon"];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-[3px] text-xs font-medium ${style.bg} ${style.text} ${style.border}`}
    >
      {role.current && <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />}
      {role.chip}
    </span>
  );
}

// A muted line led by a small accent icon.
function IconLine({ icon: Icon, className, children }) {
  return (
    <p className={`flex items-start gap-2 text-[13px] leading-[1.55] text-text-muted ${className}`}>
      <Icon size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function Role({ role, last }) {
  return (
    <li className={`relative pl-[30px] ${last ? "" : "pb-9"}`}>
      {!last && <span aria-hidden="true" className="absolute bottom-0 left-1.5 top-6 w-px bg-[#2a2a2a]" />}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-1.5 h-[13px] w-[13px] rounded-full ${
          role.current
            ? "bg-accent shadow-[0_0_0_4px_rgba(59,130,246,0.18),0_0_14px_rgba(59,130,246,0.55)]"
            : "border-2 border-[#555555] bg-surface"
        }`}
      />
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <h3 className="text-[19px] font-bold leading-[1.3] text-text-primary">{role.title}</h3>
        <RoleChip role={role} />
      </div>
      <p className="mt-1 text-[13px] leading-normal text-text-muted">{role.meta}</p>
      <p className="mt-2.5 max-w-[680px] text-sm leading-[1.65] text-text-primary/80">{role.summary}</p>
      {role.extra && (
        <IconLine icon={role.extra.icon} className="mt-3">
          <span className="font-semibold text-text-primary">{role.extra.lead}</span> {role.extra.text}
        </IconLine>
      )}
      {/* Phones: a sideways row that snaps card to card, each 85% wide so the next one peeks in.
          From sm up: two columns. */}
      <div className="mt-4 flex snap-x snap-mandatory items-start gap-[10px] overflow-x-auto pb-2 [scrollbar-color:#2a2a2a_transparent] [scrollbar-width:thin] sm:grid sm:grid-cols-2 sm:items-stretch sm:overflow-visible sm:pb-0">
        {role.cards.map((card) => (
          <WorkCard key={card.title} card={card} />
        ))}
      </div>
      {role.plus && <IconLine icon={Wrench} className="mt-3.5">{role.plus}</IconLine>}
    </li>
  );
}

export default function CareerCard() {
  return (
    <Card className="p-6 lg:col-span-2">
      <CardLabel icon={BriefcaseBusiness}>{labels.career}</CardLabel>
      <ol>
        {roles.map((role, i) => (
          <Role key={role.title} role={role} last={i === roles.length - 1} />
        ))}
      </ol>
    </Card>
  );
}
