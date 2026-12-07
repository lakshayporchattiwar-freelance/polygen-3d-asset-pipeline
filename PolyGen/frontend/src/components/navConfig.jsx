import React from "react";

const makeIcon = (children) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

export const navItems = [
  { id: "studio", label: "Studio", icon: "house", path: "/studio" },
  { id: "assets", label: "My Assets", shortLabel: "Assets", icon: "folder", path: "/assets" },
  { id: "explore", label: "Explore", icon: "compass", path: "/explore" },
  { id: "profile", label: "Profile", icon: "user", path: "/profile" },
];

export const topNavItems = navItems.filter(({ id }) => id !== "profile");

export const iconMap = {
  house: makeIcon(<><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>),
  folder: makeIcon(<path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H10l2 2h6.5A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>),
  compass: makeIcon(<><circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.4 5.2-5.2 2.4 2.4-5.2z"/></>),
  user: makeIcon(<><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></>),
};
