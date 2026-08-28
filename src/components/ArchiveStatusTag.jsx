const TONE_CLASS = {
  champion: "archive-status-tag--champion",
  active: "archive-status-tag--active",
  authorized: "archive-status-tag--authorized",
  unverified: "archive-status-tag--unverified",
  upcoming: "archive-status-tag--upcoming",
  muted: "archive-status-tag--muted",
};

export default function ArchiveStatusTag({ tone = "muted", children, icon }) {
  return (
    <span className={`archive-status-tag ${TONE_CLASS[tone] || TONE_CLASS.muted}`}>
      {icon}
      {children}
    </span>
  );
}
