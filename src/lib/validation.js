import { isFutureDate } from "./dates";

export function validateTasting(draft) {
  const errors = {};

  if (!draft.researcher || !draft.researcher.trim()) {
    errors.researcher = "Tell us who conducted this study.";
  }
  if (!draft.shopId) {
    errors.shopId = "Select the coffee shop under study.";
  }
  if (!draft.tastedOn) {
    errors.tastedOn = "A tasting needs a date.";
  } else if (isFutureDate(draft.tastedOn)) {
    errors.tastedOn = "The Institute does not accept findings from the future.";
  }
  if (!draft.category) {
    errors.category = "Choose a study category.";
  }
  if (!draft.score || draft.score < 1 || draft.score > 5) {
    errors.score = "A Prince Alex score from 1 to 5 is required.";
  }
  const notes = (draft.notes || "").trim();
  if (notes.length < 10) {
    errors.notes = "Field notes need at least 10 characters — a real observation, not a shrug.";
  } else if (notes.length > 800) {
    errors.notes = "Field notes must stay under 800 characters. Save the epic for the methodology page.";
  }
  if (!draft.wouldOrderAgain) {
    errors.wouldOrderAgain = "Record whether further consumption is warranted.";
  }

  return errors;
}

export function validateComment(body) {
  const errors = {};
  const trimmed = (body || "").trim();
  if (!trimmed) {
    errors.body = "An empty observation is not an observation.";
  } else if (trimmed.length > 500) {
    errors.body = "Keep field observations under 500 characters.";
  }
  return errors;
}

export function validateFellow(draft) {
  const errors = {};
  if (!draft.name || !draft.name.trim()) {
    errors.name = "A name is required for the permanent roster.";
  }
  if (!draft.program) {
    errors.program = "Choose a research program.";
  }
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
