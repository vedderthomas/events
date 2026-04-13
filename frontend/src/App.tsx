import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { HomePage } from "@/pages/HomePage";
import { EventsPage } from "@/pages/EventsPage";
import { InitiativesPage } from "@/pages/InitiativesPage";
import { LearningsPage } from "@/pages/LearningsPage";
import { NewsWallPage } from "@/pages/NewsWallPage";

function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="learnings" element={<LearningsPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="initiatieven" element={<InitiativesPage />} />
        <Route path="nieuws" element={<NewsWallPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
