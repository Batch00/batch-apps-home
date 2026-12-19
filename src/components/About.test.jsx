import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import About from "./About.jsx";
import { platform } from "../data/apps.js";

const html = renderToStaticMarkup(<About />);
const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("the About section", () => {
  it("lists its cards in the order phones stack them", () => {
    const order = [
      "The person behind it",
      "How the work changed",
      "Apps shipped",
      "Career",
      "Built after hours",
      "Same pattern, two scales",
      "Tools at work",
      "Builder stack",
    ].map((label) => text.indexOf(label));
    expect(order.every((index) => index >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("derives the shipped count and the builds intro", () => {
    expect(text).toMatch(/Apps shipped 6 \+ BatchBrain, the AI layer across them/);
    expect(text).toContain("Eight builds since February 2026, each one something I wanted to exist.");
  });

  it("runs the axis from the first month to the last", () => {
    expect(html).toMatch(/top:calc\(\(100% - 40px\) \* 0\)"><span[^>]*>Feb 2026</);
    expect(html).toMatch(/top:calc\(\(100% - 40px\) \* 1\)"><span[^>]*>Dec 2026</);
  });

  it("links to the public BatchBrain explainer in a new tab", () => {
    expect(html).toContain(`<a href="${platform.url}" target="_blank" rel="noopener noreferrer"`);
  });

  it("fades in the header and each of the seven cards on their own", () => {
    expect(html.match(/fade-in-section/g)).toHaveLength(8);
  });

  it("no longer says what is being planned", () => {
    expect(text).not.toMatch(/Currently planning|TBD/);
  });
});
