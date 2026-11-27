import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';

function EditProfileModal({ profile, onClose, onSaved }) {
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio || '');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  const pick = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (preview) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setRemoveImage(false);
  };

  const shownUser = {
    username,
    profileImage: removeImage ? '' : preview || profile.profileImage,
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('username', username);
      fd.append('bio', bio);
      if (image) fd.append('profileImage', image);
      if (removeImage && !image) fd.append('removeImage', 'true');
      const { data } = await api.put('/users/profile', fd);
      onSaved(data);
    } catch (err) {
      setError(errMsg(err));
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="card modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>Edit profile</h2>
        {error && <p className="error">{error}</p>}

        <div className="avatar-edit">
          <Avatar user={shownUser} size={84} />
          <div className="avatar-edit-actions">
            <button type="button" className="btn btn-ghost" onClick={() => fileRef.current.click()}>
              Change photo
            </button>
            {(profile.profileImage || preview) && (
              <button
                type="button"
                className="btn btn-ghost btn-danger-text"
                onClick={() => {
                  setImage(null);
                  setPreview('');
                  setRemoveImage(true);
                  if (fileRef.current) fileRef.current.value = '';
                }}
              >
                Remove photo
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={pick} hidden />
          </div>
        </div>

        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} maxLength={20} />
        </label>
        <label>
          Bio
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={160} rows={3} />
          <span className="hint">{bio.length}/160</span>
        </label>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
        </div>
      </form>
    </div>
  );
}

export default function Profile() {
  const { id } = useParams();
  const { user: me, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    Promise.all([api.get(`/users/${id}`), api.get(`/posts/user/${id}`)])
      .then(([u, p]) => {
        if (cancelled) return;
        setProfile(u.data);
        //setPosts(p.data);
        setPosts(Array.isArray(p.data) ? p.data.filter((x) => x && x.user) : []);
      })
      .catch((err) => !cancelled && setError(errMsg(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <p className="muted center">Loading profile…</p>;
  if (error) return <p className="error">{error}</p>;
  if (!profile) return null;

  const isMe = me._id === profile._id;
  const isFollowing = profile.followers.includes(me._id);

  const toggleFollow = async () => {
    try {
      const { data } = await api.put(`/users/${id}/follow`);
      setProfile((p) => ({ ...p, followers: data.followers }));
      setUser((u) => ({ ...u, following: data.following }));
    } catch (err) {
      alert(errMsg(err));
    }
  };

  const handleSaved = async (updated) => {
    setUser(updated);
    setProfile((p) => ({ ...p, username: updated.username, bio: updated.bio, profileImage: updated.profileImage }));
    setEditing(false);
    // Refresh posts so the new name/photo shows on them
    try {
      const { data } = await api.get(`/posts/user/${id}`);
      setPosts(data);
    } catch {
      /* ignore */
    }
  };

  const handleDelete = (postId) => setPosts((prev) => prev.filter((p) => p._id !== postId));
  const handleUpdate = (updated) =>
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));

  return (
    <div className="column">
      <section className="card profile-header">
        <Avatar user={profile} size={96} />
        <div className="profile-info">
          <h1>{profile.username}</h1>
          <p className="profile-bio">{profile.bio || (isMe ? 'Add a bio so people know who you are.' : 'No bio yet.')}</p>
          <div className="profile-stats">
            <span><strong>{posts.length}</strong> posts</span>
            <span><strong>{profile.followers.length}</strong> followers</span>
            <span><strong>{profile.following.length}</strong> following</span>
          </div>
        </div>
        <div className="profile-actions">
          {isMe ? (
            <button className="btn btn-primary" onClick={() => setEditing(true)}>Edit profile</button>
          ) : (
            <>
              <button className={`btn ${isFollowing ? 'btn-ghost' : 'btn-primary'}`} onClick={toggleFollow}>
                {isFollowing ? 'Unfollow' : 'Follow'}
              </button>
              <Link to={`/chat/${profile._id}`} className="btn btn-ghost">Message</Link>
            </>
          )}
        </div>
      </section>

      {posts.length === 0 && (
        <p className="empty">{isMe ? 'You have not posted yet.' : `${profile.username} has not posted yet.`}</p>
      )}
      {posts.map((post) => (
        <PostCard key={post._id} post={post} onDelete={handleDelete} onUpdate={handleUpdate} />
      ))}

      {editing && (
        <EditProfileModal profile={profile} onClose={() => setEditing(false)} onSaved={handleSaved} />
      )}
    </div>
  );
}
