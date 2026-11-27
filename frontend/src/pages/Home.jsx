import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [scope, setScope] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api
      .get('/posts', { params: { scope } })
      .then((res) =>!cancelled &&setPosts(Array.isArray(res.data) ? res.data.filter((p) => p && p.user) : []))
      .catch((err) => !cancelled && setError(errMsg(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [scope]);

  const handleCreated = (post) => setPosts((prev) => [post, ...prev]);
  const handleDelete = (id) => setPosts((prev) => prev.filter((p) => p._id !== id));
  const handleUpdate = (updated) =>
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));

  return (
    <div className="column">
      <CreatePost onCreated={handleCreated} />

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={scope === 'all'} className={scope === 'all' ? 'active' : ''} onClick={() => setScope('all')}>
          Everyone
        </button>
        <button role="tab" aria-selected={scope === 'following'} className={scope === 'following' ? 'active' : ''} onClick={() => setScope('following')}>
          Following
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted center">Loading posts…</p>}
      {!loading && !error && posts.length === 0 && (
        <p className="empty">
          {scope === 'following'
            ? 'Nothing here yet. Follow people from the People tab to fill your feed.'
            : 'No posts yet. Share the first one.'}
        </p>
      )}
      {posts.map((post) => (
        <PostCard key={post._id} post={post} onDelete={handleDelete} onUpdate={handleUpdate} />
      ))}
    </div>
  );
}
