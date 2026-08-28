export const TITLE_POOL = [
  "Principal Cappuccino Investigator",
  "Senior Foam Analyst",
  "Single-Origin Methodologist",
  "Director of Gastrointestinal Consequences",
  "Adjunct Pastry Controls Researcher",
  "Visiting Scholar of Questionable Extraction",
  "Deputy Chair of Necessary Replication",
  "Fellow in Applied Milk Alternatives",
];

export function randomTitle(excludeTitle) {
  const pool = excludeTitle
    ? TITLE_POOL.filter((t) => t !== excludeTitle)
    : TITLE_POOL;
  const source = pool.length > 0 ? pool : TITLE_POOL;
  return source[Math.floor(Math.random() * source.length)];
}
