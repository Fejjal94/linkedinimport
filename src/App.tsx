import React, { useEffect, useState } from "react";
import { init, SidebarAppSDK } from "@contentful/app-sdk";
import { useLinkedInPost } from "./hooks/useLinkedInPost";
import { UrlInput } from "./components/UrlInput";
import { PostCard } from "./components/PostCard";

function App() {
  const [sdk, setSdk] = useState<SidebarAppSDK | null>(null);

  const [url, setUrl] = useState("");

  useEffect(() => {
    init((sdkInstance: SidebarAppSDK) => {
      setSdk(sdkInstance);
    });
  }, []);

  const { post, loading, error, fetchAndParse } = useLinkedInPost(sdk);

  return (
    <div style={{ fontFamily: "sans-serif", padding: "10px" }}>
      <UrlInput
        url={url}
        loading={loading}
        onChange={setUrl}
        onImport={() => fetchAndParse(url)}
      />

      {error && <p style={{ color: "red", fontSize: "12px" }}>{error}</p>}

      {post && <PostCard post={post} />}
    </div>
  );
}

export default App;