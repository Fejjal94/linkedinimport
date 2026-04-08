import React, { useState } from "react";
import { Post } from "../types/linkedin";

interface Props {
  post: Post;
}

export const PostCard: React.FC<Props> = ({ post }) => {
  const [showFull, setShowFull] = useState(false);

  return (
    <div style={{
      border: "1px solid #e0e0e0",
      borderRadius: "8px",
      overflow: "hidden",
      backgroundColor: "white",
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      maxWidth: "550px",
    }}>
      <div style={{ padding: "12px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontWeight: "bold", fontSize: "14px" }}>
            {post.author || "Auteur inconnu"}
          </div>
          <div style={{ fontSize: "12px", color: "#666" }}>{post.headline}</div>
        </div>
        <button style={{
          backgroundColor: "transparent",
          border: "1px solid #0a66c2",
          color: "#0a66c2",
          borderRadius: "20px",
          padding: "4px 12px",
          fontSize: "12px",
          fontWeight: "bold",
          cursor: "pointer",
        }}>
          + Suivre
        </button>
      </div>

      <div style={{ padding: "0 12px 12px 12px", fontSize: "14px", color: "#333", lineHeight: "1.6" }}>
        {showFull ? post.text : post.text?.slice(0, 300)}
        {post.text?.length > 300 && (
          <span
            onClick={() => setShowFull(!showFull)}
            style={{ color: "#0a66c2", cursor: "pointer", fontWeight: "bold" }}
          >
            {showFull ? " ... moins" : " ... plus"}
          </span>
        )}
      </div>

      {post.images && post.images.length > 0 && (
        <div style={{
          display: "grid",
          gridTemplateColumns: post.images.length === 1 ? "1fr" : "1fr 1fr",
          gap: "2px",
        }}>
          {post.images.slice(0, 4).map((src, i) => (
            <img
              key={i}
              src={`https://wsrv.nl/?url=${encodeURIComponent(src)}`}
              alt={`image-${i}`}
              style={{
                width: "100%",
                height: "auto",
                display: "block",
                objectFit: "cover",
              }}
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          ))}
        </div>
      )}
    </div>
  );
};