import { useData } from "../context/DataContext";
import PrinceAlexRating from "./PrinceAlexRating";
import EmptyState from "./EmptyState";
import ArchivePageHeader from "./ArchivePageHeader";
import { CATEGORIES, buildLeaderboard, evidenceLabel, pluralize } from "../lib/calculations";
import { formatDate } from "../lib/dates";
import { buildAccessionIndex, accessionForTasting, earliestTasting } from "../lib/accession";

export default function Leaderboard({ onLogEvidence }) {
  const { shops, tastings } = useData();

  return (
    <div>
      <ArchivePageHeader
        eyebrow="Published Findings"
        title="Rankings"
        description="Ranked by average Prince Alex score, then by sample size, then by the most recent tasting. Candidates without evidence are not ranked — that would not be science."
      />

      <div className="stack" style={{ gap: "var(--space-7)" }}>
        {CATEGORIES.map((cat) => (
          <CategoryLeaderboard
            key={cat.id}
            category={cat}
            shops={shops}
            tastings={tastings}
            onLogEvidence={onLogEvidence}
          />
        ))}
      </div>
    </div>
  );
}

function CategoryLeaderboard({ category, shops, tastings, onLogEvidence }) {
  const rows = buildLeaderboard(shops, tastings, category.id);
  const accessionIndex = buildAccessionIndex(tastings);

  return (
    <section aria-labelledby={`leaderboard-${category.id}`}>
      <h3 id={`leaderboard-${category.id}`} style={{ fontSize: "1.25rem", marginBottom: "var(--space-4)" }}>
        {category.label}
      </h3>

      {rows.length === 0 ? (
        <EmptyState title="No ranked findings yet.">
          Log a tasting in this category to give the committee something to argue about.
          <div style={{ marginTop: "var(--space-4)" }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={onLogEvidence}>
              Log evidence
            </button>
          </div>
        </EmptyState>
      ) : (
        <div className="card" style={{ overflowX: "auto" }}>
          <table className="data-table">
            <caption>{category.label} leaderboard, {pluralize(rows.length, "ranked candidate")}</caption>
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Accession No.</th>
                <th scope="col">Candidate</th>
                <th scope="col">Prince Alex score</th>
                <th scope="col" className="num">Evidence</th>
                <th scope="col">Latest tasting</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const anchor = earliestTasting(tastings, row.shop.id, category.id);
                return (
                  <tr key={row.shop.id}>
                    <td className="mono">{i + 1}</td>
                    <td className="mono text-faint">
                      {anchor ? accessionForTasting(accessionIndex, anchor.id) : "—"}
                    </td>
                    <td>
                      {row.shop.name}
                      {row.shop.champion === "cappuccino" && (
                        <span className="badge badge-champion" style={{ marginLeft: "8px" }}>
                          Champion
                        </span>
                      )}
                    </td>
                    <td>
                      <PrinceAlexRating
                        value={Math.round(row.average)}
                        average={row.average}
                        readOnly
                        size="sm"
                        label={row.shop.name}
                      />
                    </td>
                    <td className="num mono">
                      {row.count} · {evidenceLabel(row.count)}
                    </td>
                    <td className="mono text-soft">{formatDate(row.latestTastedOn)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
