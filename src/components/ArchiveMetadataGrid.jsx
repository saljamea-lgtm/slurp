export default function ArchiveMetadataGrid({ items }) {
  return (
    <div className="archive-metadata-grid">
      {items.map((item, i) => (
        <div key={i} className="archive-metadata-grid__item">
          <span className="archive-metadata-grid__label">{item.label}</span>
          <span className={`archive-metadata-grid__value ${item.mono ? "mono" : ""}`}>
            {item.value ?? "—"}
          </span>
        </div>
      ))}
    </div>
  );
}
