import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './config';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Ajoute automatiquement le token a chaque requete
api.interceptors.request.use(async (config) => {
  const url = config.url || '';
  const routePublique =
    url.includes('/login/') || url.includes('/register/');
  if (!routePublique) {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Transforme une erreur axios en message lisible
export function getErrorMessage(err) {
  if (!err.response) {
    return "Impossible de joindre le serveur. Verifiez l'adresse IP, le Wi-Fi et que Django est lance.";
  }
  const data = err.response.data;
  if (!data || typeof data === 'string') {
    return 'Erreur du serveur.';
  }
  if (data.detail) {
    return data.detail;
  }
  return Object.entries(data)
    .map(([champ, msg]) =>
      `${champ} : ${Array.isArray(msg) ? msg.join(' ') : msg}`
    )
    .join('\n');
}

export default api;