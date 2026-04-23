import React, { useRef, useEffect } from "react";

interface Props {
  url: string;
  loading: boolean;
  onChange: (url: string) => void;
  onImport: () => void;
}

export const UrlInput: React.FC<Props> = ({ url, loading, onChange, onImport }) => {
  const isValid = url.includes("linkedin.com");
  const inputRef = useRef<HTMLInputElement>(null);
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (spanRef.current && inputRef.current) {
      const width = spanRef.current.offsetWidth;
      inputRef.current.style.width = `${Math.max(260, width + 24)}px`;
    }
  }, [url]);

  return (
    <div className="url-input-wrapper">
      <label className="url-input-label">URL LinkedIn</label>
      <hr className="url-input-divider" />
      <span ref={spanRef} className="url-input-span">
        {url || "https://www.linkedin.com/posts/..."}
      </span>
      <div className="url-input-row">
        <input
          ref={inputRef}
          type="text"
          value={url}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://www.linkedin.com/posts/..."
          className={`url-input-field ${isValid ? "valid" : ""}`}
        />
        <button
          onClick={onImport}
          disabled={loading || !isValid}
          className="url-input-button"
        >
          {loading ? "Chargement..." : "Importer"}
        </button>
      </div>
      {url && !isValid && (
        <p className="url-input-error">L'URL doit contenir linkedin.com</p>
      )}
    </div>
  );
};