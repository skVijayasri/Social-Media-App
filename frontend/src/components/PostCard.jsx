import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import timeAgo from '../utils/timeAgo';
import Avatar from './Avatar';

export default function PostCard({ post, onDelete, onUpdate }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const liked = post.likes.includes(user._id);
  const isOwner = post.user._id === user._id;

  const toggleLike = async () => {
    try {
      const { data } = await api.put(`/posts/${post._id}/like`);
      onUpdate({ ...post, likes: data.likes });
    } catch (err) {
      alert(errMsg(err));
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!comment.trim() || busy) return;
    setBusy(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, { text: comment });
      onUpdate(data);
      setComment('');
    } catch (err) {
      alert(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const removeComment = async (commentId) => {
    try {
      const { data } = await api.delete(`/posts/${post._id}/comments/${commentId}`);
      onUpdate(data);
    } catch (err) {
      alert(errMsg(err));
    }
  };

  const removePost = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete(post._id);
    } catch (err) {
      alert(errMsg(err));
    }
  };

  return (
    <article className="card post">
      <header className="post-header">
        <Link to={`/profile/${post.user._id}`} className="post-author">
          <Avatar user={post.user} size={40} />
          <div>
            <strong>{post.user.username}</strong>
            <span className="muted small">{timeAgo(post.createdAt)}</span>
          </div>
        </Link>
        {isOwner && (
          <button className="btn btn-ghost btn-danger-text" onClick={removePost}>Delete</button>
        )}
      </header>

      {post.text && <p className="post-text">{post.text}</p>}
      {post.image && <img className="post-image" src={post.image} alt="Post" loading="lazy" />}

      <footer className="post-actions">
        <button className={`action ${liked ? 'liked' : ''}`} onClick={toggleLike} aria-pressed={liked}>
          {liked ? '♥' : '♡'} {post.likes.length}
        </button>
        <button className="action" onClick={() => setShowComments((s) => !s)}>
          Comments {post.comments.length}
        </button>
      </footer>

      {showComments && (
        <section className="comments">
          {post.comments.length === 0 && <p className="muted small">No comments yet. Start the conversation.</p>}
          {post.comments.map((c) => (
            <div key={c._id} className="comment">
              <Avatar user={c.user} size={28} />
              <div className="comment-body">
                <Link to={`/profile/${c.user._id}`}><strong>{c.user.username}</strong></Link>
                <span className="muted small"> {timeAgo(c.createdAt)}</span>
                <p>{c.text}</p>
              </div>
              {(c.user._id === user._id || isOwner) && (
                <button className="btn btn-ghost btn-danger-text small" onClick={() => removeComment(c._id)}>
                  Remove
                </button>
              )}
            </div>
          ))}
          <form className="comment-form" onSubmit={addComment}>
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write a comment"
              maxLength={500}
            />
            <button className="btn btn-primary" disabled={!comment.trim() || busy}>Reply</button>
          </form>
        </section>
      )}
    </article>
  );
}
