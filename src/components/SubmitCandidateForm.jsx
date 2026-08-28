import { useEffect, useRef, useState } from "react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { findLikelyDuplicate } from "../lib/candidates";
import { KIND_OPTIONS, COFFEE_OPTION_CHOICES } from "../lib/shopMeta";
import { IconClose } from "./Icons";

const LAST_NAME_KEY = "mviacs.v1.lastSubmitterName";

function loadLastName() {
  try {
    return window.localStorage.getItem(LAST_NAME_KEY) || "";
  } catch {
    return "";
  }
}

const BLANK = {
  name: "",
  address: "",
  kind: "coffee-focused",
  coffeeKnown: true,
  coffeeOptions: [],
  mapsLink: "",
  websiteLink: "",
  fieldNote: "",
};

export default function SubmitCandidateForm({ onClose, onOpenExisting }) {
  const { shops, addShop } = useData();
  const { showToast } = useToast();
  const [draft, setDraft] = useState(BLANK);
  const [submittedBy, setSubmittedBy] = useState(loadLastName);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [duplicate, setDuplicate] = useState(null);
  const [confirmDifferent, setConfirmDifferent] = useState(false);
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

  function toggleCoffeeOption(value) {
    setDraft((d) => ({
      ...d,
      coffeeOptions: d.coffeeOptions.includes(value)
        ? d.coffeeOptions.filter((v) => v !== value)
        : [...d.coffeeOptions, value],
    }));
  }

  function validate() {
    const e = {};
    if (!draft.name.trim()) e.name = "A business name is required.";
    if (!draft.address.trim()) e.address = "A street address is required.";
    if (!draft.kind) e.kind = "Select a business type.";
    if (draft.coffeeKnown && draft.coffeeOptions.length === 0) {
      e.coffee = "Pick at least one known coffee option, or mark coffee availability unknown.";
    }
    return e;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    if (!confirmDifferent) {
      const match = findLikelyDuplicate(shops, draft.name, draft.address);
      if (match) {
        setDuplicate(match);
        return;
      }
    }

    try {
      window.localStorage.setItem(LAST_NAME_KEY, submittedBy.trim());
    } catch {
      // best-effort convenience only
    }

    addShop({ ...draft, submittedBy });
    showToast("Candidate added. Further research is now unavoidable.");
    onClose();
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="submit-candidate-title">
        <div className="shop-detail__header">
          <h3 id="submit-candidate-title">Submit a Candidate</h3>
          <button type="button" ref={closeRef} className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <IconClose width={18} height={18} aria-hidden="true" />
          </button>
        </div>
        <p className="text-soft" style={{ marginBottom: "var(--space-4)" }}>
          Any establishment serving a viable coffee beverage within roughly one mile of the office
          may qualify — restaurants, bakeries, markets, and cafés included. Crepevine is a
          restaurant. It is also, scientifically, a cappuccino source.
        </p>

        {duplicate ? (
          <div className="caveat-banner" role="alert">
            <div>
              <p style={{ fontWeight: 600, marginBottom: "var(--space-2)" }}>
                This site may already be under observation.
              </p>
              <p className="text-soft" style={{ marginBottom: "var(--space-3)" }}>
                An existing candidate looks similar: <strong>{duplicate.name}</strong> ({duplicate.address}).
              </p>
              <div className="cluster">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    onOpenExisting(duplicate.id);
                    onClose();
                  }}
                >
                  View existing candidate
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setConfirmDifferent(true);
                    setDuplicate(null);
                  }}
                >
                  This is a different location — submit anyway
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <fieldset className="intake-fieldset" style={{ paddingTop: 0, borderTop: "none" }}>
              <legend>Candidate Identification</legend>
              <div className={`field ${submitted && errors.name ? "has-error" : ""}`}>
                <label htmlFor="sc-name">Business name</label>
                <input id="sc-name" type="text" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} required />
                {submitted && errors.name && <span className="error">{errors.name}</span>}
              </div>
              <div className={`field ${submitted && errors.address ? "has-error" : ""}`}>
                <label htmlFor="sc-address">Street address</label>
                <input id="sc-address" type="text" value={draft.address} onChange={(e) => setDraft((d) => ({ ...d, address: e.target.value }))} required />
                {submitted && errors.address && <span className="error">{errors.address}</span>}
                <span className="hint">
                  Distance from the office can't be calculated automatically here — this app has no
                  mapping service configured, so every submission is honestly labeled "Distance
                  unverified."
                </span>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <span id="sc-kind-label">Business type</span>
                <div className="radio-row" role="radiogroup" aria-labelledby="sc-kind-label">
                  {KIND_OPTIONS.map((opt) => (
                    <label key={opt.value} className="radio-option">
                      <input
                        type="radio"
                        name="kind"
                        checked={draft.kind === opt.value}
                        onChange={() => setDraft((d) => ({ ...d, kind: opt.value }))}
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>
            </fieldset>

            <fieldset className="intake-fieldset">
              <legend>Coffee Availability</legend>
              <label className="radio-option" style={{ marginBottom: "var(--space-3)" }}>
                <input
                  type="checkbox"
                  checked={!draft.coffeeKnown}
                  onChange={(e) => setDraft((d) => ({ ...d, coffeeKnown: !e.target.checked, coffeeOptions: e.target.checked ? [] : d.coffeeOptions }))}
                />
                Unknown — requires fieldwork
              </label>
              {draft.coffeeKnown && (
                <div className={`field ${submitted && errors.coffee ? "has-error" : ""}`} style={{ marginBottom: 0 }}>
                  <span>Coffee options available</span>
                  <div className="radio-row">
                    {COFFEE_OPTION_CHOICES.map((opt) => (
                      <label key={opt.value} className="radio-option">
                        <input type="checkbox" checked={draft.coffeeOptions.includes(opt.value)} onChange={() => toggleCoffeeOption(opt.value)} />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                  {submitted && errors.coffee && <span className="error">{errors.coffee}</span>}
                </div>
              )}
            </fieldset>

            <fieldset className="intake-fieldset">
              <legend>Additional Details (optional)</legend>
              <div className="form-grid form-grid--2">
                <div className="field">
                  <label htmlFor="sc-maps">Google Maps link</label>
                  <input id="sc-maps" type="url" value={draft.mapsLink} onChange={(e) => setDraft((d) => ({ ...d, mapsLink: e.target.value }))} placeholder="https://…" />
                </div>
                <div className="field">
                  <label htmlFor="sc-website">Website or menu link</label>
                  <input id="sc-website" type="url" value={draft.websiteLink} onChange={(e) => setDraft((d) => ({ ...d, websiteLink: e.target.value }))} placeholder="https://…" />
                </div>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="sc-note">Brief field note</label>
                <textarea id="sc-note" rows={2} maxLength={300} value={draft.fieldNote} onChange={(e) => setDraft((d) => ({ ...d, fieldNote: e.target.value }))} />
              </div>
            </fieldset>

            <fieldset className="intake-fieldset">
              <legend>Submitted By</legend>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="sc-submitter">Your name</label>
                <input id="sc-submitter" type="text" value={submittedBy} onChange={(e) => setSubmittedBy(e.target.value)} />
                <span className="hint">
                  This app has no sign-in system, so this is a free-text field — we remember the
                  last name you used on this device as a convenience.
                </span>
              </div>
            </fieldset>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Submit a candidate</button>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
