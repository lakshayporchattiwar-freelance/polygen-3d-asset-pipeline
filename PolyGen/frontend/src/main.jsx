
import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import "./index.css";
import "./App.css";

// Main application pages
const AppShell = lazy(() => import("./components/AppShell"));
const StudioPage = lazy(() => import("./pages/StudioPage"));
const AssetsPage = lazy(() => import("./pages/AssetsPage"));
const ExplorePage = lazy(() => import("./pages/ExplorePage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));

// Development-only recovery page.
// This import and route are excluded from production builds.
const RecoveryTest = import.meta.env.DEV
  ? lazy(() => import("./pages/RecoveryTest"))
  : null;

function RouteFallback() {
  return (
    <div
      className="route-fallback"
      role="status"
      aria-label="Loading PolyGen"
    >
      <span />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Development-only recovery route */}
          {import.meta.env.DEV && RecoveryTest && (
            <Route
              path="/recovery-test"
              element={<RecoveryTest />}
            />
          )}

          {/* Main PolyGen application */}
          <Route element={<AppShell />}>
            <Route
              path="/"
              element={<Navigate to="/studio" replace />}
            />

            <Route
              path="/studio"
              element={<StudioPage />}
            />

            <Route
              path="/assets"
              element={<AssetsPage />}
            />

            <Route
              path="/explore"
              element={<ExplorePage />}
            />

            <Route
              path="/profile"
              element={<ProfilePage />}
            />

            <Route
              path="*"
              element={<Navigate to="/studio" replace />}
            />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  </React.StrictMode>
);
