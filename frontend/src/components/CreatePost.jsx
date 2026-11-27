import { useRef, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

export default function CreatePost({ onCreated }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const pickImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (preview) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setImage(null);
    setPreview('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !image) return;
    setLoading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('text', text.trim());
      if (image) fd.append('image', image);
      const { data } = await api.post('/posts', fd);
      onCreated(data);
      setText('');
      clearImage();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card create-post" onSubmit={submit}>
      <div className="create-post-row">
        <Avatar user={user} size={40} />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`What's happening, ${user.username}?`}
          maxLength={1000}
          rows={2}
        />
      </div>

      {preview && (
        <div className="image-preview">
          <img src={preview} alt="Selected" />
          <button type="button" className="preview-remove" onClick={clearImage} aria-label="Remove image">
            ×
          </button>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      <div className="create-post-actions">
        <label className="btn btn-ghost file-btn">
          Add photo
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={pickImage} hidden />
        </label>
        <button className="btn btn-primary" disabled={loading || (!text.trim() && !image)}>
          {loading ? 'Posting…' : 'Post'}
        </button>
      </div>
    </form>
  );
}
