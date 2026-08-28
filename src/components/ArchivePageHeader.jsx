export default function ArchivePageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="archive-page-header">
      {eyebrow && <span className="archive-page-header__eyebrow">{eyebrow}</span>}
      <div className="cluster" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        <h1>{title}</h1>
        {actions}
      </div>
      {description && <p>{description}</p>}
    </div>
  );
}
