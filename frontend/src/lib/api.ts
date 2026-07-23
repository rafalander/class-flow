import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000',
  withCredentials: true,
  // Por padrão o axios só anexa o header X-XSRF-TOKEN automaticamente em
  // requisições de mesma origem. Frontend e API rodam em portas diferentes
  // (origens distintas), então isso precisa ser liberado explicitamente
  // para o handshake de CSRF do Sanctum funcionar.
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
  },
})
