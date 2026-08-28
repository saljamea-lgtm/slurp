export default function ArchiveMetricPanel({ items }) {
  return (
    <div className="archive-metric-panel">
      {items.map((item, i) => (
        <div key={i} className="archive-metric-panel__item">
          {item.icon && <item.icon className="archive-metric-panel__icon" aria-hidden="true" />}
          <span className="archive-metric-panel__value">{item.value}</span>
          <span className="archive-metric-panel__label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
