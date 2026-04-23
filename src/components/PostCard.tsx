import React, { useState, useRef, useEffect } from "react";
import { Post } from "../types/linkedin";
import { PostImages } from "./PostImages";

interface Props {
  post: Post;
  sdk: any;
  cma: any;
  url: string;
  onSaveSuccess: () => void;
}

export const PostCard: React.FC<Props> = ({ post, sdk, cma, url, onSaveSuccess }) => {
  const [text, setText] = useState(post.text);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const MAX_CHARS = 3000;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [text]);

  const toggleImage = (src: string) => {
    setSelectedImages((prev) =>
      prev.includes(src) ? prev.filter((s) => s !== src) : [...prev, src]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const spaceId = sdk.ids.space;
      const environmentId = sdk.ids.environment;
      const assetLinks: any[] = [];

      if (selectedImages.length > 0) {
        for (const imageUrl of selectedImages) {
          const asset = await cma.asset.create(
            { spaceId, environmentId },
            {
              fields: {
                title: { "en-US": post.author || "LinkedIn Image" },
                file: {
                  "en-US": {
                    contentType: "image/jpeg",
                    fileName: `linkedin-${Date.now()}.jpg`,
                    upload: `https://wsrv.nl/?url=${encodeURIComponent(imageUrl)}`,
                  },
                },
              },
            }
          );

          await cma.asset.processForLocale(
            { spaceId, environmentId, assetId: asset.sys.id },
            asset,
            "en-US"
          );

          let processedAsset = asset;
          for (let i = 0; i < 10; i++) {
            await new Promise((r) => setTimeout(r, 1000));
            processedAsset = await cma.asset.get({
              spaceId,
              environmentId,
              assetId: asset.sys.id,
            });
            if (processedAsset?.fields?.file?.["en-US"]?.url) break;
          }

          const publishedAsset = await cma.asset.publish(
            { spaceId, environmentId, assetId: processedAsset.sys.id },
            processedAsset
          );

          assetLinks.push({
            sys: { type: "Link", linkType: "Asset", id: publishedAsset.sys.id },
          });
        }
      }

      const entry = await cma.entry.create(
        { spaceId, environmentId, contentTypeId: "linkedInPost" },
        {
          fields: {
            title: { "en-US": post.author },
            bodyCopy: { "en-US": text },
            url: { "en-US": url },
            ...(assetLinks.length > 0 && {
              image: { "en-US": assetLinks },
            }),
          },
        }
      );

      console.log("Entry créée:", entry.sys.id);
      sdk.navigator.openEntry(entry.sys.id, { slideIn: true });

      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onSaveSuccess();
      }, 2000);

    } catch (err) {
      console.error("Erreur sauvegarde:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="post-card">
      {/* Header */}
      <div className="post-card-header">
        <div>
          <div className="post-card-author">{post.author || "Auteur inconnu"}</div>
          <div className="post-card-headline">{post.headline}</div>
        </div>
        <button className="post-card-follow-btn">+ Suivre</button>
      </div>

      {/* Texte + Images */}
      <div className="post-card-body">
        <div className="post-card-textarea-wrapper">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="post-card-textarea"
          />
          <div className={`post-card-char-counter ${text.length > MAX_CHARS ? "over" : ""}`}>
            {text.length}/{MAX_CHARS}
          </div>
        </div>

        {post.images && post.images.length > 0 && (
          <div className="post-card-images-wrapper">
            <PostImages
              images={post.images}
              selectedImages={selectedImages}
              onToggle={toggleImage}
              onSelectAll={() => setSelectedImages(post.images)}
              onDeselectAll={() => setSelectedImages([])}
            />
          </div>
        )}
      </div>

      {/* Bouton Save */}
      <div className="post-card-save-wrapper">
        <button
          onClick={handleSave}
          disabled={saving}
          className={`post-card-save-btn ${saved ? "saved" : ""}`}
        >
          {saving ? "Sauvegarde en cours..." : saved ? "✓ Sauvegardé !" : "Sauvegarder dans Contentful"}
        </button>
      </div>
    </div>
  );
};