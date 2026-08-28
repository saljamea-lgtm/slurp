import { useState } from "react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import ConfirmDialog from "./ConfirmDialog";
import EmptyState from "./EmptyState";
import ArchiveRecordHeader from "./ArchiveRecordHeader";
import { formatDate } from "../lib/dates";
import { PROGRAM_OPTIONS } from "../data/options";
import { getFellowSpecimenId } from "../lib/accession";

const PROGRAM_LABELS = Object.fromEntries(PROGRAM_OPTIONS.map((o) => [o.value, o.label]));

function initialsFor(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function CommitteeRoster() {
  const { fellows, deleteFellow } = useData();
  const { showToast } = useToast();
  const [pendingDelete, setPendingDelete] = useState(null);

  const sorted = [...fellows].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));

  if (sorted.length === 0) {
    return (
      <EmptyState title="No Research Fellows yet.">
        The committee currently consists of whoever is reading this sentence.
      </EmptyState>
    );
  }

  return (
    <>
      <ul className="shop-grid">
        {sorted.map((f) => (
          <li key={f.id} className="card fellow-card">
            <ArchiveRecordHeader label="Specimen Record" meta={getFellowSpecimenId(fellows, f)} />
            <div className="fellow-card__header">
              <div className="fellow-card__monogram" aria-hidden="true">
                {initialsFor(f.name)}
              </div>
              <h3 style={{ fontSize: "1.05rem" }}>{f.name}</h3>
            </div>
            <p className="text-soft fellow-card__title">{f.title}</p>
            <div className="chip-row" style={{ margin: "var(--space-2) 0" }}>
              <span className="badge badge-kind">{PROGRAM_LABELS[f.program]}</span>
            </div>
            {f.slackHandle && <p className="text-soft mono" style={{ fontSize: "0.85rem" }}>{f.slackHandle}</p>}
            {f.defaultMilk && <p className="text-soft" style={{ fontSize: "0.85rem" }}>Default milk: {f.defaultMilk}</p>}
            {f.interests && <p style={{ fontSize: "0.9rem" }}>{f.interests}</p>}
            <p className="text-faint mono" style={{ fontSize: "0.78rem", marginTop: "var(--space-2)" }}>
              Joined {formatDate(f.joinedAt.slice(0, 10))}
            </p>
            <div className="cluster" style={{ marginTop: "var(--space-3)" }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPendingDelete(f.id)}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={pendingDelete != null}
        title="Remove this fellow from the roster?"
        description="This does not affect any findings they logged."
        confirmLabel="Remove"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          deleteFellow(pendingDelete);
          setPendingDelete(null);
          showToast("Fellow removed from the roster.");
        }}
      />
    </>
  );
}
