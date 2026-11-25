import React from "react";
import { Outlet } from "react-router-dom";
import TopBar from "./TopBar";
import Sidebar from "./Sidebar";
import PromoCard from "./PromoCard";
import AmbientBackground from "./AmbientBackground";

export default function AppShell() {
  return (
    <div className="app-shell">
      <AmbientBackground />
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <TopBar />
      <div className="app-body">
        <Sidebar />
        <main id="main-content" className="app-content">
          <Outlet />
        </main>
        <PromoCard />
      </div>
    </div>
  );
}