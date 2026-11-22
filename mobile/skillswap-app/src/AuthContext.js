import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Au demarrage : reconnecter l'utilisateur s'il y a un token
  useEffect(() => {
    async function restaurerSession() {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          const res = await api.get('/profile/');
          setUser(res.data);
        }
      } catch (err) {
        if (err.response && err.response.status === 401) {
          await AsyncStorage.removeItem('token');
        }
      } finally {
        setLoading(false);
      }
    }
    restaurerSession();
  }, []);

  async function signIn(username, password) {
    const res = await api.post('/login/', { username, password });
    await AsyncStorage.setItem('token', res.data.access);
    const profil = await api.get('/profile/');
    setUser(profil.data);
  }

  async function signUp(data) {
    await api.post('/register/', data);
    await signIn(data.username, data.password);
  }

  async function signOut() {
    await AsyncStorage.removeItem('token');
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, signIn, signUp, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}