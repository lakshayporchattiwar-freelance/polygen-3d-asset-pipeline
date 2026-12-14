
.inspector-card {
  width: 100%;
  padding: 22px;
  border: 1px solid #e8e7f0;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 8px 28px rgba(55, 42, 105, 0.05);
  color: #202033;
  box-sizing: border-box;
}

.inspector-header,
.optimization-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.inspector-eyebrow {
  display: block;
  margin-bottom: 6px;
  color: #8b82a8;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.3px;
}

.inspector-header h3,
.optimization-header h4 {
  margin: 0;
  color: #202033;
  font-size: 18px;
  font-weight: 750;
  overflow-wrap: anywhere;
}

.inspector-title-group {
  min-width: 0;
}

.inspector-title-group p,
.inspector-empty-heading p {
  margin: 6px 0 0;
  color: #88869a;
  font-size: 12px;
}

.inspector-placeholder-icon {
  display: grid;
  place-items: center;
  flex: 0 0 38px;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: #f1edff;
  color: #7654e8;
  font-weight: 800;
}

.inspector-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.inspector-status-icon {
  line-height: 1;
}

.inspector-status.success {
  background: #e8f8f1;
  color: #15976e;
}

.inspector-status.processing {
  background: #eeeaff;
  color: #7654e8;
}

.inspector-status.queued {
  background: #f1f1f5;
  color: #77758a;
}

.inspector-status.failed {
  background: #fff0f0;
  color: #d64b55;
}

.inspector-divider {
  height: 1px;
  margin: 18px 0;
  background: #eeedf4;
}

.inspector-rows {
  display: flex;
  flex-direction: column;
}

.inspector-row {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  min-height: 39px;
  border-bottom: 1px solid #f1f0f5;
}

.inspector-row:last-child {
  border-bottom: none;
}

.inspector-icon {
  color: #8a75d8;
  font-size: 12px;
  font-weight: 700;
  text-align: center;
}

.inspector-label {
  color: #77758a;
  font-size: 12px;
}

.inspector-value {
  max-width: 180px;
  color: #29263c;
  font-size: 12px;
  font-weight: 700;
  text-align: right;
  overflow-wrap: anywhere;
}

.inspector-empty-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.inspector-empty-heading h4 {
  margin: 0;
  color: #29263c;
  font-size: 14px;
}

.inspector-skeleton-rows .inspector-skeleton {
  display: block;
  width: 58px;
  height: 10px;
  border-radius: 6px;
  background: linear-gradient(90deg, #eeedf4, #f8f7fb, #eeedf4);
  background-size: 200% 100%;
  animation: inspector-skeleton-pulse 1.5s ease-in-out infinite;
}

@keyframes inspector-skeleton-pulse {
  0% {
    background-position: 100% 0;
  }
  100% {
    background-position: -100% 0;
  }
}

.optimization-section {
  margin-top: 22px;
  padding-top: 20px;
  border-top: 1px solid #eeedf4;
}

.optimization-header {
  align-items: center;
  margin-bottom: 16px;
}

.optimization-status {
  padding: 7px 11px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 800;
}

.optimization-good,
.level-low {
  background: #e8f8f1;
  color: #13845f;
}

.optimization-review,
.level-moderate {
  background: #fff5df;
  color: #a56b0b;
}

.optimization-heavy,
.level-high {
  background: #fff0f0;
  color: #d34c55;
}

.optimization-unknown,
.level-unknown {
  background: #f0eff5;
  color: #77758a;
}

.complexity-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.complexity-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid #eeedf4;
  border-radius: 10px;
  background: #fbfaff;
  color: #55536b;
  font-size: 12px;
}

.complexity-label {
  min-width: 0;
}

.complexity-level {
  min-width: 74px;
  padding: 5px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 800;
  text-align: center;
}

.recommendations-panel {
  margin-top: 16px;
  padding: 14px;
  border: 1px solid #e9e3ff;
  border-radius: 12px;
  background: #f8f6ff;
}

.recommendations-panel h5 {
  margin: 0 0 10px;
  color: #5b3cc4;
  font-size: 12px;
  font-weight: 800;
}

.recommendations-panel ul {
  margin: 0;
  padding-left: 18px;
}

.recommendations-panel li {
  margin: 7px 0;
  color: #55536b;
  font-size: 11px;
  line-height: 1.6;
}

.recommendations-panel p {
  margin: 0;
  color: #77758a;
  font-size: 11px;
  line-height: 1.6;
}

.optimization-note {
  margin: 12px 0 0;
  color: #9693a5;
  font-size: 10px;
  line-height: 1.5;
}

.inspector-error {
  padding: 28px 12px;
  text-align: center;
}

.inspector-error-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: 0 auto 12px;
  border-radius: 14px;
  background: #fff0f0;
  color: #d64b55;
  font-size: 22px;
  font-weight: 800;
}

.inspector-error h4 {
  margin: 0 0 7px;
  color: #29263c;
  font-size: 14px;
}

.inspector-error p {
  max-width: 280px;
  margin: 0 auto;
  color: #88869a;
  font-size: 12px;
  line-height: 1.6;
}

.inspector-retry-btn {
  margin-top: 14px;
  padding: 9px 16px;
  border: none;
  border-radius: 9px;
  background: #7654e8;
  color: white;
  cursor: pointer;
  font-weight: 700;
}

.inspector-retry-btn:hover {
  background: #5b3cc4;
}

@media (max-width: 480px) {
  .inspector-card {
    padding: 16px;
  }

  .inspector-header h3,
  .optimization-header h4 {
    font-size: 16px;
  }

  .inspector-value {
    max-width: 125px;
    font-size: 11px;
  }

  .complexity-row {
    font-size: 11px;
  }
}
