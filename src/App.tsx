import { useState } from "react";
import { useSDK, useCMA } from "@contentful/react-apps-toolkit";
import { useLinkedInPost } from "./hooks/useLinkedInPost";
import { UrlInput } from "./components/UrlInput";
import { PostCard } from "./components/PostCard";
import { SkeletonLoader } from "./components/SkeletonLoader";
import "./styles.css";

function App() {
  const sdk = useSDK();
  const cma = useCMA();
  const [url, setUrl] = useState("");

  const { post, loading, error, fetchAndParse, resetPost } = useLinkedInPost(sdk);

  return (
    <div className="app">
      <UrlInput
        url={url}
        loading={loading}
        onChange={setUrl}
        onImport={() => fetchAndParse(url)}
      />
      {error && <p className="app-error">{error}</p>}
      {loading && <SkeletonLoader />}
      {post && !loading && (
        <PostCard
          post={post}
          sdk={sdk}
          cma={cma}
          url={url}
          onSaveSuccess={() => {
            resetPost();
            setUrl("");
          }}
        />
      )}
    </div>
  );
}

export default App;