import { Share2 } from "lucide-react";

export default function ShareButton({ onClick }) {
  return <button className="icon-btn" onClick={onClick}><Share2 size={18} /> Share</button>;
}
