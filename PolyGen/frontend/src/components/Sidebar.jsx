import React from "react";
import { NavLink } from "react-router-dom";
import { navItems, iconMap } from "./navConfig.jsx";
import "./Sidebar.css";

export default function Sidebar() {
  return <nav className="sidebar" aria-label="Workspace navigation">
    {navItems.map((item) => <NavLink key={item.id} to={item.path} end={item.path === "/studio"}
      className={({ isActive }) => `sidebar-item${isActive ? " active" : ""}`}>
      <span className="sidebar-icon">{iconMap[item.icon]}</span><span className="sidebar-label">{item.shortLabel || item.label}</span>
    </NavLink>)}
  </nav>;
}
