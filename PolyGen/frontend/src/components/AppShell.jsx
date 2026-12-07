import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import TopBar from "./TopBar";
import Sidebar from "./Sidebar";
import PromoCard from "./PromoCard";
import AmbientBackground from "./AmbientBackground";
import FloatingActionButton from "./FloatingActionButton";
import MobileNav from "./MobileNav";
import { usePerfTier } from "../hooks/usePerfTier";

const routeTitles = { "/studio": "Studio", "/assets": "My Assets", "/explore": "Explore", "/profile": "Profile" };

export default function AppShell() {
  usePerfTier();
  const location = useLocation();
  React.useEffect(() => {
    const title = routeTitles[location.pathname] || "Studio";
    document.title = `${title} | PolyGen`;
    let description = document.querySelector('meta[name="description"]');
    if (!description) { description = document.createElement("meta"); description.name = "description"; document.head.appendChild(description); }
    description.content = `${title} workspace for creating and managing AI-generated 3D assets with PolyGen.`;
  }, [location.pathname]);

  return <div className="app-shell">
    <AmbientBackground />
    <a href="#main-content" className="skip-link">Skip to main content</a>
    <TopBar />
    <div className="app-body">
      <div className="side-rail"><Sidebar /><PromoCard /></div>
      <main id="main-content" className="app-content" tabIndex="-1"><Outlet /></main>
    </div>
    <MobileNav />
    <FloatingActionButton />
  </div>;
}
