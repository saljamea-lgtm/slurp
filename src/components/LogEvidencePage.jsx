import { useState } from "react";
import TastingForm from "./TastingForm";
import ConfirmDialog from "./ConfirmDialog";
import PrinceAlexRating from "./PrinceAlexRating";
import EmptyState from "./EmptyState";
import SpecimenPhotos from "./SpecimenPhotos";
import ArchivePageHeader from "./ArchivePageHeader";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { formatDate } from "../lib/dates";
import { CATEGORIES } from "../lib/calculations";
import { buildAccessionIndex, accessionForTasting } from "../lib/accession";

export default function LogEvidencePage({ prefillShopId }) {
  const { shops, tastings, deleteTasting } = useData();
  const { showToast } = useToast();
  const [editingId, setEditingId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const sorted = [...tastings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const editingTasting = tastings.find((t) => t.id === editingId) || null;
  const accessionIndex = buildAccessionIndex(tastings);

  function shopName(id) {
    return shops.find((s) => s.id === id)?.name || "Unknown shop";
  }

  return (
    <div>
      <ArchivePageHeader
        eyebrow="Intake Record"
        title="Log Evidence"
        description="Submit a new tasting for the permanent scientific record, or amend an existing one below."
      />

      <TastingForm
        key={`${editingId || "new"}-${editingId ? "" : prefillShopId || "none"}`}
        prefillShopId={prefillShopId}
        editingTasting={editingTasting}
        onSaved={() => setEditingId(null)}
        onCancelEdit={() => setEditingId(null)}
      />

      <div className="archive-record-header" style={{ marginTop: "var(--space-7)" }}>
        <span className="archive-record-header__label">Findings on Record</span>
        <span className="archive-record-header__meta">{sorted.length} total</span>
      </div>

      {sorted.length === 0 ? (
        <EmptyState title="No findings yet.">
          The absence of evidence is mostly an excuse to get coffee.
        </EmptyState>
      ) : (
        <ul className="stack findings-list">
          {sorted.map((t) => (
            <li key={t.id} className="card findings-list__item">
              <div className="findings-list__header">
                <div>
                  <span className="shop-card__accession mono">
                    {accessionForTasting(accessionIndex, t.id)}
                  </span>
                  <span className="card-eyebrow" style={{ marginBottom: 2 }}>
                    {CATEGORIES.find((c) => c.id === t.category)?.label}
                  </span>
                  <h3 style={{ fontSize: "1.05rem" }}>{shopName(t.shopId)}</h3>
                  <p className="text-soft mono" style={{ fontSize: "0.82rem" }}>
                    {formatDate(t.tastedOn)} · {t.researcher}
                  </p>
                </div>
                <PrinceAlexRating value={t.score} readOnly size="sm" showNumeric label={t.researcher} />
              </div>
              <p className="findings-list__notes">{t.notes}</p>
              <SpecimenPhotos photos={t.photos} attribution={t.researcher} size="sm" />
              <div className="cluster">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingId(t.id)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setPendingDelete(t.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={pendingDelete != null}
        title="Withdraw this finding from the literature?"
        description="This permanently removes the tasting record from this browser."
        confirmLabel="Withdraw"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          deleteTasting(pendingDelete);
          if (editingId === pendingDelete) setEditingId(null);
          setPendingDelete(null);
          showToast("Finding withdrawn from the record.");
        }}
      />
    </div>
  );
}
