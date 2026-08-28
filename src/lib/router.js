import { useCallback, useEffect, useState } from "react";

const VALID_SECTIONS = ["index", "shops", "log", "rankings", "fellows", "methodology"];

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [section, param] = raw.split("/").filter(Boolean);
  const safeSection = VALID_SECTIONS.includes(section) ? section : "index";
  return { section: safeSection, param: param || null };
}

export function useHashRoute() {
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((section, param) => {
    const path = param ? `#/${section}/${param}` : `#/${section}`;
    if (window.location.hash === path) {
      // Force a state update even if the hash string is unchanged
      setRoute({ section, param: param || null });
    } else {
      window.location.hash = path;
    }
  }, []);

  return { ...route, navigate };
}
