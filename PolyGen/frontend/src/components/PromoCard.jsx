import React, { useRef } from "react";

export default function PromoCard() {
  const dialogRef = useRef(null);

  const openDialog = () => {
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
  };

  return (
    <>
      <div className="promo-card">
        <div className="promo-crystal" aria-hidden="true">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <polygon points="24,4 44,16 44,32 24,44 4,32 4,16" fill="rgba(118,84,232,0.3)" stroke="rgba(118,84,232,0.6)" strokeWidth="1.5" />
            <polygon points="24,12 36,20 36,28 24,36 12,28 12,20" fill="rgba(54,191,209,0.2)" stroke="rgba(54,191,209,0.4)" strokeWidth="1" />
          </svg>
        </div>
        <h3 className="promo-title">Create Limitless 3D with PolyGen</h3>
        <button className="promo-btn" onClick={openDialog}>
          Learn More →
        </button>
      </div>

      <dialog ref={dialogRef} className="promo-dialog">
        <div className="promo-dialog-content">
          <h3>How PolyGen Works</h3>
          <p>
            1. Enter a text prompt describing your 3D object.
          </p>
          <p>
            2. The AI generates 3D geometry from your description.
          </p>
          <p>
            3. Textures and materials are applied to the mesh.
          </p>
          <p>
            4. The mesh is validated and optimized.
          </p>
          <p>
            5. The final asset is exported as GLB for preview and download.
          </p>
          <button className="promo-dialog-close" onClick={closeDialog}>
            Close
          </button>
        </div>
      </dialog>
    </>
  );
}