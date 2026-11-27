import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Avatar from '../components/Avatar';

const clock = (d) =>
  new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function Chat() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: me } = useAuth();
  const { socket, onlineUsers } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [typing, setTyping] = useState(false);
  const [sending, setSending] = useState(false);

  const bottomRef = useRef();
  const fileRef = useRef();
  const typingTimer = useRef();

  const refreshConversations = useCallback(() => {
    api
      .get('/messages/conversations')
      .then((res) => setConversations(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshConversations();
  }, [refreshConversations]);

  // Load the open conversation whenever the URL changes
  useEffect(() => {
    setMessages([]);
    setActiveUser(null);
    setTyping(false);
    setText('');
    clearImage();
    if (!userId) return;

    let cancelled = false;
    Promise.all([api.get(`/users/${userId}`), api.get(`/messages/${userId}`)])
      .then(([u, m]) => {
        if (cancelled) return;
        setActiveUser(u.data);
        setMessages(m.data);
        refreshConversations(); // unread count is now cleared on the server
      })
      .catch(() => !cancelled && navigate('/chat'));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Real-time events
  useEffect(() => {
    if (!socket) return;

    const onNew = async (msg) => {
      if (userId && msg.sender === userId) {
        setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
        setTyping(false);
        try {
          await api.put(`/messages/${msg.sender}/read`);
        } catch {
          /* ignore */
        }
      }
      refreshConversations();
    };
    const onTyping = ({ from }) => from === userId && setTyping(true);
    const onStopTyping = ({ from }) => from === userId && setTyping(false);

    socket.on('newMessage', onNew);
    socket.on('typing', onTyping);
    socket.on('stopTyping', onStopTyping);
    return () => {
      socket.off('newMessage', onNew);
      socket.off('typing', onTyping);
      socket.off('stopTyping', onStopTyping);
    };
  }, [socket, userId, refreshConversations]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  function clearImage() {
    setImage(null);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return '';
    });
    if (fileRef.current) fileRef.current.value = '';
  }

  const pickImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
  };

  const onType = (e) => {
    setText(e.target.value);
    if (!socket || !userId) return;
    socket.emit('typing', { to: userId });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit('stopTyping', { to: userId }), 1500);
  };

  const send = async (e) => {
    e.preventDefault();
    if ((!text.trim() && !image) || sending || !userId) return;
    setSending(true);
    try {
      const fd = new FormData();
      fd.append('text', text.trim());
      if (image) fd.append('image', image);
      const { data } = await api.post(`/messages/${userId}`, fd);
      setMessages((prev) => [...prev, data]);
      setText('');
      clearImage();
      clearTimeout(typingTimer.current);
      socket?.emit('stopTyping', { to: userId });
      refreshConversations();
    } catch (err) {
      alert(errMsg(err));
    } finally {
      setSending(false);
    }
  };

  const isOnline = (id) => onlineUsers.includes(id);

  return (
    <div className={`chat-layout ${userId ? 'has-active' : ''}`}>
      <aside className="chat-sidebar card">
        <h2>Messages</h2>
        {conversations.length === 0 && (
          <p className="muted small pad">
            No conversations yet. Find someone in <Link to="/search">People</Link> and send a message.
          </p>
        )}
        {conversations.map((c) => (
          <Link
            key={c.user._id}
            to={`/chat/${c.user._id}`}
            className={`conv ${c.user._id === userId ? 'active' : ''}`}
          >
            <div className="avatar-wrap">
              <Avatar user={c.user} size={44} />
              {isOnline(c.user._id) && <span className="online-dot" />}
            </div>
            <div className="conv-text">
              <strong>{c.user.username}</strong>
              <span className="muted small ellipsis">
                {c.lastMessage.sender === me._id ? 'You: ' : ''}
                {c.lastMessage.text || 'Sent a photo'}
              </span>
            </div>
            {c.unread > 0 && <span className="badge">{c.unread}</span>}
          </Link>
        ))}
      </aside>

      <section className="chat-main card">
        {!userId && (
          <div className="chat-empty">
            <p>Select a conversation to start chatting.</p>
          </div>
        )}

        {userId && !activeUser && <div className="chat-empty"><p className="muted">Loading…</p></div>}

        {userId && activeUser && (
          <>
            <header className="chat-header">
              <Link to="/chat" className="back-link">‹ Back</Link>
              <Link to={`/profile/${activeUser._id}`} className="chat-peer">
                <Avatar user={activeUser} size={40} />
                <div>
                  <strong>{activeUser.username}</strong>
                  <span className="muted small">
                    {typing ? 'typing…' : isOnline(activeUser._id) ? 'Online' : 'Offline'}
                  </span>
                </div>
              </Link>
            </header>

            <div className="chat-messages">
              {messages.length === 0 && (
                <p className="muted center">Say hello to {activeUser.username}.</p>
              )}
              {messages.map((m) => (
                <div key={m._id} className={`bubble-row ${m.sender === me._id ? 'mine' : 'theirs'}`}>
                  <div className="bubble">
                    {m.image && <img src={m.image} alt="Sent" />}
                    {m.text && <p>{m.text}</p>}
                    <span className="bubble-time">{clock(m.createdAt)}</span>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {preview && (
              <div className="chat-preview">
                <img src={preview} alt="Selected" />
                <button type="button" className="preview-remove" onClick={clearImage} aria-label="Remove image">×</button>
              </div>
            )}

            <form className="chat-composer" onSubmit={send}>
              <label className="btn btn-ghost file-btn">
                Photo
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={pickImage} hidden />
              </label>
              <input value={text} onChange={onType} placeholder="Write a message" maxLength={2000} />
              <button className="btn btn-primary" disabled={sending || (!text.trim() && !image)}>Send</button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
