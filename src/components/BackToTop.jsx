import { useState, useEffect } from "react";
import { ChevronUp } from "lucide-react";
import { REQUEST_ACCESS_ENABLED } from "../config";

// Raised, it sits just above the floating Request Access button. Without that button it takes the
// corner itself on phones; from sm it keeps its height, which clears the footer's text.
export function BackToTopButton({ raised = REQUEST_ACCESS_ENABLED }) {
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed ${raised ? "bottom-[3.25rem]" : "bottom-4"} right-4 z-40 p-2 rounded-full bg-[#111111] border border-[#222222] text-[#3b82f6] hover:border-[#3b82f6]/40 hover:bg-[#1a1a1a] transition-all shadow-lg sm:bottom-[88px] sm:right-8 sm:p-3`}
      aria-label="Back to top"
    >
      <ChevronUp className="h-4 w-4 sm:h-5 sm:w-5" />
    </button>
  );
}

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.querySelector("main > section");
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0 }
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  if (!visible) return null;

  return <BackToTopButton />;
}
