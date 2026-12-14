
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AppShell from "./components/AppShell";
import StudioPage from "./pages/StudioPage";
import AssetsPage from "./pages/AssetsPage";
import ExplorePage from "./pages/ExplorePage";
import ProfilePage from "./pages/ProfilePage";
import RecoveryTest from "./pages/RecoveryTest";
import "./App.css";

export default function App() {
  return (
    <Routes>
      {/* Temporary isolated model recovery test */}
      <Route path="/recovery-test" element={<RecoveryTest />} />

      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/studio" replace />} />
        <Route path="/studio" element={<StudioPage />} />
        <Route path="/assets" element={<AssetsPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
    </Routes>
  );
}
