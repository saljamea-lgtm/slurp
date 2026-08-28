import { useData } from "../context/DataContext";
import InstituteSeal from "./InstituteSeal";
import CurrentFindingCard from "./CurrentFindingCard";
import ArchivePlaque from "./ArchivePlaque";
import ArchiveRecordHeader from "./ArchiveRecordHeader";
import ArchiveMetricPanel from "./ArchiveMetricPanel";
import { computeIndexStats, pluralize } from "../lib/calculations";
import { relativeTime } from "../lib/dates";
import { IconDrink, IconPerson, IconStorefront, IconBean, IconFieldNote } from "./Icons";

export default function ResearchIndex({ onNavigate }) {
  const { shops, tastings, fellows } = useData();
  const stats = computeIndexStats(shops, tastings, fellows);
  const latestShop = stats.latest ? shops.find((s) => s.id === stats.latest.shopId) : null;

  return (
    <div>
      <div className="hero-top-row">
        <div className="hero-top-row__eyebrow">
          <InstituteSeal size={40} />
          <span className="mono text-faint" style={{ fontSize: "0.78rem", letterSpacing: "0.04em" }}>
            A Research Instrument of the Royal Society for Caffeine Research
          </span>
        </div>
        <ArchivePlaque top="SLURP-INDEX" bottom="Research Index" />
      </div>

      <h1 className="hero__title">Scientific League for Utopian Roast Procurement</h1>
      <p className="hero__tagline">
        Investigating the performance benefits of scheduled caffeine-mediated work disruption.
      </p>
      <div className="hero__actions">
        <button type="button" className="btn btn-primary" onClick={() => onNavigate("log")}>
          Log new evidence
        </button>
        <button type="button" className="btn btn-outline" onClick={() => onNavigate("fellows")}>
          Join the committee
        </button>
      </div>

      <div className="evidence-grid">
        <CurrentFindingCard
          categoryId="cappuccino"
          shops={shops}
          tastings={tastings}
          onViewRankings={() => onNavigate("rankings")}
          onLogEvidence={() => onNavigate("log")}
        />

        <div className="card">
          <ArchiveRecordHeader label="Institute Summary" />
          <ArchiveMetricPanel
            items={[
              { icon: IconDrink, value: stats.totalTastings, label: pluralize(stats.totalTastings, "tasting") },
              { icon: IconPerson, value: stats.activeFellows, label: "Active fellows" },
              { icon: IconStorefront, value: stats.shopsStudied, label: "Candidates studied" },
              { icon: IconBean, value: shops.length, label: "Candidates seeded" },
            ]}
          />
        </div>

        <CurrentFindingCard
          categoryId="single-origin"
          shops={shops}
          tastings={tastings}
          onViewRankings={() => onNavigate("rankings")}
          onLogEvidence={() => onNavigate("log")}
        />

        <div className="card">
          <ArchiveRecordHeader label="Latest Field Note" meta={stats.latest ? relativeTime(stats.latest.createdAt) : null} />
          <div className="field-note-panel">
            <IconFieldNote className="field-note-panel__icon" aria-hidden="true" />
            {stats.latest ? (
              <div>
                <p className="field-note-panel__body">
                  {stats.latest.researcher} logged a finding for {latestShop?.name || "a candidate"}.
                </p>
                {latestShop && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: "8px" }}
                    onClick={() => onNavigate("shops", latestShop.id)}
                  >
                    View candidate
                  </button>
                )}
              </div>
            ) : (
              <div>
                <p className="field-note-panel__title">No findings yet.</p>
                <p className="field-note-panel__body">
                  The absence of evidence is mostly an excuse to get coffee.
                </p>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: "8px" }}
                  onClick={() => onNavigate("log")}
                >
                  Log evidence
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
