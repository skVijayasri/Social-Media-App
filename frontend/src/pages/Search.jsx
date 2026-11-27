import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import Avatar from '../components/Avatar';

export default function Search() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => {
      setLoading(true);
      api
        .get('/users/search', { params: { q } })
        .then((res) => {
          if (!cancelled) {
            setResults(res.data);
            setError('');
          }
        })
        .catch((err) => !cancelled && setError(errMsg(err)))
        .finally(() => !cancelled && setLoading(false));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q]);

  return (
    <div className="column">
      <input
        className="search-input"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search people by username"
        autoFocus
      />
      {error && <p className="error">{error}</p>}
      {!q && !loading && <p className="muted">People to follow</p>}
      {loading && <p className="muted center">Searching…</p>}
      {!loading && results.length === 0 && <p className="empty">No one matches “{q}”.</p>}
      {results.map((u) => (
        <div className="card person" key={u._id}>
          <Link to={`/profile/${u._id}`} className="person-info">
            <Avatar user={u} size={48} />
            <div>
              <strong>{u.username}</strong>
              <p className="muted small">{u.bio || 'No bio yet'}</p>
            </div>
          </Link>
          <Link to={`/chat/${u._id}`} className="btn btn-ghost">Message</Link>
        </div>
      ))}
    </div>
  );
}
