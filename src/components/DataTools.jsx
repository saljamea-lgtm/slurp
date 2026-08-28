import { useRef, useState } from "react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import ConfirmDialog from "./ConfirmDialog";

function download(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function csvEscape(value) {
  const str = value == null ? "" : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function tastingsToCsv(tastings, shops) {
  const shopName = (id) => shops.find((s) => s.id === id)?.name || "";
  const headers = [
    "id",
    "shop",
    "researcher",
    "tastedOn",
    "category",
    "score",
    "wouldOrderAgain",
    "notes",
    "preparation",
    "createdAt",
    "updatedAt",
  ];
  const rows = tastings.map((t) => [
    t.id,
    shopName(t.shopId),
    t.researcher,
    t.tastedOn,
    t.category,
    t.score,
    t.wouldOrderAgain,
    t.notes,
    JSON.stringify(t.preparation || {}),
    t.createdAt,
    t.updatedAt,
  ]);
  return [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
}

export default function DataTools() {
  const { shops, tastings, exportSnapshot, applyImport } = useData();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [importError, setImportError] = useState(null);
  const [mode, setMode] = useState("merge");
  const [confirmOpen, setConfirmOpen] = useState(false);

  function handleExportJson() {
    const snapshot = exportSnapshot();
    download(
      `mviacs-backup-${snapshot.exportedAt.slice(0, 10)}.json`,
      JSON.stringify(snapshot, null, 2),
      "application/json"
    );
    showToast("Full dataset exported as JSON.");
  }

  function handleExportCsv() {
    const csv = tastingsToCsv(tastings, shops);
    download(`mviacs-findings-${new Date().toISOString().slice(0, 10)}.csv`, csv, "text/csv");
    showToast("Findings exported as CSV.");
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setPreview(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const looksValid =
          parsed &&
          typeof parsed === "object" &&
          ["shops", "tastings", "fellows", "comments"].some((k) => Array.isArray(parsed[k]));
        if (!looksValid) {
          setImportError("That file doesn't look like a SLURP export. No recognizable data found.");
          return;
        }
        setPreview(parsed);
      } catch {
        setImportError("That file could not be read as JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function applyNow() {
    applyImport(preview, mode);
    setPreview(null);
    setConfirmOpen(false);
    showToast(mode === "replace" ? "Dataset replaced from backup." : "Backup merged into current dataset.");
  }

  return (
    <div className="stack">
      <div className="card">
        <span className="card-eyebrow">Export</span>
        <p className="text-soft" style={{ marginBottom: "var(--space-4)" }}>
          Your findings stay in this browser unless you export them.
        </p>
        <div className="cluster">
          <button type="button" className="btn btn-outline" onClick={handleExportJson}>
            Export all data (JSON)
          </button>
          <button type="button" className="btn btn-outline" onClick={handleExportCsv}>
            Export findings (CSV)
          </button>
        </div>
      </div>

      <div className="card">
        <span className="card-eyebrow">Import a backup</span>
        <p className="text-soft" style={{ marginBottom: "var(--space-4)" }}>
          Choose a previously exported JSON file. You'll see exactly what's inside before anything
          changes.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={handleFileChange}
          aria-label="Choose a backup JSON file to import"
        />
        {importError && <p className="error" style={{ marginTop: "var(--space-2)" }}>{importError}</p>}

        {preview && (
          <div className="import-preview">
            <span className="card-eyebrow">Preview</span>
            <ul className="import-preview__counts">
              <li>{(preview.shops || []).length} shops</li>
              <li>{(preview.tastings || []).length} findings</li>
              <li>{(preview.fellows || []).length} fellows</li>
              <li>{(preview.comments || []).length} observations</li>
            </ul>

            <fieldset>
              <legend>How should this be applied?</legend>
              <div className="radio-row">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="import-mode"
                    checked={mode === "merge"}
                    onChange={() => setMode("merge")}
                  />
                  Merge — add records not already present
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="import-mode"
                    checked={mode === "replace"}
                    onChange={() => setMode("replace")}
                  />
                  Replace — discard current data first
                </label>
              </div>
            </fieldset>

            <div className="cluster">
              <button type="button" className="btn btn-primary" onClick={() => setConfirmOpen(true)}>
                Apply import
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setPreview(null)}>
                Discard preview
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={mode === "replace" ? "Replace all current data?" : "Merge backup into current data?"}
        description={
          mode === "replace"
            ? "This discards every candidate, finding, fellow, and observation currently in this browser and replaces them with the backup."
            : "Records already present are kept as-is; anything new in the backup is added alongside them."
        }
        confirmLabel={mode === "replace" ? "Replace data" : "Merge data"}
        destructive={mode === "replace"}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={applyNow}
      />
    </div>
  );
}
