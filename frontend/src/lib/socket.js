import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000', {
      autoConnect: false,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
    });
  }
  return socket;
}

export function connectSocket(slug) {
  const s = getSocket();
  s.connect();
  s.emit('join_board', slug);
  return s;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
  }
}
