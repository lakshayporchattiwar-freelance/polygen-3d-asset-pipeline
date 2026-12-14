import React, { useState } from "react";
import { Link } from "react-router-dom";

export default function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);

  const routes = [
    { path: "/studio", label: "Studio" },
    { path: "/assets", label: "My Assets" },
    { path: "/explore", label: "Explore" },
    { path: "/profile", label: "Profile" },
  ];

  return (
    <nav className={`mobile-nav ${isOpen ? "open" : ""}`}>
      <button className="mobile-nav-toggle" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu">
        ☰
      </button>
      <div className={`mobile-nav-menu ${isOpen ? "open" : ""}`}>
        {routes.map((route) => (
          <Link key={route.path} to={route.path} onClick={() => setIsOpen(false)} className="mobile-nav-link">
            {route.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
