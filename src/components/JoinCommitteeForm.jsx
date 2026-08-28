import { useState } from "react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { validateFellow, hasErrors } from "../lib/validation";
import { TITLE_POOL, randomTitle } from "../data/titles";
import { PROGRAM_OPTIONS, MILK_OPTIONS } from "../data/options";
import { IconReroll } from "./Icons";

const BLANK = {
  name: "",
  slackHandle: "",
  program: "where-needed",
  defaultMilk: "",
  interests: "",
  title: "",
};

export default function JoinCommitteeForm() {
  const { addFellow } = useData();
  const { showToast } = useToast();
  const [draft, setDraft] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  function reroll() {
    setDraft((d) => ({ ...d, title: randomTitle(d.title) }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    const finalDraft = { ...draft, title: draft.title || randomTitle() };
    const validationErrors = validateFellow(finalDraft);
    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }
    addFellow(finalDraft);
    showToast("You are now technically a scientist. Please behave irresponsibly within reason.");
    setDraft(BLANK);
    setErrors({});
    setSubmitted(false);
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <span className="card-eyebrow">Join the Committee</span>

      <div className="form-grid form-grid--2">
        <div className={`field ${submitted && errors.name ? "has-error" : ""}`}>
          <label htmlFor="jc-name">Name</label>
          <input
            id="jc-name"
            type="text"
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
            required
          />
          {submitted && errors.name && <span className="error">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="jc-slack">Slack handle</label>
          <input
            id="jc-slack"
            type="text"
            placeholder="@optional"
            value={draft.slackHandle}
            onChange={(e) => setDraft((d) => ({ ...d, slackHandle: e.target.value }))}
          />
          <span className="hint">Optional.</span>
        </div>
      </div>

      <div className={`field ${submitted && errors.program ? "has-error" : ""}`}>
        <span id="jc-program-label">Preferred research program</span>
        <div className="radio-row" role="radiogroup" aria-labelledby="jc-program-label">
          {PROGRAM_OPTIONS.map((opt) => (
            <label key={opt.value} className="radio-option">
              <input
                type="radio"
                name="program"
                value={opt.value}
                checked={draft.program === opt.value}
                onChange={() => setDraft((d) => ({ ...d, program: opt.value }))}
              />
              {opt.label}
            </label>
          ))}
        </div>
        {submitted && errors.program && <span className="error">{errors.program}</span>}
      </div>

      <div className="form-grid form-grid--2">
        <div className="field">
          <label htmlFor="jc-milk">Default milk</label>
          <select
            id="jc-milk"
            value={draft.defaultMilk}
            onChange={(e) => setDraft((d) => ({ ...d, defaultMilk: e.target.value }))}
          >
            <option value="">—</option>
            {MILK_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="hint">Optional.</span>
        </div>

        <div className="field">
          <label htmlFor="jc-title">Scientific title</label>
          <div className="cluster">
            <select
              id="jc-title"
              value={draft.title}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              style={{ flex: 1 }}
            >
              <option value="">Assign randomly on join</option>
              {TITLE_POOL.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={reroll}
              aria-label="Reroll scientific title"
            >
              <IconReroll width={16} height={16} aria-hidden="true" />
            </button>
          </div>
          <span className="hint">Optional — leave blank to be assigned one on joining.</span>
        </div>
      </div>

      <div className="field">
        <label htmlFor="jc-interests">Research interests or qualifications</label>
        <textarea
          id="jc-interests"
          value={draft.interests}
          onChange={(e) => setDraft((d) => ({ ...d, interests: e.target.value }))}
          rows={2}
        />
        <span className="hint">Optional.</span>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          Join the committee
        </button>
      </div>
    </form>
  );
}
