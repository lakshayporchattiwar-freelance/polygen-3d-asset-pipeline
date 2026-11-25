import React from "react";
import "./Hero.css";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-badge">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
        <span>AI-Powered 3D Generation</span>
        <span className="green-dot"></span>
      </div>
      <h1 className="hero-title">
        Turn Your Imagination<br />
        Into <span className="gradient-text">3D</span>
      </h1>
      <p className="hero-subtitle">
        Transform simple text prompts into stunning 3D assets with the power of AI.
      </p>
      {/* Decorative hero art */}
      <div className="hero-art" aria-hidden="true">
        <svg viewBox="0 0 600 300" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          {/* Island ellipse */}
          <ellipse cx="300" cy="200" rx="200" ry="60" fill="rgba(167,139,250,0.15)" />
          {/* Mountain silhouettes */}
          <polygon points="180,200 220,120 260,200" fill="rgba(118,84,232,0.12)" />
          <polygon points="240,200 290,100 340,200" fill="rgba(118,84,232,0.15)" />
          <polygon points="320,200 360,130 400,200" fill="rgba(118,84,232,0.1)" />
          {/* Pine trees */}
          <polygon points="200,200 210,160 220,200" fill="rgba(54,191,209,0.2)" />
          <polygon points="230,200 242,150 254,200" fill="rgba(54,191,209,0.15)" />
          <polygon points="350,200 362,155 374,200" fill="rgba(54,191,209,0.15)" />
          {/* Crystal cube */}
          <g transform="translate(280, 60)">
            <polygon points="0,40 30,20 60,40 30,60" fill="rgba(118,84,232,0.4)" stroke="rgba(118,84,232,0.6)" strokeWidth="1" />
            <polygon points="0,40 30,60 30,90 0,70" fill="rgba(54,191,209,0.3)" stroke="rgba(54,191,209,0.5)" strokeWidth="1" />
            <polygon points="60,40 30,60 30,90 60,70" fill="rgba(167,139,250,0.35)" stroke="rgba(167,139,250,0.5)" strokeWidth="1" />
          </g>
          {/* Rings */}
          <ellipse cx="310" cy="100" rx="60" ry="20" fill="none" stroke="rgba(118,84,232,0.2)" strokeWidth="1.5" />
          <ellipse cx="310" cy="100" rx="45" ry="15" fill="none" stroke="rgba(54,191,209,0.15)" strokeWidth="1" />
          {/* Small crystals */}
          <polygon points="150,80 160,60 170,80" fill="rgba(167,139,250,0.3)" />
          <polygon points="470,70 480,50 490,70" fill="rgba(54,191,209,0.25)" />
          <polygon points="520,100 528,85 536,100" fill="rgba(118,84,232,0.2)" />
        </svg>
      </div>
    </section>
  );
}