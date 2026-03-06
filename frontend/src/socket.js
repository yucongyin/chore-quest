import { io } from 'socket.io-client';

const BACKEND = import.meta.env.VITE_BACKEND_URL || '';

export const socket = io(BACKEND, {
  autoConnect: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
});

export default socket;
