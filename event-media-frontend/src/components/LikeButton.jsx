import { Heart } from "lucide-react";

export default function LikeButton({ count, onClick }) {
  return <button className="icon-btn" onClick={onClick}><Heart size={18} /> {count || 0}</button>;
}
