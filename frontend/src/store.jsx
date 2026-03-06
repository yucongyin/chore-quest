import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from './api';
import socket from './socket';

const AppContext = createContext(null);

const LEVEL_TITLES = [
  'Rookie', 'Apprentice', 'Helper', 'Cleaner',
  'Expert', 'Master', 'Champion', 'Legend', 'Hero', 'Household God',
];
export const getLevelTitle = (level) => LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

export function AppProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [connected, setConnected] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(() => {
    const v = localStorage.getItem('cq_user');
    return v ? +v : null;
  });
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);

  const removeToast = useCallback((id) => setToasts(t => t.filter(x => x.id !== id)), []);

  useEffect(() => {
    Promise.all([api.users.list(), api.categories.list()]).then(([u, c]) => {
      setUsers(u);
      setCategories(c);
    });
  }, []);

  useEffect(() => {
    const onConnect    = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onUserCreated = (user) => setUsers(u => [...u, user]);
    const onUserUpdated = ({ user, xpGained, leveledUp }) => {
      setUsers(u => u.map(x => x.id === user.id ? user : x));
      if (xpGained) addToast(`⚡ +${xpGained} XP${leveledUp ? ' — LEVEL UP! 🎉' : ''}`, leveledUp ? 'success' : 'info');
    };
    const onUserDeleted = ({ id }) => setUsers(u => u.filter(x => x.id !== id));

    socket.on('connect',      onConnect);
    socket.on('disconnect',   onDisconnect);
    socket.on('user:created', onUserCreated);
    socket.on('user:updated', onUserUpdated);
    socket.on('user:deleted', onUserDeleted);

    return () => {
      socket.off('connect',      onConnect);
      socket.off('disconnect',   onDisconnect);
      socket.off('user:created', onUserCreated);
      socket.off('user:updated', onUserUpdated);
      socket.off('user:deleted', onUserDeleted);
    };
  }, [addToast]);

  const selectUser = (id) => {
    setCurrentUserId(id);
    if (id) localStorage.setItem('cq_user', id);
    else localStorage.removeItem('cq_user');
  };

  const currentUser = users.find(u => u.id === currentUserId) || null;

  return (
    <AppContext.Provider value={{ users, setUsers, categories, setCategories, connected, currentUser, currentUserId, selectUser, toasts, addToast, removeToast }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
