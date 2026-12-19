import { ArrowLeftRight, Building2, ExternalLink, House } from "lucide-react";
import { platform } from "../../data/apps";
import { pattern } from "../../data/career";
import Card from "./Card";
import CardLabel from "./CardLabel";

const COLUMN_ICONS = [Building2, House];
const CELL = "px-2.5 py-[9px] text-left align-middle leading-[1.35]";

export default function PatternCard() {
  return (
    <Card>
      <CardLabel icon={ArrowLeftRight} className="mb-3">{pattern.label}</CardLabel>
      <table className="w-full border-separate border-spacing-0 text-[13px]">
        <thead>
          <tr>
            <td className={`${CELL} w-[22%] border-b border-border-subtle`} />
            {pattern.columns.map((column, i) => {
              const Icon = COLUMN_ICONS[i];
              return (
                <th
                  key={column}
                  scope="col"
                  className={`${CELL} w-[39%] border-b border-border-subtle text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Icon size={13} className="shrink-0 text-accent" aria-hidden="true" />
                    {column}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {pattern.rows.map((row, i) => {
            const cell = `${CELL} ${i < pattern.rows.length - 1 ? "border-b border-border-subtle" : ""} ${
              row.highlight ? "bg-accent/[0.08]" : ""
            }`;
            return (
              <tr key={row.label}>
                <th scope="row" className={`${cell} text-xs font-medium text-text-muted`}>{row.label}</th>
                <td className={`${cell} text-text-primary`}>{row.work}</td>
                <td className={`${cell} text-text-primary`}>{row.home}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-3.5 text-[13px] leading-[1.55] text-text-muted">{pattern.caption}</p>
      <a
        href={platform.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3.5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-colors hover:text-accent-hover"
      >
        {pattern.linkLabel}
        <ExternalLink size={14} aria-hidden="true" />
      </a>
    </Card>
  );
}
