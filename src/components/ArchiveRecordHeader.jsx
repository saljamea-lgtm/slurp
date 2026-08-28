export default function ArchiveRecordHeader({ label, meta }) {
  return (
    <div className="archive-record-header">
      <span className="archive-record-header__label">{label}</span>
      {meta && <span className="archive-record-header__meta">{meta}</span>}
    </div>
  );
}
