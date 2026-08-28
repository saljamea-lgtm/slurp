// Accession-style display labels, derived at render time from real data.
// Nothing here is stored — these are formatting helpers only. An empty
// category never receives an invented number.

function yearOf(isoString) {
  if (!isoString) return new Date().getFullYear();
  const y = new Date(isoString).getFullYear();
  return Number.isNaN(y) ? new Date().getFullYear() : y;
}

function pad4(n) {
  return String(n).padStart(4, "0");
}

const CATEGORY_PREFIX = {
  cappuccino: "CAP",
  "single-origin": "SOP",
};

/**
 * Build a map of tasting.id -> accession label ("CAP-2026-0001"), numbered by
 * chronological order (createdAt) within each category. Sequence numbers are
 * derived purely from the order of real records, never invented.
 */
export function buildAccessionIndex(tastings) {
  const byCategory = { cappuccino: [], "single-origin": [] };
  for (const t of tastings) {
    if (byCategory[t.category]) byCategory[t.category].push(t);
  }
  const map = new Map();
  for (const [category, list] of Object.entries(byCategory)) {
    const sorted = [...list].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    sorted.forEach((t, i) => {
      map.set(t.id, `${CATEGORY_PREFIX[category]}-${yearOf(t.createdAt)}-${pad4(i + 1)}`);
    });
  }
  return map;
}

export function accessionForTasting(accessionIndex, tastingId) {
  if (!tastingId) return null;
  return accessionIndex.get(tastingId) || null;
}

/** The earliest real tasting for a shop within a category, if any. */
export function earliestTasting(tastings, shopId, category) {
  const list = tastings
    .filter((t) => t.shopId === shopId && t.category === category)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return list[0] || null;
}

/** Stable display number for a candidate location record, derived from its position in the seed/collection. Internal shop.id slugs are untouched — this is a separate display-only identifier. */
export function shopAccession(shops, shopId) {
  const index = shops.findIndex((s) => s.id === shopId);
  if (index === -1) return "SITE-—";
  return `SITE-${pad4(index + 1)}`;
}

// ---- Fellow specimen IDs: permanent, assigned once at join time from a
// persistent monotonic counter (see DataContext), stored on the record
// itself. Because the counter never decreases, a removed fellow's number
// is never handed out again, and a title reroll never touches it. ----

const SPECIMEN_ID_RE = /SR–(\d+)$/;

export function formatSpecimenId(n) {
  return `MV-IACS–SR–${pad4(n)}`;
}

/** Highest specimen sequence number found among a set of fellows, or 0. */
export function maxSpecimenSeq(fellows) {
  return fellows.reduce((max, f) => {
    const match = SPECIMEN_ID_RE.exec(f.specimenId || "");
    const n = match ? parseInt(match[1], 10) : 0;
    return Math.max(max, n);
  }, 0);
}

/**
 * Display helper: use the fellow's permanently stored specimen ID. Falls
 * back to a join-order-derived id only for records that predate this system
 * (e.g. an older imported backup) so nothing ever renders blank.
 */
export function getFellowSpecimenId(fellows, fellow) {
  if (fellow.specimenId) return fellow.specimenId;
  const sorted = [...fellows].sort((a, b) => a.joinedAt.localeCompare(b.joinedAt));
  const index = sorted.findIndex((f) => f.id === fellow.id);
  return formatSpecimenId(index === -1 ? fellows.length : index + 1);
}
