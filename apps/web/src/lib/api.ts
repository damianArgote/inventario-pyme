import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

// ─── In-memory token store (not localStorage for security) ───────────────────
let accessToken: string | null = null;
let refreshToken: string | null = null;
let refreshTimeout: ReturnType<typeof setTimeout> | null = null;

export const tokenStore = {
  getAccessToken: () => accessToken,
  getRefreshToken: () => refreshToken,
  setTokens: (access: string, refresh: string) => {
    accessToken = access;
    refreshToken = refresh;
  },
  clearTokens: () => {
    accessToken = null;
    refreshToken = null;
    if (refreshTimeout) {
      clearTimeout(refreshTimeout);
      refreshTimeout = null;
    }
  },
  scheduleRefresh: (expiresInMs: number) => {
    if (refreshTimeout) clearTimeout(refreshTimeout);
    // Refresh 60 seconds before expiry
    const delay = Math.max(expiresInMs - 60_000, 10_000);
    refreshTimeout = setTimeout(() => {
      void refreshAccessToken();
    }, delay);
  },
};

// ─── Axios instance ──────────────────────────────────────────────────────────
export const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

// ─── Request interceptor: attach Authorization header ────────────────────────
api.interceptors.request.use((config) => {
  const token = tokenStore.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response interceptor: handle 401 + auto-refresh ─────────────────────────
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach((prom) => {
    if (error || !token) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as {
      _retry?: boolean;
      url?: string;
      headers: Record<string, string>;
    };

    // Skip refresh for login/refresh endpoints
    const skipRefreshUrls = ['/auth/login', '/auth/refresh'];
    if (skipRefreshUrls.some((u) => originalRequest.url?.includes(u))) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const rt = tokenStore.getRefreshToken();
        if (!rt) throw new Error('No refresh token');

        const { data } = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh`, {
          refreshToken: rt,
        });

        tokenStore.setTokens(data.accessToken, data.refreshToken);

        // Parse JWT exp to schedule next refresh
        try {
          const payload = JSON.parse(atob(data.accessToken.split('.')[1])) as { exp?: number };
          if (payload.exp) {
            const expiresInMs = payload.exp * 1000 - Date.now();
            tokenStore.scheduleRefresh(expiresInMs);
          }
        } catch {
          // Ignore parse errors — just skip auto-refresh scheduling
        }

        processQueue(null, data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        tokenStore.clearTokens();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

// ─── Helper: refresh access token ────────────────────────────────────────────
async function refreshAccessToken(): Promise<void> {
  const rt = tokenStore.getRefreshToken();
  if (!rt) return;

  try {
    const { data } = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh`, {
      refreshToken: rt,
    });
    tokenStore.setTokens(data.accessToken, data.refreshToken);

    try {
      const payload = JSON.parse(atob(data.accessToken.split('.')[1])) as { exp?: number };
      if (payload.exp) {
        const expiresInMs = payload.exp * 1000 - Date.now();
        tokenStore.scheduleRefresh(expiresInMs);
      }
    } catch {
      // Ignore
    }
  } catch {
    tokenStore.clearTokens();
    window.location.href = '/login';
  }
}

// ─── API response types ──────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}
