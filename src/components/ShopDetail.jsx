import { useEffect, useRef } from "react";
import PrinceAlexRating from "./PrinceAlexRating";
import CommentThread from "./CommentThread";
import SpecimenPhotos from "./SpecimenPhotos";
import { CATEGORIES, computeStats, tastingsForShopCategory, evidenceLabel, pluralize } from "../lib/calculations";
import { googleMapsSearchUrl, STATUS_LABELS, KIND_LABELS } from "../lib/shopMeta";
import { formatDate } from "../lib/dates";
import { shopAccession } from "../lib/accession";
import { IconClose, IconExternal } from "./Icons";

export default function ShopDetail({ shop, allShops, tastings, onClose, onLogEvidence }) {
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!shop) return null;

  const titleId = `shop-detail-${shop.id}-title`;

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="dialog shop-detail"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="shop-detail__header">
          <div>
            {allShops && <span className="shop-card__accession mono">{shopAccession(allShops, shop.id)}</span>}
            <h3 id={titleId}>{shop.name}</h3>
            <p className="text-soft">{shop.address}</p>
          </div>
          <button
            type="button"
            ref={closeRef}
            className="btn btn-ghost btn-sm shop-detail__close"
            onClick={onClose}
            aria-label="Close shop detail"
          >
            <IconClose width={18} height={18} aria-hidden="true" />
          </button>
        </div>

        <div className="chip-row" style={{ margin: "var(--space-3) 0" }}>
          <span className={`badge badge-${shop.status}`}>{STATUS_LABELS[shop.status]}</span>
          <span className="badge badge-kind">{KIND_LABELS[shop.kind]}</span>
          {shop.champion === "cappuccino" && <span className="badge badge-champion">Current Cappuccino Champion</span>}
          {shop.communitySubmitted && <span className="badge badge-kind">Candidate Submitted</span>}
          {shop.communitySubmitted && (
            <span className={`badge ${shop.distanceVerified ? "badge-active" : "badge-unverified"}`}>
              {shop.distanceVerified ? "Distance Verified" : "Distance Unverified"}
            </span>
          )}
        </div>

        {shop.communitySubmitted && shop.submittedBy && (
          <p className="text-faint mono" style={{ fontSize: "0.78rem", marginBottom: "var(--space-2)" }}>
            Submitted by {shop.submittedBy}
          </p>
        )}

        {shop.status === "unverified" && (
          <p className="caveat-banner" role="note">
            This shop's operating status is unverified. Confirm it is currently operating before
            logging a tasting here.
          </p>
        )}
        {shop.status === "upcoming" && (
          <p className="caveat-banner" role="note">
            Announced as coming soon; opening date unknown. Tastings cannot be logged here until
            the shop is marked active.
          </p>
        )}
        {shop.note && shop.champion !== "cappuccino" && (
          <p className="text-soft" style={{ fontStyle: "italic" }}>
            {shop.note}
          </p>
        )}
        {shop.fieldNote && (
          <p className="text-soft" style={{ fontStyle: "italic" }}>
            {shop.fieldNote}
          </p>
        )}

        <div className="cluster" style={{ margin: "var(--space-3) 0" }}>
          <a
            className="btn btn-outline btn-sm"
            href={shop.mapsLink || googleMapsSearchUrl(shop.name, shop.address)}
            target="_blank"
            rel="noreferrer noopener"
          >
            Open in Maps <IconExternal width={14} height={14} aria-hidden="true" />
          </a>
          {shop.websiteLink && (
            <a className="btn btn-outline btn-sm" href={shop.websiteLink} target="_blank" rel="noreferrer noopener">
              Website <IconExternal width={14} height={14} aria-hidden="true" />
            </a>
          )}
        </div>

        <hr className="double-rule" />

        <div className="stack">
          {CATEGORIES.map((cat) => {
            const list = tastingsForShopCategory(tastings, shop.id, cat.id).sort((a, b) =>
              b.createdAt.localeCompare(a.createdAt)
            );
            const stats = computeStats(list);
            return (
              <div key={cat.id}>
                <div className="shop-detail__category-header">
                  <span className="card-eyebrow" style={{ marginBottom: 0 }}>{cat.label}</span>
                  {stats.count > 0 && (
                    <span className="text-faint mono" style={{ fontSize: "0.78rem" }}>
                      {evidenceLabel(stats.count)}
                    </span>
                  )}
                </div>
                {stats.count > 0 ? (
                  <PrinceAlexRating
                    value={Math.round(stats.average)}
                    average={stats.average}
                    readOnly
                    size="md"
                    label={cat.label}
                  />
                ) : (
                  <p className="text-faint" style={{ fontStyle: "italic" }}>Not yet subjected to science</p>
                )}
                {list.length > 0 && (
                  <ul className="stack-sm shop-detail__notes">
                    {list.slice(0, 3).map((t) => (
                      <li key={t.id} className="shop-detail__note">
                        <div className="cluster" style={{ justifyContent: "space-between" }}>
                          <span className="mono text-faint" style={{ fontSize: "0.78rem" }}>
                            {formatDate(t.tastedOn)} · {t.researcher}
                          </span>
                          <PrinceAlexRating value={t.score} readOnly size="sm" showNumeric={false} label={`${t.researcher}'s score`} />
                        </div>
                        <p>{t.notes}</p>
                        <SpecimenPhotos photos={t.photos} attribution={t.researcher} size="sm" />
                      </li>
                    ))}
                    {list.length > 3 && (
                      <li className="text-faint" style={{ fontSize: "0.82rem" }}>
                        + {pluralize(list.length - 3, "earlier finding")} on record.
                      </li>
                    )}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-primary"
            disabled={shop.status === "upcoming"}
            onClick={() => onLogEvidence(shop.id)}
          >
            Log evidence for this shop
          </button>
        </div>

        <hr className="double-rule" />

        <CommentThread shopId={shop.id} />
      </div>
    </div>
  );
}
