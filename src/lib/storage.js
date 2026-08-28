// Small, defensive wrapper around localStorage.
// Every key is versioned (see keys.js) so a future schema change can migrate
// cleanly instead of silently reading malformed data.

export const STORAGE_KEYS = {
  shops: "mviacs.v1.shops",
  tastings: "mviacs.v1.tastings",
  fellows: "mviacs.v1.fellows",
  comments: "mviacs.v1.comments",
  fellowSpecimenSeq: "mviacs.v1.fellowSpecimenSeq",
};

export function readList(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw == null) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed;
  } catch (err) {
    console.error(`SLURP: failed to read "${key}" from storage`, err);
    return null;
  }
}

export function writeList(key, list) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch (err) {
    console.error(`SLURP: failed to write "${key}" to storage`, err);
    return false;
  }
}

export function readCounter(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw == null) return 0;
    const n = parseInt(raw, 10);
    return Number.isNaN(n) ? 0 : n;
  } catch (err) {
    console.error(`SLURP: failed to read counter "${key}" from storage`, err);
    return 0;
  }
}

export function writeCounter(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
    return true;
  } catch (err) {
    console.error(`SLURP: failed to write counter "${key}" to storage`, err);
    return false;
  }
}

export function isStorageAvailable() {
  try {
    const testKey = "mviacs.__storage_test__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}
