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

    const cleanUrl = url.split("?")[0];

    try {
      const proxyUrl = `http://localhost:3001/?url=${encodeURIComponent(cleanUrl)}`;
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
      const seen = new Set<string>();

      const addImage = (src: string | null) => {
        if (
          src &&
          src.includes("media.licdn.com") &&
          !src.includes("profile-displayphoto") &&
          !src.includes("company-logo") &&
          !src.includes("profile-displaybackgroundimage") &&
          !seen.has(src)
        ) {
          seen.add(src);
          images.push(src);
        }
      };

      doc.querySelectorAll("img").forEach((img) => {
        addImage(img.getAttribute("src"));
        addImage(img.getAttribute("data-delayed-url"));
        addImage(img.getAttribute("data-ghost-url"));
        addImage(img.getAttribute("data-src"));
      });

      doc.querySelectorAll("source").forEach((source) => {
        addImage(source.getAttribute("srcset"));
        addImage(source.getAttribute("data-delayed-url"));
      });

      doc.querySelectorAll("script").forEach((script) => {
        const content = script.textContent ?? "";
        const matches = content.match(/https:\/\/media\.licdn\.com\/dms\/image[^"'\s]*/g);
        if (matches) {
          matches.forEach((url) => addImage(decodeURIComponent(url)));
        }
      });

      doc.querySelectorAll("[style]").forEach((el) => {
        const style = el.getAttribute("style") ?? "";
        const match = style.match(/url\(["']?(https:\/\/media\.licdn\.com[^"')]+)/);
        if (match) addImage(match[1]);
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

  const resetPost = () => {
    setPost(null);
  };

  return { post, loading, error, fetchAndParse, resetPost };
};