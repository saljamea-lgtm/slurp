import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import seedShops from "../data/coffee-shops.seed.json";
import { STORAGE_KEYS, readList, writeList, isStorageAvailable, readCounter, writeCounter } from "../lib/storage";
import { makeId } from "../lib/ids";
import { nowIso } from "../lib/dates";
import { formatSpecimenId, maxSpecimenSeq } from "../lib/accession";
import { useToast } from "./ToastContext";

const DataContext = createContext(null);

function loadInitialShops() {
  const stored = readList(STORAGE_KEYS.shops);
  if (stored) return stored;
  return seedShops;
}

function loadInitial(key) {
  const stored = readList(key);
  return stored || [];
}

export function DataProvider({ children }) {
  const { showToast } = useToast();
  const [storageOk] = useState(isStorageAvailable);
  const [shops, setShops] = useState(loadInitialShops);
  const [tastings, setTastings] = useState(() => loadInitial(STORAGE_KEYS.tastings));
  const [fellows, setFellows] = useState(() => loadInitial(STORAGE_KEYS.fellows));
  const [comments, setComments] = useState(() => loadInitial(STORAGE_KEYS.comments));

  // A true monotonic counter for fellow specimen IDs, independent of the
  // fellows array itself so a removed fellow's number is never reissued.
  // Seeded from whichever is higher: the persisted counter, or the highest
  // specimen number actually present in the loaded data (covers first run
  // after this feature shipped, and imported backups).
  const [fellowSeq, setFellowSeq] = useState(() =>
    Math.max(readCounter(STORAGE_KEYS.fellowSpecimenSeq), maxSpecimenSeq(fellows))
  );

  useEffect(() => {
    if (!writeList(STORAGE_KEYS.shops, shops)) {
      showToast("Storage is full. The most recent change may not be saved.");
    }
  }, [shops, showToast]);
  useEffect(() => {
    if (!writeList(STORAGE_KEYS.tastings, tastings)) {
      showToast("Storage is full — this finding (and any photos) may not be saved. Try removing older photos.");
    }
  }, [tastings, showToast]);
  useEffect(() => {
    writeList(STORAGE_KEYS.fellows, fellows);
  }, [fellows]);
  useEffect(() => {
    writeList(STORAGE_KEYS.comments, comments);
  }, [comments]);
  useEffect(() => {
    writeCounter(STORAGE_KEYS.fellowSpecimenSeq, fellowSeq);
  }, [fellowSeq]);

  // ---- Shops ----
  const setShopStatus = useCallback((shopId, status) => {
    setShops((prev) => prev.map((s) => (s.id === shopId ? { ...s, status } : s)));
  }, []);

  const addShop = useCallback((draft) => {
    const record = {
      id: makeId("site"),
      name: draft.name.trim(),
      address: draft.address.trim(),
      kind: draft.kind,
      status: "active",
      communitySubmitted: true,
      distanceVerified: false,
      submittedBy: draft.submittedBy?.trim() || "",
      coffeeKnown: draft.coffeeKnown,
      coffeeOptions: draft.coffeeOptions || [],
      mapsLink: draft.mapsLink?.trim() || "",
      websiteLink: draft.websiteLink?.trim() || "",
      fieldNote: draft.fieldNote?.trim() || "",
      submittedAt: nowIso(),
    };
    setShops((prev) => [...prev, record]);
    return record;
  }, []);

  // ---- Tastings ----
  const addTasting = useCallback((draft) => {
    const now = nowIso();
    const record = {
      id: makeId("tasting"),
      shopId: draft.shopId,
      researcher: draft.researcher.trim(),
      tastedOn: draft.tastedOn,
      category: draft.category,
      score: draft.score,
      notes: draft.notes.trim(),
      wouldOrderAgain: draft.wouldOrderAgain,
      preparation: draft.preparation || {},
      photos: draft.photos || [],
      createdAt: now,
      updatedAt: now,
    };
    setTastings((prev) => [...prev, record]);
    return record;
  }, []);

  const updateTasting = useCallback((id, patch) => {
    setTastings((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              ...patch,
              researcher: (patch.researcher ?? t.researcher).trim
                ? (patch.researcher ?? t.researcher).trim()
                : t.researcher,
              notes: (patch.notes ?? t.notes).trim
                ? (patch.notes ?? t.notes).trim()
                : t.notes,
              updatedAt: nowIso(),
            }
          : t
      )
    );
  }, []);

  const deleteTasting = useCallback((id) => {
    setTastings((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ---- Fellows ----
  const addFellow = useCallback((draft) => {
    setFellowSeq((prevSeq) => {
      const nextSeq = prevSeq + 1;
      const record = {
        id: makeId("fellow"),
        name: draft.name.trim(),
        slackHandle: draft.slackHandle?.trim() || "",
        program: draft.program,
        defaultMilk: draft.defaultMilk || "",
        title: draft.title,
        interests: draft.interests?.trim() || "",
        specimenId: formatSpecimenId(nextSeq),
        joinedAt: nowIso(),
      };
      setFellows((prevFellows) => [...prevFellows, record]);
      return nextSeq;
    });
  }, []);

  const deleteFellow = useCallback((id) => {
    setFellows((prev) => prev.filter((f) => f.id !== id));
  }, []);

  // ---- Comments ----
  const addComment = useCallback((shopId, author, body) => {
    const now = nowIso();
    const record = {
      id: makeId("comment"),
      shopId,
      author: author.trim(),
      body: body.trim(),
      createdAt: now,
      updatedAt: now,
    };
    setComments((prev) => [...prev, record]);
    return record;
  }, []);

  const updateComment = useCallback((id, body) => {
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, body: body.trim(), updatedAt: nowIso() } : c))
    );
  }, []);

  const deleteComment = useCallback((id) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
  }, []);

  // ---- Import / export ----
  const exportSnapshot = useCallback(() => {
    return {
      exportedAt: nowIso(),
      version: 1,
      shops,
      tastings,
      fellows,
      comments,
    };
  }, [shops, tastings, fellows, comments]);

  function mergeById(existing, incoming) {
    if (!Array.isArray(incoming)) return existing;
    const ids = new Set(existing.map((r) => r.id));
    const additions = incoming.filter((r) => r && r.id && !ids.has(r.id));
    return [...existing, ...additions];
  }

  const applyImport = useCallback((snapshot, mode) => {
    // mode: 'replace' | 'merge'
    if (mode === "replace") {
      const newFellows = Array.isArray(snapshot.fellows) ? snapshot.fellows : [];
      setShops(Array.isArray(snapshot.shops) ? snapshot.shops : seedShops);
      setTastings(Array.isArray(snapshot.tastings) ? snapshot.tastings : []);
      setFellows(newFellows);
      setComments(Array.isArray(snapshot.comments) ? snapshot.comments : []);
      setFellowSeq((prev) => Math.max(prev, maxSpecimenSeq(newFellows)));
      return;
    }
    // merge: keep existing records, add any incoming records with new IDs not already present
    setShops((prev) => mergeById(prev, snapshot.shops));
    setTastings((prev) => mergeById(prev, snapshot.tastings));
    setFellows((prev) => {
      const merged = mergeById(prev, snapshot.fellows);
      setFellowSeq((prevSeq) => Math.max(prevSeq, maxSpecimenSeq(merged)));
      return merged;
    });
    setComments((prev) => mergeById(prev, snapshot.comments));
  }, []);

  const value = useMemo(
    () => ({
      storageOk,
      shops,
      tastings,
      fellows,
      comments,
      setShopStatus,
      addShop,
      addTasting,
      updateTasting,
      deleteTasting,
      addFellow,
      deleteFellow,
      addComment,
      updateComment,
      deleteComment,
      exportSnapshot,
      applyImport,
    }),
    [
      storageOk,
      shops,
      tastings,
      fellows,
      comments,
      setShopStatus,
      addShop,
      addTasting,
      updateTasting,
      deleteTasting,
      addFellow,
      deleteFellow,
      addComment,
      updateComment,
      deleteComment,
      exportSnapshot,
      applyImport,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within a DataProvider");
  return ctx;
}
