import { useCallback } from "react";
import ArchiveShell from "./components/ArchiveShell";
import ResearchIndex from "./components/ResearchIndex";
import CoffeeShopGrid from "./components/CoffeeShopGrid";
import LogEvidencePage from "./components/LogEvidencePage";
import Leaderboard from "./components/Leaderboard";
import FellowsPage from "./components/FellowsPage";
import MethodologyPanel from "./components/MethodologyPanel";
import { useHashRoute } from "./lib/router";

export default function App() {
  const { section, param, navigate } = useHashRoute();

  const goTo = useCallback(
    (nextSection, nextParam) => {
      navigate(nextSection, nextParam);
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    [navigate]
  );

  return (
    <ArchiveShell section={section} onNavigate={goTo}>
      {section === "index" && <ResearchIndex onNavigate={goTo} />}

      {section === "shops" && (
        <CoffeeShopGrid
          initialShopId={param}
          onShopIdChange={(id) => navigate("shops", id || undefined)}
          onLogEvidence={(shopId) => goTo("log", shopId)}
        />
      )}

      {section === "log" && <LogEvidencePage prefillShopId={param} />}

      {section === "rankings" && <Leaderboard onLogEvidence={() => goTo("log")} />}

      {section === "fellows" && <FellowsPage />}

      {section === "methodology" && <MethodologyPanel />}
    </ArchiveShell>
  );
}
