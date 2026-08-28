import { useEffect } from "react";
import { IconClose } from "./Icons";

export default function PhotoLightbox({ photos, index, attribution, onClose, onNavigate }) {
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onNavigate((index - 1 + photos.length) % photos.length);
      else if (e.key === "ArrowRight") onNavigate((index + 1) % photos.length);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [index, photos.length, onClose, onNavigate]);

  if (index == null || !photos[index]) return null;
  const photo = photos[index];

  return (
    <div className="lightbox-backdrop" role="dialog" aria-modal="true" aria-label="Specimen photo" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="lightbox">
        <button type="button" className="lightbox__close" aria-label="Close photo" onClick={onClose}>
          <IconClose aria-hidden="true" />
        </button>
        {photos.length > 1 && (
          <button type="button" className="lightbox__nav lightbox__nav--prev" aria-label="Previous photo" onClick={() => onNavigate((index - 1 + photos.length) % photos.length)}>
            ‹
          </button>
        )}
        <img src={photo.displayDataUrl} alt="" className="lightbox__img" />
        {photos.length > 1 && (
          <button type="button" className="lightbox__nav lightbox__nav--next" aria-label="Next photo" onClick={() => onNavigate((index + 1) % photos.length)}>
            ›
          </button>
        )}
        <div className="lightbox__caption">
          {attribution && <span>Photo by {attribution}</span>}
          {photos.length > 1 && <span className="mono">{index + 1} / {photos.length}</span>}
        </div>
      </div>
    </div>
  );
}
