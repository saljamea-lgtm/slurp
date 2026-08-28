import { useState } from "react";
import PhotoLightbox from "./PhotoLightbox";

export default function SpecimenPhotos({ photos, attribution, size = "md" }) {
  const [openIndex, setOpenIndex] = useState(null);

  if (!photos || photos.length === 0) return null;

  return (
    <>
      <ul className={`specimen-photos specimen-photos--${size}`}>
        {photos.map((p, i) => (
          <li key={p.id}>
            <button type="button" className="specimen-photos__thumb-btn" onClick={() => setOpenIndex(i)} aria-label={`View photo ${i + 1} of ${photos.length}`}>
              <img src={p.thumbDataUrl} alt="" className="specimen-photos__thumb" />
            </button>
          </li>
        ))}
      </ul>
      {openIndex != null && (
        <PhotoLightbox photos={photos} index={openIndex} attribution={attribution} onClose={() => setOpenIndex(null)} onNavigate={setOpenIndex} />
      )}
    </>
  );
}
