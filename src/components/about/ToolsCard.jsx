import { Fragment } from "react";
import Card from "./Card";
import CardLabel from "./CardLabel";

// The dot follows a non-breaking space, so it stays with the item before it and a line never
// starts with one.
function Items({ items }) {
  return items.map((item, i) => (
    <Fragment key={item}>
      {item}
      {i < items.length - 1 && (
        <>
          <span aria-hidden="true" className="text-[#4d4d4d]">{"\u00a0·"}</span>{" "}
        </>
      )}
    </Fragment>
  ));
}

// `headingBasis` and `listBasis` are Tailwind basis classes: when a row cannot fit both, the
// heading sits above its list.
export default function ToolsCard({ label, icon, groups, headingBasis, listBasis, className = "" }) {
  return (
    <Card className={`flex flex-col p-6 ${className}`}>
      <CardLabel icon={icon} className="mb-[18px]">{label}</CardLabel>
      <div className="flex flex-1 flex-col justify-between gap-3.5">
        {groups.map(({ name, icon: Icon, items }) => (
          <div key={name} className="flex flex-wrap items-start gap-x-3 gap-y-0.5 text-[13px] leading-[1.6]">
            <p className={`flex shrink-0 grow-0 items-center gap-2 font-semibold text-text-primary ${headingBasis}`}>
              <Icon size={14} className="shrink-0 text-accent" aria-hidden="true" />
              {name}
            </p>
            <p className={`min-w-0 shrink grow text-[#a3a3a3] ${listBasis}`}>
              <Items items={items} />
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
