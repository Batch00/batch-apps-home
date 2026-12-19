// Pure helpers for the About section: the month axis, its labels and the shipped count.

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const NUMBER_WORDS = [
  "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen",
  "Nineteen", "Twenty",
];

// Months are "YYYY-MM" strings, split by hand so no time zone can shift them.
function parseMonth(month) {
  const [year, number] = month.split("-").map(Number);
  return { year, index: number - 1 };
}

export function monthsBetween(from, to) {
  const a = parseMonth(from);
  const b = parseMonth(to);
  return (b.year - a.year) * 12 + (b.index - a.index);
}

// "February 2026"
export function longMonth(month) {
  const { year, index } = parseMonth(month);
  return `${MONTHS[index]} ${year}`;
}

// "Feb 2026"
export function shortMonth(month) {
  const { year, index } = parseMonth(month);
  return `${MONTHS[index].slice(0, 3)} ${year}`;
}

// Capitalized, for the start of a sentence. Past twenty it falls back to digits.
export function numberWord(n) {
  return NUMBER_WORDS[n] ?? String(n);
}

// Places each build on the axis: position 0 is the first month, 1 is the last. A build with
// `until` also gets the position its bar ends at.
export function buildAxis(builds) {
  const months = builds.map((build) => build.month).sort();
  const first = months[0];
  const spanMonths = monthsBetween(first, months[months.length - 1]);
  const position = (month) => (spanMonths === 0 ? 0 : Math.min(1, monthsBetween(first, month) / spanMonths));
  return {
    first,
    spanMonths,
    rows: builds.map((build) => ({
      ...build,
      position: position(build.month),
      untilPosition: build.until ? position(build.until) : null,
    })),
  };
}

export function fillIntro(template, builds) {
  return template
    .replace("{count}", numberWord(builds.length))
    .replace("{month}", longMonth(buildAxis(builds).first));
}

// Live and Private apps are both shipped; anything else is still on the way.
export function shippedCount(apps) {
  return apps.filter((app) => app.status === "Live" || app.status === "Private").length;
}
