import React from "react";
import { NavLink } from "react-router-dom";
import { navItems, iconMap } from "./navConfig.jsx";
import "./Sidebar.css";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      {navItems.map((item) => (
        <NavLink
          key={item.id}
          to={item.path}
          className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
          aria-current={({ isActive }) => (isActive ? "page" : undefined)}
        >
          <span className="sidebar-icon">{iconMap[item.icon]}</span>
          <span className="sidebar-label">{item.label}</span>
        </NavLink>
      ))}
    </aside>
  );
}