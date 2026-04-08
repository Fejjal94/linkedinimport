import React from "react";

interface Props {
  url: string;
  loading: boolean;
  onChange: (url: string) => void;
  onImport: () => void;
}

export const UrlInput: React.FC<Props> = ({ url, loading, onChange, onImport }) => {
  return (
    <div>
      
      <label style={{ fontWeight: "bold", display: "block", marginBottom: "5px", fontSize: "13px" }}>
        URL LinkedIn
      </label>

      
      <input
        type="text"
        value={url}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://www.linkedin.com/feed/update/urn:li:activity:..."
        style={{
          width: "100%",
          padding: "8px",
          borderRadius: "4px",
          border: "1px solid #ccc",
          fontSize: "12px",
          marginBottom: "8px",
          boxSizing: "border-box",
        }}
      />

      
      <button
        onClick={onImport}
        disabled={loading || !url}
        style={{
          width: "100%",
          padding: "8px",
          backgroundColor: "#0a66c2",
          color: "white",
          border: "none",
          borderRadius: "20px",
          cursor: loading ? "not-allowed" : "pointer",
          fontSize: "14px",
          fontWeight: "bold",
          marginBottom: "12px",
        }}
      >
    
        {loading ? "Chargement..." : "Importer"}
      </button>
    </div>
  );
};