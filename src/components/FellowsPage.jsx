import JoinCommitteeForm from "./JoinCommitteeForm";
import CommitteeRoster from "./CommitteeRoster";
import ArchivePageHeader from "./ArchivePageHeader";

export default function FellowsPage() {
  return (
    <div>
      <ArchivePageHeader
        eyebrow="Institute Directory"
        title="Research Fellows"
        description="The committee roster. Every member gets a scientific title, whether or not it was earned."
      />
      <div style={{ marginBottom: "var(--space-7)" }}>
        <JoinCommitteeForm />
      </div>
      <div className="archive-record-header">
        <span className="archive-record-header__label">Committee Roster</span>
      </div>
      <CommitteeRoster />
    </div>
  );
}
