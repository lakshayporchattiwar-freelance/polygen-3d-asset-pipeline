import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";

// Eagerly load AppShell (app shell must load immediately)
import AppShell from "./components/AppShell";

// Lazy-load only page components
const StudioPage = lazy(() => import("./pages/StudioPage"));
const AssetsPage = lazy(() => import("./pages/AssetsPage"));
const ExplorePage = lazy(() => import("./pages/ExplorePage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));

function RouteFallback() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "200px", color: "#626277" }}>
      <div style={{ width: "24px", height: "24px", border: "2px solid #E8E7F0", borderTopColor: "#7654E8", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<Navigate to="/studio" replace />} />
            <Route path="/studio" element={<StudioPage />} />
            <Route path="/assets" element={<AssetsPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  </React.StrictMode>
);
