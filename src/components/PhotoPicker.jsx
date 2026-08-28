import { useRef, useState } from "react";
import { processPhotoFile, MAX_PHOTOS_PER_SPECIMEN } from "../lib/photos";
import { makeId } from "../lib/ids";
import { IconClose } from "./Icons";

export default function PhotoPicker({ photos, onChange }) {
  const [isDragging, setIsDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const remainingSlots = MAX_PHOTOS_PER_SPECIMEN - photos.length;

  async function handleFiles(fileList) {
    setError(null);
    const files = Array.from(fileList).slice(0, Math.max(0, remainingSlots));
    if (files.length === 0) {
      setError(`You can attach up to ${MAX_PHOTOS_PER_SPECIMEN} photos per specimen record.`);
      return;
    }
    setBusy(true);
    const added = [];
    const failures = [];
    for (const file of files) {
      try {
        const { displayDataUrl, thumbDataUrl } = await processPhotoFile(file);
        added.push({ id: makeId("photo"), displayDataUrl, thumbDataUrl });
      } catch (err) {
        failures.push(`${file.name}: ${err.message}`);
      }
    }
    if (added.length > 0) onChange([...photos, ...added]);
    if (failures.length > 0) setError(failures.join(" "));
    setBusy(false);
  }

  function removePhoto(id) {
    onChange(photos.filter((p) => p.id !== id));
    setError(null);
  }

  function movePhoto(index, direction) {
    const next = [...photos];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div>
      {photos.length > 0 && (
        <ul className="photo-picker__grid">
          {photos.map((p, i) => (
            <li key={p.id} className="photo-picker__item">
              <img src={p.thumbDataUrl} alt="" className="photo-picker__thumb" />
              <div className="photo-picker__item-actions">
                {i > 0 && (
                  <button type="button" className="photo-picker__move" onClick={() => movePhoto(i, -1)} aria-label="Move photo earlier">
                    ‹
                  </button>
                )}
                {i < photos.length - 1 && (
                  <button type="button" className="photo-picker__move" onClick={() => movePhoto(i, 1)} aria-label="Move photo later">
                    ›
                  </button>
                )}
                <button type="button" className="photo-picker__remove" onClick={() => removePhoto(p.id)} aria-label="Remove photo">
                  <IconClose aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {remainingSlots > 0 && (
        <div
          className={`photo-picker__dropzone ${isDragging ? "is-dragging" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="visually-hidden"
            onChange={(e) => {
              if (e.target.files?.length) handleFiles(e.target.files);
              e.target.value = "";
            }}
            aria-label="Add drink photos"
          />
          <button type="button" className="btn btn-outline btn-sm" onClick={() => inputRef.current?.click()} disabled={busy}>
            {busy ? "Processing…" : "Add drink photos"}
          </button>
          <span className="photo-picker__hint">
            Optional. Field photography may strengthen the record. Drag files here, or JPEG/PNG/WebP up to 15 MB. {remainingSlots} of {MAX_PHOTOS_PER_SPECIMEN} slots left.
          </span>
        </div>
      )}

      {error && <p className="photo-picker__error">{error}</p>}
    </div>
  );
}
