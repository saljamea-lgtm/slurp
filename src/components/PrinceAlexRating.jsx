import { useRef, useState, useId } from "react";
import { SCALE_LABELS } from "../lib/calculations";

const HAPPY_SRC = "/assets/prince-alex-happy.png";
const SAD_SRC = "/assets/prince-alex-sad.png";

/**
 * The Institute's official instrument for quantifying joy.
 *
 * - value: 1-5, or null/undefined for "not yet rated"
 * - onChange(score): if provided, the control is interactive
 * - readOnly: force read-only even if onChange is provided
 * - size: "sm" | "md" | "lg"
 * - label: short context label, e.g. "Cappuccino" — used to build accessible names
 * - showNumeric: show "4.0 / 5" style numeric text next to the heads
 * - average: optional decimal average to display instead of the integer value
 *            (used in summaries where value is rounded for the heads but the
 *            precise average should still be visible as text)
 */
export default function PrinceAlexRating({
  value,
  onChange,
  readOnly = false,
  size = "md",
  label = "Rating",
  showNumeric = true,
  average,
}) {
  const interactive = Boolean(onChange) && !readOnly;
  const groupId = useId();
  const [previewIndex, setPreviewIndex] = useState(null); // 0-4 while hovering/focusing
  const [activeIndex, setActiveIndex] = useState(
    value ? Math.min(Math.max(value, 1), 5) - 1 : 0
  );
  const buttonRefs = useRef([]);

  const isUnrated = value == null;
  const displayScore = previewIndex != null ? previewIndex + 1 : value || 0;

  const numericText =
    average != null
      ? `${average.toFixed(1)} / 5`
      : isUnrated
      ? "Not yet rated"
      : `${value}.0 / 5`;

  function commit(score) {
    if (!interactive) return;
    onChange(score);
    setActiveIndex(score - 1);
  }

  function handleKeyDown(e) {
    if (!interactive) return;
    let next = activeIndex;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = Math.min(activeIndex + 1, 4);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = Math.max(activeIndex - 1, 0);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = 4;
        break;
      case "Enter":
      case " ":
      case "Spacebar":
        e.preventDefault();
        commit(activeIndex + 1);
        return;
      default:
        return;
    }
    e.preventDefault();
    setActiveIndex(next);
    setPreviewIndex(next);
    buttonRefs.current[next]?.focus();
  }

  function handleGroupBlur(e) {
    if (!interactive) return;
    // Only clear preview if focus is leaving the whole group, not moving
    // between heads within it.
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setPreviewIndex(null);
    }
  }

  const sizeClass = `alex-rating--${size}`;

  return (
    <div className={`alex-rating ${sizeClass} ${interactive ? "alex-rating--interactive" : ""}`}>
      <div
        className="alex-rating__heads"
        role={interactive ? "radiogroup" : "img"}
        aria-label={interactive ? `${label} — Prince Alex score` : `${label}: ${numericText}${!isUnrated ? `, ${SCALE_LABELS[value]}` : ""}`}
        onMouseLeave={interactive ? () => setPreviewIndex(null) : undefined}
        onBlur={interactive ? handleGroupBlur : undefined}
        onKeyDown={interactive ? handleKeyDown : undefined}
      >
        {[0, 1, 2, 3, 4].map((i) => {
          const filled = i < displayScore;
          const isPreviewing = previewIndex != null;
          const commonImgProps = {
            src: filled ? HAPPY_SRC : SAD_SRC,
            alt: "",
            className: `alex-rating__face ${filled ? "is-happy" : "is-sad"}`,
            draggable: false,
          };

          if (!interactive) {
            return <img key={i} {...commonImgProps} aria-hidden="true" />;
          }

          const score = i + 1;
          const checked = !isPreviewing && value === score;
          return (
            <button
              key={i}
              type="button"
              ref={(el) => (buttonRefs.current[i] = el)}
              role="radio"
              aria-checked={checked}
              aria-label={`Rate ${score} out of 5 — ${SCALE_LABELS[score]}`}
              tabIndex={i === activeIndex ? 0 : -1}
              className="alex-rating__button"
              onClick={() => commit(score)}
              onFocus={() => {
                setActiveIndex(i);
                setPreviewIndex(i);
              }}
              onMouseEnter={() => setPreviewIndex(i)}
            >
              <img {...commonImgProps} />
            </button>
          );
        })}
      </div>
      {showNumeric && (
        <span className="alex-rating__numeric" id={`${groupId}-numeric`}>
          {numericText}
          {!isUnrated && previewIndex == null && (
            <span className="alex-rating__scale-label"> · {SCALE_LABELS[value]}</span>
          )}
          {interactive && previewIndex != null && previewIndex + 1 !== value && (
            <span className="alex-rating__scale-label alex-rating__scale-label--preview">
              {" "}
              · {SCALE_LABELS[previewIndex + 1]} (previewing)
            </span>
          )}
        </span>
      )}
    </div>
  );
}
