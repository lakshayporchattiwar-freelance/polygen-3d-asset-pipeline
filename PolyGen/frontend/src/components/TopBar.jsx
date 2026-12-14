import React from "react";
import { NavLink } from "react-router-dom";
import { topNavItems, iconMap } from "./navConfig.jsx";
import "./TopBar.css";

export default function TopBar() {
  return (
    <header className="top-bar">
      <NavLink to="/studio" className="logo-pill" aria-label="PolyGen Studio home">
        <img
  src="/brand/polygen-lockup-primary.svg"
  alt="PolyGen"
  className="brand-lockup"
  width="180"
  height="40"
/>
      </NavLink>
      <nav className="nav-pill" aria-label="Main navigation">
        {topNavItems.map((item) => (
          <NavLink key={item.id} to={item.path} end={item.path === "/studio"}
            className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            <span className="nav-icon">{iconMap[item.icon]}</span><span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="top-bar-right">
        <button className="theme-btn" type="button" aria-disabled="true" title="Dark theme coming soon" disabled>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>
        </button>
        <NavLink to="/profile" className="avatar-pill" aria-label="Open profile">
          <span className="avatar-circle" aria-hidden="true">G</span><span className="avatar-chevron" aria-hidden="true">⌄</span>
        </NavLink>
      </div>
    </header>
  );
}
