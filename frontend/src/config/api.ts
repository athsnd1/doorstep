import axios from 'axios';

type ClerkWindow = Window & {
  Clerk?: { session?: { getToken: () => Promise<string | null> } | null };
};

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  timeout: 10000,
});

// Attach the Clerk session token to every request
api.interceptors.request.use(async (config) => {
  const token = await (window as ClerkWindow).Clerk?.session?.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;