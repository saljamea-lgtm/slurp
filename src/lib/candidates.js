// Helpers for the community candidate-submission flow. No geocoding or
// mapping API is available in this app, so distance is never computed —
// every new submission is honestly labeled "Distance unverified" rather
// than faking a number. Duplicate detection is a simple client-side
// normalized-string comparison; there is no backend to check against.

function normalize(str) {
  return (str || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip accents
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Find an existing shop that looks like the same real-world place. A match
 * requires the normalized name to be a close match; address overlap raises
 * confidence but a strong name match alone is enough to flag for review.
 */
export function findLikelyDuplicate(shops, name, address) {
  const nName = normalize(name);
  const nAddress = normalize(address);
  if (!nName) return null;

  return (
    shops.find((s) => {
      const sName = normalize(s.name);
      const sAddress = normalize(s.address);
      const nameMatch = sName === nName || (nName.length > 3 && (sName.includes(nName) || nName.includes(sName)));
      const addressMatch = nAddress.length > 3 && sAddress.length > 3 && (sAddress.includes(nAddress) || nAddress.includes(sAddress));
      return nameMatch || (addressMatch && sName.split(" ")[0] === nName.split(" ")[0]);
    }) || null
  );
}
