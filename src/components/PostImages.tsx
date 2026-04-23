import React, { useState, useEffect } from "react";

interface Props {
  images: string[];
  selectedImages: string[];
  onToggle: (src: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
}

export const PostImages: React.FC<Props> = ({
  images,
  selectedImages,
  onToggle,
  onSelectAll,
  onDeselectAll,
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const allSelected = selectedImages.length === images.length;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setLightboxIndex((i) => i === null ? null : (i + 1) % images.length);
      if (e.key === "ArrowLeft") setLightboxIndex((i) => i === null ? null : (i - 1 + images.length) % images.length);
      if (e.key === "Escape") setLightboxIndex(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, images.length]);

  return (
    <>
      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div className="lightbox-overlay" onClick={() => setLightboxIndex(null)}>
          <div className="lightbox-close" onClick={() => setLightboxIndex(null)}>✕</div>
          <div className="lightbox-counter">{lightboxIndex + 1} / {images.length}</div>

          {images.length > 1 && (
            <div className="lightbox-prev"
              onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => i === null ? null : (i - 1 + images.length) % images.length); }}
            >‹</div>
          )}

          <img
            src={`https://wsrv.nl/?url=${encodeURIComponent(images[lightboxIndex])}`}
            alt={`lightbox-${lightboxIndex}`}
            onClick={(e) => e.stopPropagation()}
            className="lightbox-img"
          />

          {images.length > 1 && (
            <div className="lightbox-next"
              onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => i === null ? null : (i + 1) % images.length); }}
            >›</div>
          )}
        </div>
      )}

      {/* Header */}
      <div className="post-images-header">
        <span className="post-images-counter">
          {selectedImages.length}/{images.length} sélectionnées
        </span>
        <button
          onClick={allSelected ? onDeselectAll : onSelectAll}
          className="post-images-select-btn"
        >
          {allSelected ? "Tout désélectionner" : "Tout sélectionner"}
        </button>
      </div>

      {/* Grille */}
      <div className="post-images-grid">
        {images.map((src, index) => {
          const isSelected = selectedImages.includes(src);
          return (
            <div key={index} className="post-images-item">
              <img
                src={`https://wsrv.nl/?url=${encodeURIComponent(src)}`}
                alt={`image-${index}`}
                onClick={() => setLightboxIndex(index)}
                className={`post-images-img ${isSelected ? "selected" : ""}`}
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
              <div
                onClick={(e) => { e.stopPropagation(); onToggle(src); }}
                className={`post-images-checkbox ${isSelected ? "selected" : ""}`}
              >
                {isSelected ? "✓" : ""}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};