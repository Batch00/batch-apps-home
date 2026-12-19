// The YTD section's label pattern: an accent icon, then small uppercase muted text.
export default function CardLabel({ icon: Icon, className = "mb-5", children }) {
  return (
    <p className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-text-muted ${className}`}>
      <Icon size={15} className="shrink-0 text-accent" aria-hidden="true" />
      {children}
    </p>
  );
}
