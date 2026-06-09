import toast from "react-hot-toast";
import { X, Trash2 } from "lucide-react";
import { deleteMedia, downloadMedia, toggleFavourite, toggleLike } from "../api/mediaApi";
import { useAuth } from "../context/AuthContext";
import { isAdmin, isOwner } from "../utils/roleUtils";
import LikeButton from "./LikeButton";
import FavouriteButton from "./FavouriteButton";
import DownloadButton from "./DownloadButton";
import ShareButton from "./ShareButton";
import CommentSection from "./CommentSection";

export default function MediaModal({ media, onClose, onDeleted, onUpdated }) {
  const { user } = useAuth();
  if (!media) return null;
  const isVideo = media.mediaType === "video" || media.url?.match(/\.mp4|\.webm|\.mov/i);
  const canDelete = isAdmin(user) || isOwner(user, media.uploadedBy);

  const like = async () => {
    try {
      const res = await toggleLike(media._id);
      onUpdated?.({ ...media, likesCount: res.data.data?.likesCount ?? media.likesCount });
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not like media");
    }
  };

  const favourite = async () => {
    try {
      await toggleFavourite(media._id);
      toast.success("Favourite updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update favourite");
    }
  };

  const download = async () => {
    try {
      const res = await downloadMedia(media._id);
      window.open(res.data.data.downloadUrl, "_blank");
    } catch (error) {
      toast.error(error.response?.data?.message || "Download failed");
    }
  };

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Event Media", url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied");
      }
    } catch {
      toast.error("Share cancelled");
    }
  };

  const remove = async () => {
    try {
      await deleteMedia(media._id);
      toast.success("Media deleted");
      onDeleted?.(media._id);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete media");
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <button className="modal-close" onClick={onClose}><X /></button>
        <div className="modal-media">
          {isVideo ? <video src={media.url} controls /> : <img src={media.url} alt={media.originalName || "media"} />}
        </div>
        <div className="modal-content">
          <p className="small">Uploaded by {media.uploadedBy?.name || "Unknown"}</p>
          <div className="actions-row">
            <LikeButton count={media.likesCount} onClick={like} />
            <FavouriteButton onClick={favourite} />
            <DownloadButton onClick={download} />
            <ShareButton onClick={share} />
            {canDelete && <button className="icon-btn danger" onClick={remove}><Trash2 size={18} /> Delete</button>}
          </div>
          <CommentSection mediaId={media._id} />
        </div>
      </div>
    </div>
  );
}
