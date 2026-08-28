import { useState } from "react";
import PrinceAlexRating from "./PrinceAlexRating";
import PhotoPicker from "./PhotoPicker";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { validateTasting, hasErrors } from "../lib/validation";
import { todayIso } from "../lib/dates";
import { CATEGORIES } from "../lib/calculations";
import {
  MILK_OPTIONS,
  TEMPERATURE_OPTIONS,
  FOAM_OPTIONS,
  BREW_METHOD_OPTIONS,
  ROAST_OPTIONS,
  PROCESS_OPTIONS,
  SERVED_OPTIONS,
  WOULD_ORDER_AGAIN_OPTIONS,
} from "../data/options";

const BLANK_DRAFT = {
  researcher: "",
  shopId: "",
  tastedOn: todayIso(),
  category: "cappuccino",
  score: null,
  notes: "",
  wouldOrderAgain: "",
  preparation: {},
  photos: [],
};

export default function TastingForm({ prefillShopId, editingTasting, onSaved, onCancelEdit }) {
  const { shops, addTasting, updateTasting } = useData();
  const { showToast } = useToast();
  const [draft, setDraft] = useState(() =>
    editingTasting
      ? { ...editingTasting, preparation: { ...editingTasting.preparation }, photos: editingTasting.photos || [] }
      : { ...BLANK_DRAFT, shopId: prefillShopId || "" }
  );
  const [errors, setErrors] = useState({});
  const [confirmUnverified, setConfirmUnverified] = useState(() => Boolean(editingTasting));
  const [submitted, setSubmitted] = useState(false);

  const selectedShop = shops.find((s) => s.id === draft.shopId);
  const isUnverifiedSelected = selectedShop?.status === "unverified";
  const isUpcomingSelected = selectedShop?.status === "upcoming";

  function setPrep(key, value) {
    setDraft((d) => ({ ...d, preparation: { ...d.preparation, [key]: value === "" ? null : value } }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    const validationErrors = validateTasting(draft);
    if (isUpcomingSelected) {
      validationErrors.shopId = "This shop is upcoming and cannot accept tastings yet.";
    }
    if (isUnverifiedSelected && !confirmUnverified) {
      validationErrors.shopId = "Confirm this shop is currently operating before logging a finding.";
    }
    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    if (editingTasting) {
      updateTasting(editingTasting.id, draft);
      showToast("Finding entered into the permanent scientific record.");
    } else {
      addTasting(draft);
      showToast("Finding entered into the permanent scientific record.");
    }
    setDraft({ ...BLANK_DRAFT, shopId: "" });
    setConfirmUnverified(false);
    setSubmitted(false);
    onSaved?.();
  }

  const notesLength = draft.notes.length;

  return (
    <form className="card tasting-form" onSubmit={handleSubmit} noValidate>
      <span className="card-eyebrow">
        {editingTasting ? "Amend Finding" : "New Finding"}
      </span>

      <fieldset className="intake-fieldset">
        <legend>Researcher Identification</legend>
        <div className={`field ${submitted && errors.researcher ? "has-error" : ""}`} style={{ marginBottom: 0 }}>
          <label htmlFor="tf-researcher">Researcher</label>
          <input
            id="tf-researcher"
            type="text"
            value={draft.researcher}
            onChange={(e) => setDraft((d) => ({ ...d, researcher: e.target.value }))}
            required
          />
          {submitted && errors.researcher && <span className="error">{errors.researcher}</span>}
        </div>
      </fieldset>

      <fieldset className="intake-fieldset">
        <legend>Study Subject</legend>
        <div className="form-grid form-grid--2">
          <div className={`field ${submitted && errors.shopId ? "has-error" : ""}`}>
            <label htmlFor="tf-shop">Candidate location</label>
            <select
              id="tf-shop"
              value={draft.shopId}
              onChange={(e) => {
                setDraft((d) => ({ ...d, shopId: e.target.value }));
                setConfirmUnverified(false);
              }}
              required
            >
              <option value="">Select a candidate…</option>
              {shops.map((s) => (
                <option key={s.id} value={s.id} disabled={s.status === "upcoming"}>
                  {s.name}
                  {s.status === "upcoming" ? " (coming soon — not yet active)" : ""}
                  {s.status === "unverified" ? " (unverified)" : ""}
                </option>
              ))}
            </select>
            {submitted && errors.shopId && <span className="error">{errors.shopId}</span>}
          </div>

          <div className={`field ${submitted && errors.tastedOn ? "has-error" : ""}`}>
            <label htmlFor="tf-date">Tasting date</label>
            <input
              id="tf-date"
              type="date"
              value={draft.tastedOn}
              max={todayIso()}
              onChange={(e) => setDraft((d) => ({ ...d, tastedOn: e.target.value }))}
              required
            />
            {submitted && errors.tastedOn && <span className="error">{errors.tastedOn}</span>}
          </div>
        </div>

        {isUnverifiedSelected && (
          <div className="caveat-banner" style={{ marginBottom: "var(--space-4)" }}>
            <div>
              <p style={{ fontWeight: 600 }}>This candidate's operating status is unverified.</p>
              <label className="radio-option" style={{ marginTop: "6px" }}>
                <input
                  type="checkbox"
                  checked={confirmUnverified}
                  onChange={(e) => setConfirmUnverified(e.target.checked)}
                />
                I confirm this candidate is currently operating.
              </label>
            </div>
          </div>
        )}

        <div className="field" style={{ marginBottom: 0 }}>
          <span id="tf-category-label">Study category</span>
          <div className="radio-row" role="radiogroup" aria-labelledby="tf-category-label">
            {CATEGORIES.map((cat) => (
              <label key={cat.id} className="radio-option">
                <input
                  type="radio"
                  name="category"
                  value={cat.id}
                  checked={draft.category === cat.id}
                  onChange={() => setDraft((d) => ({ ...d, category: cat.id, preparation: {} }))}
                />
                {cat.label}
              </label>
            ))}
          </div>
        </div>
      </fieldset>

      <fieldset className="intake-fieldset">
        <legend>Prince Alex Classification</legend>
        <div className={`field ${submitted && errors.score ? "has-error" : ""}`} style={{ marginBottom: 0 }}>
          <span id="tf-score-label">Prince Alex score</span>
          <PrinceAlexRating
            value={draft.score}
            onChange={(score) => setDraft((d) => ({ ...d, score }))}
            size="lg"
            label="This finding"
          />
          {submitted && errors.score && <span className="error">{errors.score}</span>}
        </div>
      </fieldset>

      <fieldset className="intake-fieldset">
        <legend>Preparation Variables (optional)</legend>
        {draft.category === "cappuccino" ? (
          <div className="form-grid form-grid--2">
            <SelectField
              id="tf-milk"
              label="Milk"
              value={draft.preparation.milk || ""}
              onChange={(v) => setPrep("milk", v)}
              options={MILK_OPTIONS}
            />
            <SelectField
              id="tf-temp"
              label="Temperature"
              value={draft.preparation.temperature || ""}
              onChange={(v) => setPrep("temperature", v)}
              options={TEMPERATURE_OPTIONS}
            />
            <SelectField
              id="tf-foam"
              label="Foam"
              value={draft.preparation.foam || ""}
              onChange={(v) => setPrep("foam", v)}
              options={FOAM_OPTIONS}
            />
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="tf-size">Size (oz)</label>
              <input
                id="tf-size"
                type="number"
                min="0"
                max="40"
                value={draft.preparation.sizeOz ?? ""}
                onChange={(e) => setPrep("sizeOz", e.target.value === "" ? null : Number(e.target.value))}
              />
            </div>
          </div>
        ) : (
          <div className="form-grid form-grid--2">
            <SelectField
              id="tf-brew"
              label="Brew method"
              value={draft.preparation.brewMethod || ""}
              onChange={(v) => setPrep("brewMethod", v)}
              options={BREW_METHOD_OPTIONS}
            />
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="tf-origin">Bean origin</label>
              <input
                id="tf-origin"
                type="text"
                value={draft.preparation.beanOrigin || ""}
                onChange={(e) => setPrep("beanOrigin", e.target.value)}
              />
              <span className="hint">Use what the location called it.</span>
            </div>
            <SelectField
              id="tf-roast"
              label="Roast"
              value={draft.preparation.roast || ""}
              onChange={(v) => setPrep("roast", v)}
              options={ROAST_OPTIONS}
            />
            <SelectField
              id="tf-process"
              label="Process"
              value={draft.preparation.process || ""}
              onChange={(v) => setPrep("process", v)}
              options={PROCESS_OPTIONS}
            />
            <SelectField
              id="tf-served"
              label="Served"
              value={draft.preparation.served || ""}
              onChange={(v) => setPrep("served", v)}
              options={SERVED_OPTIONS}
            />
          </div>
        )}
      </fieldset>

      <fieldset className="intake-fieldset">
        <legend>Field Notes</legend>
        <div className={`field ${submitted && errors.notes ? "has-error" : ""}`}>
          <label htmlFor="tf-notes">Field notes</label>
          <textarea
            id="tf-notes"
            value={draft.notes}
            maxLength={800}
            onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
            required
          />
          <span className="char-count">{notesLength} / 800</span>
          {submitted && errors.notes && <span className="error">{errors.notes}</span>}
        </div>

        <div className={`field ${submitted && errors.wouldOrderAgain ? "has-error" : ""}`} style={{ marginBottom: 0 }}>
          <span id="tf-order-label">Would order again?</span>
          <div className="radio-row" role="radiogroup" aria-labelledby="tf-order-label">
            {WOULD_ORDER_AGAIN_OPTIONS.map((opt) => (
              <label key={opt.value} className="radio-option">
                <input
                  type="radio"
                  name="wouldOrderAgain"
                  value={opt.value}
                  checked={draft.wouldOrderAgain === opt.value}
                  onChange={() => setDraft((d) => ({ ...d, wouldOrderAgain: opt.value }))}
                />
                {opt.label}
              </label>
            ))}
          </div>
          {submitted && errors.wouldOrderAgain && <span className="error">{errors.wouldOrderAgain}</span>}
        </div>
      </fieldset>

      <fieldset className="intake-fieldset">
        <legend>Specimen Photos (optional)</legend>
        <PhotoPicker photos={draft.photos} onChange={(photos) => setDraft((d) => ({ ...d, photos }))} />
      </fieldset>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {editingTasting ? "Save changes" : "Enter into the record"}
        </button>
        {editingTasting && (
          <button type="button" className="btn btn-ghost" onClick={onCancelEdit}>
            Cancel edit
          </button>
        )}
      </div>
    </form>
  );
}

function SelectField({ id, label, value, onChange, options }) {
  return (
    <div className="field" style={{ marginBottom: 0 }}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">—</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
