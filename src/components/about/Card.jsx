import { useFadeIn } from "../../hooks/useFadeIn";

const TONES = {
  surface: "bg-surface border-border-subtle",
  navy: "bg-[#0d1b2e] border-[#162740]",
  blue: "bg-[#2563eb] border-accent",
};

// Each card fades in by itself. The section is many screens tall on a phone, so one fade on the
// whole section would never reach its threshold.
export default function Card({ tone = "surface", className = "p-6", children }) {
  const ref = useFadeIn();
  return (
    <div ref={ref} className={`fade-in-section min-w-0 rounded-xl border ${TONES[tone]} ${className}`}>
      {children}
    </div>
  );
}
