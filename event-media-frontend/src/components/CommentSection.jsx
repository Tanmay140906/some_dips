import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { addComment, deleteComment, getComments } from "../api/mediaApi";
import { useAuth } from "../context/AuthContext";
import { isAdmin, isOwner } from "../utils/roleUtils";
import { formatDate } from "../utils/formatDate";

export default function CommentSection({ mediaId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");

  const loadComments = async () => {
    try {
      const res = await getComments(mediaId);
      setComments(res.data.data || []);
    } catch {
      setComments([]);
    }
  };

  useEffect(() => {
    if (mediaId) loadComments();
  }, [mediaId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return toast.error("Comment text is required");
    try {
      await addComment(mediaId, { text });
      setText("");
      loadComments();
      toast.success("Comment added");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not add comment");
    }
  };

  const remove = async (commentId) => {
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((item) => item._id !== commentId));
      toast.success("Comment deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete comment");
    }
  };

  return (
    <section className="comments">
      <h3>Comments</h3>
      {user && (
        <form onSubmit={submit} className="comment-form">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment..." />
          <button className="btn">Post</button>
        </form>
      )}
      <div className="comment-list">
        {comments.length === 0 && <p className="small">No comments yet.</p>}
        {comments.map((comment) => (
          <div className="comment" key={comment._id}>
            <div>
              <b>{comment.user?.name || "User"}</b>
              <p>{comment.text}</p>
              <span>{formatDate(comment.createdAt)}</span>
            </div>
            {(isAdmin(user) || isOwner(user, comment.user)) && <button onClick={() => remove(comment._id)}>Delete</button>}
          </div>
        ))}
      </div>
    </section>
  );
}
