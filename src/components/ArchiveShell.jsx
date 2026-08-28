import ArchiveSidebar from "./ArchiveSidebar";

function ArchiveFooter() {
  return (
    <footer className="archive-footer">
      <span>SLURP Archives</span>
      <span className="archive-footer__dot" aria-hidden="true">•</span>
      <span>All findings provisional</span>
      <span className="archive-footer__dot" aria-hidden="true">•</span>
      <span>Replication is the lifeblood of science (and good coffee)</span>
    </footer>
  );
}

export default function ArchiveShell({ section, onNavigate, children }) {
  return (
    <div className="archive-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <ArchiveSidebar section={section} onNavigate={onNavigate} />
      <div className="archive-canvas-wrap">
        <main id="main-content" className="archive-main" tabIndex={-1}>
          {children}
        </main>
        <ArchiveFooter />
      </div>
    </div>
  );
}
