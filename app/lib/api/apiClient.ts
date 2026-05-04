import axios from 'axios';

/**
 * Настроенный экземпляр Axios для работы с бэкендом.
 * Базовый URL указывает на NestJS API (порт 3001).
 */
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10_000,
});

export default apiClient;
