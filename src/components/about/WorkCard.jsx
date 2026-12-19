export default function WorkCard({ card }) {
  const { icon: Icon, featured, badge, title, text, tags } = card;
  return (
    <article
      className={`flex w-[240px] min-w-0 shrink-0 snap-start flex-col rounded-[10px] border p-[18px] sm:w-auto ${
        featured ? "border-[#162740] bg-[#0d1b2e]" : "border-border bg-background"
      }`}
    >
      <div className="mb-3.5 flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg border border-accent/30 text-accent ${
            featured ? "bg-accent/15" : "bg-accent/[0.12]"
          }`}
        >
          <Icon size={17} />
        </span>
        <span className="pt-[3px] text-right text-[10.5px] font-semibold uppercase tracking-[0.08em] text-accent-hover">
          {badge}
        </span>
      </div>
      <h4 className="mb-1.5 text-[15px] font-bold leading-[1.35] text-text-primary">{title}</h4>
      <p className="mb-3.5 flex-1 text-[13.5px] leading-[1.6] text-text-muted">{text}</p>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className={`rounded border px-2 py-0.5 text-xs text-text-muted ${
              featured ? "border-[#162740] bg-background/60" : "border-border bg-[#1a1a1a]"
            }`}
          >
            {tag}
          </span>
        ))}
      </div>
    </article>
  );
}
