import React from "react";

export const SkeletonLoader: React.FC = () => {
  return (
    <div className="skeleton-wrapper">
      <div className="skeleton-wave">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="skeleton-bar"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
      <p className="skeleton-text">Importation en cours...</p>
    </div>
  );
};