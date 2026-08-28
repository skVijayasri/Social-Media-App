import React, {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import axios from "axios";

import PostCard from "../components/PostCard";

function Home() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);

  const [content, setContent] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [creating, setCreating] =
    useState(false);

  const token =
    localStorage.getItem("token");

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const fetchPosts = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        "https://social-media-app-0rlk.onrender.com/api/posts"
      );

      setPosts(
        response.data.posts ||
        response.data ||
        []
      );
    } catch (error) {
      console.error(
        "Fetch posts error:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const createPost = async (e) => {
    e.preventDefault();

    if (!token) {
      navigate("/login");
      return;
    }

    if (!content.trim()) {
      alert("Please write something.");
      return;
    }

    try {
      setCreating(true);

      await axios.post(
        "https://social-media-app-0rlk.onrender.com/api/posts",
        {
          content: content.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setContent("");

      await fetchPosts();

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
          "Unable to create post."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="home-page">

      {/* HERO */}
      {!token && (
        <section className="hero">

          <div className="hero-content">

            <span className="hero-badge">
              ✨ Welcome to SocialConnect
            </span>

            <h1>
              Connect.
              <br />
              Share.
              <br />
              <span>Socialize.</span>
            </h1>

            <p>
              Connect with people, share
              your thoughts, like posts,
              comment and build your
              community.
            </p>

            <div className="hero-buttons">

              <Link
                to="/register"
                className="primary-button"
              >
                Create Account
              </Link>

              <Link
                to="/login"
                className="secondary-button"
              >
                Login
              </Link>

            </div>

          </div>

          <div className="hero-visual">

            <div className="floating-card card-one">
              ❤️ 1.2K Likes
            </div>

            <div className="floating-card card-two">
              💬 245 Comments
            </div>

            <div className="social-circle">
              👥
            </div>

          </div>

        </section>
      )}

      {/* FEATURES */}
      {!token && (
        <section className="features">

          <div className="feature-card">
            <div className="feature-icon">
              📝
            </div>

            <h3>Create Posts</h3>

            <p>
              Share your thoughts,
              experiences and updates
              with your community.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              ❤️
            </div>

            <h3>Like Posts</h3>

            <p>
              Show appreciation and
              interact with posts from
              other users.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              💬
            </div>

            <h3>Comments</h3>

            <p>
              Start conversations and
              communicate with your
              community.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              👤
            </div>

            <h3>User Profile</h3>

            <p>
              Manage your account and
              view your personal
              information.
            </p>
          </div>

        </section>
      )}

      {/* LOGGED IN HOME */}
      {token && (
        <section className="feed-container">

          {/* CREATE POST */}
          <div className="create-post-card">

            <div className="section-label">
              SHARE SOMETHING
            </div>

            <h2>
              Create a Post
            </h2>

            <p className="welcome-user">
              Hi{" "}
              <strong>
                {user?.name || "there"}
              </strong>
              , share something with
              your community.
            </p>

            <form
              onSubmit={createPost}
            >

              <textarea
                value={content}
                onChange={(e) =>
                  setContent(e.target.value)
                }
                placeholder="What's on your mind?"
                maxLength={2000}
              />

              <div className="create-post-footer">

                <span>
                  {content.length}/2000
                </span>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={creating}
                >
                  {creating
                    ? "Posting..."
                    : "Create Post"}
                </button>

              </div>

            </form>

          </div>

          {/* POSTS */}
          <div className="posts-container">

            <div className="feed-heading">
              <div>
                <span className="section-label">
                  COMMUNITY
                </span>

                <h2>
                  Latest Posts
                </h2>
              </div>

              <button
                className="refresh-button"
                onClick={fetchPosts}
              >
                ↻ Refresh
              </button>
            </div>

            {loading ? (
              <div className="loading">
                Loading posts...
              </div>
            ) : posts.length === 0 ? (
              <div className="empty-posts">

                <div className="empty-icon">
                  📝
                </div>

                <h3>
                  No posts yet
                </h3>

                <p>
                  Be the first person to
                  create a post!
                </p>

              </div>
            ) : (
              <div className="posts-list">

                {posts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onRefresh={
                      fetchPosts
                    }
                  />
                ))}

              </div>
            )}

          </div>

        </section>
      )}

    </main>
  );
}

export default Home;