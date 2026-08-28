import { useEffect, useRef, useState } from "react";
import InstituteSeal from "./InstituteSeal";
import { NAV_ITEMS } from "./navItems";
import { IconMenu, IconClose } from "./Icons";

function ArchiveNavList({ section, onNavigate, compact = false, itemRefs }) {
  return (
    <ul className="archive-nav-list">
      {NAV_ITEMS.map((item, i) => {
        const isActive = section === item.id;
        return (
          <li key={item.id}>
            <a
              href={`#/${item.id}`}
              ref={itemRefs ? (el) => (itemRefs.current[i] = el) : undefined}
              aria-current={isActive ? "page" : undefined}
              title={compact ? item.label : undefined}
              aria-label={compact ? item.label : undefined}
              className={`archive-nav-item ${isActive ? "is-active" : ""} ${compact ? "is-compact" : ""}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
            >
              <item.Icon className="archive-nav-item__icon" aria-hidden="true" />
              {!compact && <span className="archive-nav-item__label">{item.label}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export default function ArchiveSidebar({ section, onNavigate }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef(null);
  const menuButtonRef = useRef(null);
  const firstNavRef = useRef([]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = "hidden";

    function onKeyDown(e) {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        return;
      }
      if (e.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll(
        'a[href], button:not([disabled])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    firstNavRef.current[0]?.focus();

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [drawerOpen]);

  function handleNavigate(id) {
    setDrawerOpen(false);
    onNavigate(id);
  }

  return (
    <>
      {/* Desktop full rail (>=1100px) and tablet compact rail (768-1099px) */}
      <aside className="archive-rail" aria-label="Institute">
        <button type="button" className="archive-rail__crest archive-rail__crest--link" onClick={() => onNavigate("index")} aria-label="Go to Research Index">
          <img src="/assets/institute-crest.png" alt="" className="archive-rail__crest-img" width={72} height={82} />
          <span className="archive-rail__wordmark">SLURP</span>
        </button>
        <nav className="archive-rail__nav" aria-label="Primary">
          <ArchiveNavList section={section} onNavigate={onNavigate} />
        </nav>
        <div className="archive-rail__motto">
          <p>No cup left unanalyzed</p>
          <svg viewBox="0 0 24 24" className="archive-rail__motto-glyph" aria-hidden="true">
            <path d="M12 4c4 0 7.5 3.2 7.5 7.4S16 19 12 19s-7.5-3.4-7.5-7.6S8 4 12 4z" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <path d="M8.5 17c1-3.5 1-8.8 6-12.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        </div>
      </aside>
      <aside className="archive-rail archive-rail--compact" aria-label="Institute">
        <button type="button" className="archive-rail__crest archive-rail__crest--compact archive-rail__crest--link" onClick={() => onNavigate("index")} aria-label="Go to Research Index">
          <img src="/assets/institute-crest.png" alt="" className="archive-rail__crest-img" width={40} height={46} />
        </button>
        <nav className="archive-rail__nav" aria-label="Primary">
          <ArchiveNavList section={section} onNavigate={onNavigate} compact />
        </nav>
      </aside>

      {/* Mobile top bar (<768px) */}
      <header className="archive-topbar">
        <button
          type="button"
          className="archive-topbar__brand"
          onClick={() => onNavigate("index")}
          aria-label="Go to Research Index"
        >
          <InstituteSeal size={30} />
          <span className="archive-topbar__title">SLURP</span>
        </button>
        <button
          type="button"
          ref={menuButtonRef}
          className="archive-topbar__menu"
          aria-label="Open navigation menu"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
        >
          <IconMenu aria-hidden="true" />
        </button>
      </header>

      {drawerOpen && (
        <div
          className="archive-drawer-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div
            className="archive-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            ref={drawerRef}
          >
            <div className="archive-drawer__header">
              <span className="archive-drawer__title">SLURP</span>
              <button
                type="button"
                className="archive-drawer__close"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
              >
                <IconClose aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Primary">
              <ArchiveNavList section={section} onNavigate={handleNavigate} itemRefs={firstNavRef} />
            </nav>
            <div className="archive-rail__motto">
              <p>No cup left unanalyzed</p>
              <svg viewBox="0 0 24 24" className="archive-rail__motto-glyph" aria-hidden="true">
                <path d="M12 4c4 0 7.5 3.2 7.5 7.4S16 19 12 19s-7.5-3.4-7.5-7.6S8 4 12 4z" fill="none" stroke="currentColor" strokeWidth="1.3" />
                <path d="M8.5 17c1-3.5 1-8.8 6-12.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
