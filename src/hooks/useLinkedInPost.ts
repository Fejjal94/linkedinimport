import { useState } from "react";
import { Post } from "../types/linkedin";

export const useLinkedInPost = (sdk: any) => {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAndParse = async (url: string) => {
    if (!url) return;
    setLoading(true);
    setError("");
    setPost(null);

    try {
      const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
      const response = await fetch(proxyUrl);
      const html = await response.text();

      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");

      const ogTitle = doc.querySelector('meta[property="og:title"]');
      const ogTitleContent = ogTitle?.getAttribute("content") ?? "";
      const author = ogTitleContent.includes("|")
        ? ogTitleContent.split("|").pop()?.trim() ?? ""
        : "";

      const ogDescription = doc.querySelector('meta[property="og:description"]');
      const text = ogDescription?.getAttribute("content") ?? "";

      let headline = "";
      const scripts = doc.querySelectorAll('script[type="application/ld+json"]');
      scripts.forEach((script) => {
        try {
          const json = JSON.parse(script.textContent ?? "");
          if (json.headline) headline = json.headline;
        } catch (e) {}
      });

      const images: string[] = [];
      doc.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src") || img.getAttribute("data-delayed-url");

        if (src && src.includes("feedshare")) {
          images.push(src);
        }
      });

      if (!text && !author) {
        setError("Impossible d'extraire le post");
        return;
      }

      const postData: Post = { text, author, headline, images };
      setPost(postData);

      if (sdk?.entry?.fields?.title && author) {
        sdk.entry.fields.title.setValue(author);
      }
    } catch (err) {
      console.error(err);
      setError("Erreur reseau");
    } finally {
      setLoading(false);
    }
  };

  return { post, loading, error, fetchAndParse };
};