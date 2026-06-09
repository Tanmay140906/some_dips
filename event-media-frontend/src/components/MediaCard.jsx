import { Heart, MessageCircle, Download } from "lucide-react";

export default function MediaCard({ media, onClick }) {
  const isVideo = media.mediaType === "video" || media.url?.match(/\.mp4|\.webm|\.mov/i);
  return (
    <article className="media-card" onClick={() => onClick(media)}>
      <div className="media-preview">
        {isVideo ? <video src={media.url} muted /> : <img src={media.url} alt={media.originalName || "media"} />}
        {isVideo && <span className="badge media-badge">Video</span>}
        {media.visibility === "private" && <span className="badge private-badge">Private</span>}
      </div>
      <div className="media-meta">
        <span><Heart size={16} /> {media.likesCount || 0}</span>
        <span><MessageCircle size={16} /> {media.commentsCount || 0}</span>
        <span><Download size={16} /> {media.downloadsCount || 0}</span>
      </div>
    </article>
  );
}
