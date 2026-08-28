import { useMemo, useState } from "react";
import { useData } from "../context/DataContext";
import CoffeeShopCard from "./CoffeeShopCard";
import ShopDetail from "./ShopDetail";
import SubmitCandidateForm from "./SubmitCandidateForm";
import EmptyState from "./EmptyState";
import ArchivePageHeader from "./ArchivePageHeader";
import { CATEGORIES, tastingsForShopCategory, computeStats } from "../lib/calculations";
import { KIND_OPTIONS } from "../lib/shopMeta";

const KIND_FILTERS = [{ id: "all", label: "All kinds" }, ...KIND_OPTIONS.map((o) => ({ id: o.value, label: o.label }))];

const STATUS_FILTERS = [
  { id: "all", label: "All statuses" },
  { id: "active", label: "Active" },
  { id: "unverified", label: "Unverified" },
  { id: "upcoming", label: "Upcoming" },
];

const DATA_FILTERS = [
  { id: "all", label: "Rated or not" },
  { id: "rated", label: "Has evidence" },
  { id: "unrated", label: "Not yet studied" },
];

const CATEGORY_LENS = [
  { id: "all", label: "Both categories" },
  ...CATEGORIES,
];

const SORT_OPTIONS = [
  { id: "name", label: "Name" },
  { id: "average", label: "Average score" },
  { id: "reviews", label: "Evidence count" },
  { id: "newest", label: "Newest evidence" },
];

function lensStats(shop, tastings, lens) {
  if (lens === "all") {
    const perCat = CATEGORIES.map((c) => computeStats(tastingsForShopCategory(tastings, shop.id, c.id)));
    const withData = perCat.filter((s) => s.count > 0);
    const count = perCat.reduce((sum, s) => sum + s.count, 0);
    const average =
      withData.length > 0 ? withData.reduce((sum, s) => sum + s.average, 0) / withData.length : null;
    const latestCreatedAt = null;
    return { average, count, latestCreatedAt };
  }
  const list = tastingsForShopCategory(tastings, shop.id, lens);
  const stats = computeStats(list);
  const latest = list.reduce((l, t) => (!l || t.createdAt > l ? t.createdAt : l), null);
  return { average: stats.average, count: stats.count, latestCreatedAt: latest };
}

export default function CoffeeShopGrid({ initialShopId, onLogEvidence, onShopIdChange }) {
  const { shops, tastings } = useData();
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [dataState, setDataState] = useState("all");
  const [categoryLens, setCategoryLens] = useState("all");
  const [sort, setSort] = useState("name");
  const [openShopId, setOpenShopId] = useState(initialShopId || null);
  const [showSubmitForm, setShowSubmitForm] = useState(false);

  const filtered = useMemo(() => {
    let list = shops.filter((shop) => {
      if (kind !== "all" && shop.kind !== kind) return false;
      if (status !== "all" && shop.status !== status) return false;
      if (search.trim()) {
        const needle = search.trim().toLowerCase();
        if (!shop.name.toLowerCase().includes(needle) && !shop.address.toLowerCase().includes(needle)) {
          return false;
        }
      }
      if (dataState !== "all") {
        const scopeCats = categoryLens === "all" ? CATEGORIES.map((c) => c.id) : [categoryLens];
        const hasAny = scopeCats.some((cat) => tastingsForShopCategory(tastings, shop.id, cat).length > 0);
        if (dataState === "rated" && !hasAny) return false;
        if (dataState === "unrated" && hasAny) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      const sa = lensStats(a, tastings, categoryLens);
      const sb = lensStats(b, tastings, categoryLens);
      if (sort === "average") {
        if (sa.average == null && sb.average == null) return a.name.localeCompare(b.name);
        if (sa.average == null) return 1;
        if (sb.average == null) return -1;
        return sb.average - sa.average;
      }
      if (sort === "reviews") {
        return sb.count - sa.count || a.name.localeCompare(b.name);
      }
      if (sort === "newest") {
        if (!sa.latestCreatedAt && !sb.latestCreatedAt) return a.name.localeCompare(b.name);
        if (!sa.latestCreatedAt) return 1;
        if (!sb.latestCreatedAt) return -1;
        return sb.latestCreatedAt.localeCompare(sa.latestCreatedAt);
      }
      return 0;
    });

    return list;
  }, [shops, tastings, search, kind, status, dataState, categoryLens, sort]);

  function openShop(id) {
    setOpenShopId(id);
    onShopIdChange?.(id);
  }

  function closeShop() {
    setOpenShopId(null);
    onShopIdChange?.(null);
  }

  const openShop_ = shops.find((s) => s.id === openShopId) || null;

  return (
    <div>
      <ArchivePageHeader
        eyebrow="Catalog"
        title="Coffee Candidates"
        description="Field sites and candidate locations gathered within roughly one mile of the office. Any establishment serving a viable coffee beverage may qualify — not only dedicated coffee shops. Distance, status, menus, and hours should be verified before fieldwork."
        actions={
          <div className="cluster" style={{ alignItems: "center", gap: "var(--space-3)" }}>
            <span className="text-faint mono" style={{ fontSize: "0.8rem" }}>
              {filtered.length} of {shops.length} candidates shown
            </span>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowSubmitForm(true)}>
              Submit a candidate
            </button>
          </div>
        }
      />

      <div className="archive-toolbar stack">
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="shop-search">Search candidates</label>
          <input
            id="shop-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or address…"
          />
        </div>

        <div className="shop-filters__row">
          <FilterGroup label="Kind" options={KIND_FILTERS} value={kind} onChange={setKind} />
          <FilterGroup label="Status" options={STATUS_FILTERS} value={status} onChange={setStatus} />
          <FilterGroup label="Evidence" options={DATA_FILTERS} value={dataState} onChange={setDataState} />
          <FilterGroup label="Category" options={CATEGORY_LENS} value={categoryLens} onChange={setCategoryLens} />
        </div>

        <div className="field" style={{ marginBottom: 0, maxWidth: "260px" }}>
          <label htmlFor="shop-sort">Sort by</label>
          <select id="shop-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No candidates match those filters.">
          Try widening the search, or clear a filter — the Institute's candidate list is small by design.
        </EmptyState>
      ) : (
        <div className="shop-grid">
          {filtered.map((shop) => (
            <CoffeeShopCard key={shop.id} shop={shop} allShops={shops} tastings={tastings} onOpen={openShop} />
          ))}
        </div>
      )}

      {openShop_ && (
        <ShopDetail
          shop={openShop_}
          allShops={shops}
          tastings={tastings}
          onClose={closeShop}
          onLogEvidence={(shopId) => {
            closeShop();
            onLogEvidence(shopId);
          }}
        />
      )}

      {showSubmitForm && (
        <SubmitCandidateForm
          onClose={() => setShowSubmitForm(false)}
          onOpenExisting={(shopId) => openShop(shopId)}
        />
      )}
    </div>
  );
}

function FilterGroup({ label, options, value, onChange }) {
  return (
    <div className="field" style={{ marginBottom: 0 }}>
      <label htmlFor={`filter-${label}`}>{label}</label>
      <select id={`filter-${label}`} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
