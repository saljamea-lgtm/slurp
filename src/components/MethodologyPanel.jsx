import InstituteSeal from "./InstituteSeal";
import DataTools from "./DataTools";
import ArchivePageHeader from "./ArchivePageHeader";
import { SCALE_LABELS } from "../lib/calculations";

function ProtocolSection({ number, title, children }) {
  return (
    <section className="protocol-section">
      <div className="protocol-section__heading">
        <span className="protocol-section__number">{number}</span>
        <h2 className="protocol-section__title">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function MethodologyPanel() {
  return (
    <div>
      <ArchivePageHeader
        eyebrow="Institute Protocol"
        title="Methodology & Data"
        description="The Institute's protocol binder: how findings are scored, what evidence strength means, where the whole thing came from, and how to take your data with you."
      />

      <ProtocolSection number="01" title="Origin Story">
        <div className="card">
          <div className="cluster" style={{ marginBottom: "var(--space-4)" }}>
            <InstituteSeal size={64} />
          </div>
          <p style={{ marginBottom: "var(--space-3)" }}>
            Following considerable caffeine exposure and several preventable gastrointestinal
            events, Sohail's initial cappuccino study expanded to include single-origin pour-over
            analysis. Alexandre requested further testing. Sarah joined the committee. The
            Institute was formed shortly thereafter, converting three colleagues getting coffee
            into a multidisciplinary research program.
          </p>
          <p className="text-soft" style={{ fontStyle: "italic" }}>
            The original protocol referred to user research and user testing. The committee
            corrected this to user drinking.
          </p>
        </div>
      </ProtocolSection>

      <ProtocolSection number="02" title="The Prince Alex Scale">
        <div className="grid-2">
          <div className="card">
            <p className="text-soft" style={{ marginBottom: "var(--space-4)" }}>
              Every tasting is scored from 1 to 5 using the Institute's official instrument for
              quantifying joy. A score of <em>n</em> shows <em>n</em> happy Alex heads followed by{" "}
              <em>5 − n</em> subdued sad ones. An unrated item is not a zero — it simply hasn't
              been studied yet.
            </p>
            <table className="data-table">
              <caption>Scientific classifications</caption>
              <thead>
                <tr>
                  <th scope="col">Score</th>
                  <th scope="col">Classification</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(SCALE_LABELS).map(([score, label]) => (
                  <tr key={score}>
                    <td className="mono">{score}</td>
                    <td>{label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <span className="card-eyebrow">Evidence Strength</span>
            <p className="text-soft" style={{ marginBottom: "var(--space-4)" }}>
              Rankings describe how much evidence backs a score, not just the number itself.
            </p>
            <table className="data-table">
              <caption>Evidence labels</caption>
              <thead>
                <tr>
                  <th scope="col">Findings</th>
                  <th scope="col">Label</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="mono">1</td>
                  <td>Unreplicated finding</td>
                </tr>
                <tr>
                  <td className="mono">2–3</td>
                  <td>Provisional evidence</td>
                </tr>
                <tr>
                  <td className="mono">4+</td>
                  <td>Committee-supported</td>
                </tr>
              </tbody>
            </table>
            <p className="text-faint" style={{ marginTop: "var(--space-4)", fontSize: "0.85rem" }}>
              Dana Street Roasting Company's cappuccino championship is a founding designation
              from Sohail's initial audit, not a computed average — it carries no fabricated
              numeric score.
            </p>
          </div>
        </div>
      </ProtocolSection>

      <ProtocolSection number="03" title="Privacy & Local Data">
        <div className="card">
          <p className="text-soft">
            Your findings stay in this browser unless you export them. Nothing here is sent to a
            server, an account, or a committee member's inbox.
          </p>
        </div>
      </ProtocolSection>

      <ProtocolSection number="04" title="Import & Export Tools">
        <DataTools />
      </ProtocolSection>
    </div>
  );
}
