import { currentYear } from "../lib/ytd";

// The home nav, in page order. The YTD link is the current year in Chicago time, so it rolls
// over on January 1, and it only shows once the YTD section exists (it is hidden on an error).
export function navLinks(ytdPresent, year = currentYear()) {
  return [
    { label: "Apps", href: "#apps", id: "apps" },
    ...(ytdPresent ? [{ label: String(year), href: "#ytd", id: "ytd" }] : []),
    { label: "About", href: "#about", id: "about" },
    { label: "Contact", href: "#contact", id: "contact" },
  ];
}

export const SECTION_IDS = ["apps", "ytd", "about", "contact"];
