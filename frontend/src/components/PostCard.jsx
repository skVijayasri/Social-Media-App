import React, { useState } from "react";
import axios from "axios";

function PostCard({ post, onRefresh }) {
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const getUserId = () => {
    return user?.id || user?._id;
  };

  const currentUserId = getUserId();

  const isOwner =
    currentUserId &&
    (post.author?._id === currentUserId ||
      post.author?.id === currentUserId);

  const isLiked =
    currentUserId &&
    post.likes?.some((like) => {
      const likeId =
        typeof like === "object"
          ? like._id
          : like;

      return likeId === currentUserId;
    });

  const handleLike = async () => {
    if (!token) {
      alert("Please login to like posts.");
      return;
    }

    try {
      setLoading(true);

      await axios.put(
        `https://social-media-app-0rlk.onrender.com/api/posts/${post._id}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      onRefresh();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
          "Unable to like this post."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();

    if (!token) {
      alert("Please login to comment.");
      return;
    }

    if (!comment.trim()) {
      return;
    }

    try {
      setLoading(true);

      await axios.post(
        `https://social-media-app-0rlk.onrender.com/api/posts/${post._id}/comment`,
        {
          text: comment.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setComment("");

      onRefresh();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
          "Unable to add comment."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await axios.delete(
        `https://social-media-app-0rlk.onrender.com/api/posts/${post._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      onRefresh();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
          "Unable to delete post."
      );
    }
  };

  const authorName =
    post.author?.name || "User";

  const firstLetter =
    authorName.charAt(0).toUpperCase();

  return (
    <article className="post-card">

      {/* POST HEADER */}
      <div className="post-header">

        <div className="post-avatar">
          {firstLetter}
        </div>

        <div className="post-author">
          <strong>{authorName}</strong>

          <span>
            {post.createdAt
              ? new Date(
                  post.createdAt
                ).toLocaleString()
              : ""}
          </span>
        </div>

        {isOwner && (
          <button
            className="delete-button"
            onClick={handleDelete}
          >
            🗑
          </button>
        )}
      </div>

      {/* POST CONTENT */}
      <div className="post-content">
        {post.content}
      </div>

      {/* POST IMAGE */}
      {post.image && (
        <img
          src={post.image}
          alt="Post"
          className="post-image"
        />
      )}

      {/* POST ACTIONS */}
      <div className="post-actions">

        <button
          className={
            isLiked
              ? "action-btn liked"
              : "action-btn"
          }
          onClick={handleLike}
          disabled={loading}
        >
          {isLiked ? "❤️ Liked" : "🤍 Like"}

          <span>
            {post.likes?.length || 0}
          </span>
        </button>

        <div className="comment-count">
          💬 {post.comments?.length || 0}
        </div>

      </div>

      {/* COMMENTS */}
      <div className="comments-section">

        <h4>
          Comments
        </h4>

        {post.comments &&
        post.comments.length > 0 ? (
          <div className="comments-list">

            {post.comments.map(
              (commentItem, index) => {

                const commentUser =
                  commentItem.user?.name ||
                  "User";

                return (
                  <div
                    className="comment-item"
                    key={
                      commentItem._id ||
                      index
                    }
                  >
                    <div className="comment-avatar">
                      {commentUser
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="comment-body">

                      <strong>
                        {commentUser}
                      </strong>

                      <p>
                        {commentItem.text}
                      </p>

                    </div>
                  </div>
                );
              }
            )}

          </div>
        ) : (
          <p className="no-comments">
            No comments yet. Be the first to comment!
          </p>
        )}

        {/* COMMENT FORM */}
        {token ? (
          <form
            className="comment-form"
            onSubmit={handleComment}
          >

            <input
              type="text"
              placeholder="Write a comment..."
              value={comment}
              onChange={(e) =>
                setComment(e.target.value)
              }
            />

            <button
              type="submit"
              disabled={
                loading ||
                !comment.trim()
              }
            >
              Comment
            </button>

          </form>
        ) : (
          <p className="login-comment">
            Login to comment on this post.
          </p>
        )}

      </div>
    </article>
  );
}

export default PostCard;