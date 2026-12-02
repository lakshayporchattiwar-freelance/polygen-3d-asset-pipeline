import { useState } from "react";
import AmbientBackground from "../components/AmbientBackground";

import {
  GlassPanel,
  Button,
  IconButton,
  Chip,
  Pill,
  Tabs,
  SelectField,
  StatusChip,
  IconTile,
  Divider,
  Tooltip,
  Logo,
  DemoBadge,
} from "../components/ui";

export default function DesignSystemPage() {
  const [activeTab, setActiveTab] = useState("buttons");
  const [quality, setQuality] = useState("standard");

  const tabs = [
    { label: "Buttons", value: "buttons" },
    { label: "Surfaces", value: "surfaces" },
    { label: "Status", value: "status" },
  ];

  return (
    <main className="ds-page">
      <AmbientBackground />

      <header className="ds-header">
        <div>
          <Logo />
          <h1>PolyGen Design System</h1>
          <p>Phase 1 · Foundation and reusable UI components</p>
        </div>
        <DemoBadge />
      </header>

      <GlassPanel className="ds-section">
        <h2>Colour palette</h2>
        <div className="ds-swatches">
          {[
            ["Primary", "#7654E8"],
            ["Lavender", "#A78BFA"],
            ["Cyan", "#36BFD1"],
            ["Text", "#202033"],
            ["Secondary text", "#626277"],
            ["Surface", "#FFFFFF"],
            ["Background", "#F7F8FC"],
            ["Success", "#20B486"],
          ].map(([label, color]) => (
            <div className="ds-swatch" key={label}>
              <span style={{ background: color }} />
              <strong>{label}</strong>
              <small>{color}</small>
            </div>
          ))}
        </div>
      </GlassPanel>

      <GlassPanel className="ds-section">
        <h2>Gradients</h2>
        <div className="ds-gradients">
          <div style={{ background: "var(--grad-primary)" }}>
            Primary gradient
          </div>
          <div style={{ background: "var(--grad-heading)" }}>
            Heading gradient
          </div>
          <div style={{ background: "var(--grad-page)" }}>
            Page gradient
          </div>
        </div>
      </GlassPanel>

      <GlassPanel className="ds-section">
        <h2>Component states</h2>

        <Tabs
          tabs={tabs}
          value={activeTab}
          onChange={setActiveTab}
        />

        <div className="ds-tab-content">
          {activeTab === "buttons" && (
            <div className="ds-row">
              <Button>Generate 3D</Button>
              <Button variant="secondary-glass">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button loading>Loading</Button>
              <Button disabled>Disabled</Button>
              <IconButton label="Close">×</IconButton>
            </div>
          )}

          {activeTab === "surfaces" && (
            <div className="ds-surface-grid">
              <GlassPanel variant="primary">
                Primary glass
              </GlassPanel>
              <GlassPanel variant="secondary">
                Secondary glass
              </GlassPanel>
              <GlassPanel variant="floating">
                Floating glass
              </GlassPanel>
              <GlassPanel variant="solid">
                Solid surface
              </GlassPanel>
            </div>
          )}

          {activeTab === "status" && (
            <div className="ds-row">
              <StatusChip status="completed" />
              <StatusChip status="processing" />
              <StatusChip status="queued" />
              <StatusChip status="failed" />
            </div>
          )}
        </div>
      </GlassPanel>

      <GlassPanel className="ds-section">
        <h2>Other components</h2>

        <div className="ds-row">
          <Chip active>Active chip</Chip>
          <Chip>Default chip</Chip>
          <Pill active>Active pill</Pill>
          <Pill>Default pill</Pill>
          <IconTile>✦</IconTile>

          <Tooltip text="This is a tooltip preview">
            <Button variant="secondary-glass">Hover me</Button>
          </Tooltip>
        </div>

        <Divider label="Select field" />

        <div className="ds-select">
          <SelectField
            id="ds-quality"
            label="Generation quality"
            value={quality}
            onChange={setQuality}
            options={[
              { label: "Draft", value: "draft" },
              { label: "Standard", value: "standard" },
              { label: "High", value: "high" },
            ]}
          />
        </div>
      </GlassPanel>
    </main>
  );
}
