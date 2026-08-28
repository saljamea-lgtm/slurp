import PrinceAlexRating from "./PrinceAlexRating";
import ArchivePortrait from "./ArchivePortrait";
import ArchiveRecordHeader from "./ArchiveRecordHeader";
import ArchiveMetadataGrid from "./ArchiveMetadataGrid";
import ArchiveStatusTag from "./ArchiveStatusTag";
import { buildLeaderboard, evidenceLabel, pluralize, CATEGORIES } from "../lib/calculations";
import { buildAccessionIndex, accessionForTasting, earliestTasting } from "../lib/accession";
import { formatDate } from "../lib/dates";

export default function CurrentFindingCard({ categoryId, shops, tastings, onViewRankings, onLogEvidence }) {
  const category = CATEGORIES.find((c) => c.id === categoryId);
  const championShop = categoryId === "cappuccino" ? shops.find((s) => s.champion === "cappuccino") : null;
  const leaderboard = buildLeaderboard(shops, tastings, categoryId);
  const topThree = leaderboard.slice(0, 3);
  const accessionIndex = buildAccessionIndex(tastings);

  const specimenTypeLabel = category.label;

  // Real, derived accession + date — never fabricated.
  const anchorShopId = championShop ? championShop.id : topThree[0]?.shop.id;
  const anchorTasting = anchorShopId ? earliestTasting(tastings, anchorShopId, categoryId) : null;
  const accession = anchorTasting ? accessionForTasting(accessionIndex, anchorTasting.id) : null;
  const asOfDate = anchorTasting ? formatDate(anchorTasting.tastedOn) : null;

  let portraitMood = "sad";
  let statusTagNode = null;
  let heading = null;
  let subcopy = null;
  let evidenceTagText = "Awaiting first submission";
  let statusText = "—";

  if (championShop) {
    portraitMood = "happy";
    statusTagNode = <ArchiveStatusTag tone="champion">Current Cappuccino Champion</ArchiveStatusTag>;
    heading = championShop.name;
    subcopy = championShop.note || "Initial field finding by Sohail. Independent replication encouraged.";
    evidenceTagText = "Initial field finding";
    statusText = "Champion";
  } else if (topThree.length > 0) {
    portraitMood = "happy";
    statusTagNode = (
      <ArchiveStatusTag tone="muted">Current Finding · {category.label}</ArchiveStatusTag>
    );
    heading = topThree[0].shop.name;
    subcopy = `${pluralize(topThree[0].count, "finding")} logged so far. No founding designation has been made for this category — the leaderboard alone decides it.`;
    evidenceTagText = evidenceLabel(topThree[0].count);
    statusText = "Provisional Leader";
  } else {
    portraitMood = "sad";
    statusTagNode = <ArchiveStatusTag tone="authorized">Current Finding · {category.label}</ArchiveStatusTag>;
    heading = "Position currently vacant.";
    subcopy = "Additional research has been authorized.";
    evidenceTagText = "Research authorized";
    statusText = "—";
  }

  return (
    <div className="card">
      <ArchiveRecordHeader label="Specimen Record" meta={asOfDate ? `As of ${asOfDate}` : null} />

      <div className="specimen-body">
        <ArchivePortrait
          mood={portraitMood}
          size={96}
          alt={
            portraitMood === "happy"
              ? `Prince Alex, delighted — representing ${heading}`
              : "Prince Alex, unimpressed — no finding recorded yet"
          }
        />
        <div className="specimen-body__text">
          {statusTagNode}
          <h3 className="specimen-body__heading">{heading}</h3>
          <p className="specimen-body__copy">{subcopy}</p>
        </div>
      </div>

      <ArchiveMetadataGrid
        items={[
          { label: "Accession No.", value: accession || "Awaiting first submission", mono: true },
          { label: "Specimen Type", value: specimenTypeLabel },
          { label: "Evidence", value: evidenceTagText },
          { label: "Status", value: statusText },
        ]}
      />

      {topThree.length > 0 && (
        <div className="specimen-leaderboard-preview">
          <span className="archive-page-header__eyebrow" style={{ marginBottom: "8px" }}>
            Leaderboard preview
          </span>
          <ol className="stack-sm">
            {topThree.map((row, i) => (
              <li key={row.shop.id} className="specimen-leaderboard-preview__row">
                <span className="mono text-faint specimen-leaderboard-preview__rank">{i + 1}</span>
                <span className="specimen-leaderboard-preview__name">{row.shop.name}</span>
                <PrinceAlexRating
                  value={Math.round(row.average)}
                  average={row.average}
                  readOnly
                  size="sm"
                  showNumeric
                  label={row.shop.name}
                />
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="cluster" style={{ marginTop: "var(--space-5)" }}>
        <button type="button" className="btn btn-outline btn-sm" onClick={onViewRankings}>
          View full rankings
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onLogEvidence}>
          Log evidence
        </button>
      </div>
    </div>
  );
}
