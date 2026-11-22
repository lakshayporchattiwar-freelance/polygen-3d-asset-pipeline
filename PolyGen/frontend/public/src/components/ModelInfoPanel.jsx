
import "./ModelInfoPanel.css";

const ModelInfoPanel = ({
  modelName = "Generated Model",
  format = "GLB",
  fileSize = "Not available",
  dimensions = "Not available",
  polygonCount = "Not available",
}) => {
  const details = [
    { label: "Model Name", value: modelName },
    { label: "File Format", value: format },
    { label: "File Size", value: fileSize },
    { label: "Dimensions", value: dimensions },
    { label: "Polygon Count", value: polygonCount },
  ];

  return (
    <section className="model-info-panel">
      <div className="model-info-header">
        <div>
          <h3>Model Information</h3>
          <p>Details of your generated 3D asset</p>
        </div>
        <span className="model-format-badge">{format}</span>
      </div>

      <div className="model-info-grid">
        {details.map((item) => (
          <div className="model-info-item" key={item.label}>
            <span className="model-info-label">{item.label}</span>
            <strong className="model-info-value">
              {item.value || "Not available"}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ModelInfoPanel;