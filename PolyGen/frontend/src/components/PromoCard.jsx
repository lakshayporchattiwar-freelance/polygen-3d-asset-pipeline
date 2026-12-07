import React, { useRef } from "react";

export default function PromoCard() {
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const openDialog = () => dialogRef.current?.showModal();
  const closeDialog = () => { dialogRef.current?.close(); triggerRef.current?.focus(); };
  return <>
    <aside className="promo-card" aria-label="PolyGen introduction">
      <div className="promo-crystal" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none"><path d="M32 4 55 18v27L32 60 9 45V18L32 4Z" fill="url(#promoGem)" stroke="rgba(255,255,255,.9)" strokeWidth="2"/><path d="m32 4 0 28 23-14M32 32 9 18m23 14v28" stroke="rgba(255,255,255,.7)" strokeWidth="1.5"/><defs><linearGradient id="promoGem" x1="10" y1="8" x2="55" y2="57"><stop stopColor="#fff" stopOpacity=".75"/><stop offset=".5" stopColor="#9bdfff" stopOpacity=".48"/><stop offset="1" stopColor="#6e42e8" stopOpacity=".85"/></linearGradient></defs></svg></div>
      <h3 className="promo-title">Create Limitless 3D with PolyGen</h3>
      <button ref={triggerRef} className="promo-btn" type="button" onClick={openDialog}>Learn More <span aria-hidden="true">→</span></button>
    </aside>
    <dialog ref={dialogRef} className="promo-dialog" aria-labelledby="promo-dialog-title" onClick={(event) => { if (event.target === dialogRef.current) closeDialog(); }}>
      <div className="promo-dialog-content">
        <h3 id="promo-dialog-title">How PolyGen Works</h3>
        <p><strong>1. Describe:</strong> Write a text prompt for the 3D object you imagine.</p>
        <p><strong>2. Generate:</strong> The generation pipeline creates a 3D asset from your description.</p>
        <p><strong>3. Refine:</strong> Geometry and materials can be processed for a cleaner result.</p>
        <p><strong>4. Export:</strong> Preview and download supported 3D asset formats.</p>
        <button className="promo-dialog-close" type="button" onClick={closeDialog}>Close</button>
      </div>
    </dialog>
  </>;
}
