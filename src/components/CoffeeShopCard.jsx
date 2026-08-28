import PrinceAlexRating from "./PrinceAlexRating";
import { CATEGORIES, computeStats, tastingsForShopCategory } from "../lib/calculations";
import { googleMapsSearchUrl, STATUS_LABELS, KIND_LABELS } from "../lib/shopMeta";
import { shopAccession } from "../lib/accession";
import { IconExternal } from "./Icons";

export default function CoffeeShopCard({ shop, allShops, tastings, onOpen }) {
  return (
    <article className="card shop-card">
      <div className="shop-card__header">
        <div>
          {allShops && <span className="shop-card__accession mono">{shopAccession(allShops, shop.id)}</span>}
          <h3 className="shop-card__name">
            <button type="button" className="shop-card__name-btn" onClick={() => onOpen(shop.id)}>
              {shop.name}
            </button>
          </h3>
          <p className="text-soft shop-card__address">{shop.address}</p>
        </div>
      </div>

      <div className="chip-row shop-card__badges">
        <span className={`badge badge-${shop.status}`}>{STATUS_LABELS[shop.status]}</span>
        <span className="badge badge-kind">{KIND_LABELS[shop.kind]}</span>
        {shop.champion === "cappuccino" && (
          <span className="badge badge-champion">Champion</span>
        )}
        {shop.communitySubmitted && <span className="badge badge-kind">Candidate Submitted</span>}
        {shop.communitySubmitted && (
          <span className={`badge ${shop.distanceVerified ? "badge-active" : "badge-unverified"}`}>
            {shop.distanceVerified ? "Distance Verified" : "Distance Unverified"}
          </span>
        )}
      </div>

      {shop.status === "unverified" && (
        <p className="text-soft shop-card__caveat">Operating status should be verified before fieldwork.</p>
      )}
      {shop.status === "upcoming" && (
        <p className="text-soft shop-card__caveat">Announced as coming soon. Excluded from active rankings.</p>
      )}

      <div className="stack-sm shop-card__ratings">
        {CATEGORIES.map((cat) => {
          const list = tastingsForShopCategory(tastings, shop.id, cat.id);
          const stats = computeStats(list);
          return (
            <div key={cat.id} className="shop-card__rating-row">
              <span className="shop-card__rating-label">{cat.label}</span>
              {stats.count > 0 ? (
                <PrinceAlexRating
                  value={Math.round(stats.average)}
                  average={stats.average}
                  readOnly
                  size="sm"
                  label={cat.label}
                />
              ) : (
                <span className="text-faint shop-card__unrated">Not yet subjected to science</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="cluster shop-card__footer">
        <a
          className="btn btn-ghost btn-sm"
          href={shop.mapsLink || googleMapsSearchUrl(shop.name, shop.address)}
          target="_blank"
          rel="noreferrer noopener"
        >
          Open in Maps <IconExternal width={14} height={14} aria-hidden="true" />
        </a>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => onOpen(shop.id)}>
          View candidate
        </button>
      </div>
    </article>
  );
}
