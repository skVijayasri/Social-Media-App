import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext({ socket: null, onlineUsers: [] });
export const useSocket = () => useContext(SocketContext);

export function SocketProvider({ children }) {
  const { token, user } = useAuth();
  const userId = user?._id;
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (!token || !userId) {
      setSocket(null);
      setOnlineUsers([]);
      return;
    }
    const s = io(import.meta.env.VITE_SOCKET_URL || '/', { auth: { token } });
    s.on('onlineUsers', setOnlineUsers);
    setSocket(s);
    return () => {
      s.off('onlineUsers');
      s.disconnect();
    };
  }, [token, userId]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
}
