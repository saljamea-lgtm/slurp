export const CATEGORIES = [
  { id: "cappuccino", label: "Cappuccino" },
  { id: "single-origin", label: "Single-Origin Pour-Over" },
];

export const SCALE_LABELS = {
  1: "Immediate containment recommended",
  2: "Provisional classification: beverage",
  3: "Statistically Coffee",
  4: "Peer-Review Worthy",
  5: "Royal Decree",
};

// Never store averages — derive them every time from the tasting log.
export function tastingsForShopCategory(tastings, shopId, category) {
  return tastings.filter((t) => t.shopId === shopId && t.category === category);
}

export function computeStats(tastingList) {
  const count = tastingList.length;
  if (count === 0) {
    return { count: 0, average: null, latestTastedOn: null };
  }
  const sum = tastingList.reduce((acc, t) => acc + t.score, 0);
  const average = sum / count;
  const latestTastedOn = tastingList.reduce(
    (latest, t) => (!latest || t.tastedOn > latest ? t.tastedOn : latest),
    null
  );
  return { count, average, latestTastedOn };
}

export function formatAverage(average) {
  if (average == null) return null;
  return average.toFixed(1);
}

// 1 review = Unreplicated finding, 2-3 = Provisional evidence, 4+ = Committee-supported
export function evidenceLabel(count) {
  if (count <= 0) return null;
  if (count === 1) return "Unreplicated finding";
  if (count <= 3) return "Provisional evidence";
  return "Committee-supported";
}

export function pluralize(count, noun) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export function buildLeaderboard(shops, tastings, category) {
  const rows = shops
    .map((shop) => {
      const list = tastingsForShopCategory(tastings, shop.id, category);
      const stats = computeStats(list);
      return { shop, ...stats };
    })
    .filter((row) => row.count > 0);

  rows.sort((a, b) => {
    if (b.average !== a.average) return b.average - a.average;
    if (b.count !== a.count) return b.count - a.count;
    return (b.latestTastedOn || "").localeCompare(a.latestTastedOn || "");
  });

  return rows;
}

export function computeIndexStats(shops, tastings, fellows) {
  const totalTastings = tastings.length;
  const activeFellows = fellows.length;
  const shopsStudied = new Set(tastings.map((t) => t.shopId)).size;
  const latest = tastings.reduce((latest, t) => {
    if (!latest || t.createdAt > latest.createdAt) return t;
    return latest;
  }, null);
  return { totalTastings, activeFellows, shopsStudied, latest };
}

export function shopCategoryAverages(shops, tastings) {
  const map = new Map();
  for (const shop of shops) {
    const perCategory = {};
    for (const cat of CATEGORIES) {
      const list = tastingsForShopCategory(tastings, shop.id, cat.id);
      perCategory[cat.id] = computeStats(list);
    }
    map.set(shop.id, perCategory);
  }
  return map;
}
