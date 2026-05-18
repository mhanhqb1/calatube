const BASE = import.meta.env.PUBLIC_API_URL ?? 'http://localhost:3000';

export interface AuthUser {
  id: number;
  email: string;
  username: string;
  avatarUrl: string | null;
  role: string;
}

class AuthStore {
  user = $state<AuthUser | null>(null);
  accessToken = $state<string | null>(null);
  loading = $state(true);
  private _initialized = false;

  get isLoggedIn() { return this.user !== null; }
  get isAdmin() { return this.user?.role === 'admin'; }

  async init() {
    if (this._initialized) return;
    this._initialized = true;
    const stored = sessionStorage.getItem('accessToken');
    if (stored) {
      this.accessToken = stored;
      try {
        await this.fetchMe();
      } catch {
        // Token expired — try silent refresh
        await this.silentRefresh();
      }
    } else {
      await this.silentRefresh();
    }
    this.loading = false;
  }

  private async fetchMe() {
    const res = await fetch(`${BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
    });
    if (!res.ok) throw new Error('unauthorized');
    this.user = await res.json();
  }

  async silentRefresh(): Promise<boolean> {
    try {
      const res = await fetch(`${BASE}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) return false;
      const { accessToken } = await res.json();
      this.accessToken = accessToken;
      sessionStorage.setItem('accessToken', accessToken);
      await this.fetchMe();
      return true;
    } catch {
      return false;
    }
  }

  async login(email: string, password: string): Promise<void> {
    const res = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const { error } = await res.json();
      throw new Error(error ?? 'Đăng nhập thất bại');
    }
    const { accessToken, user } = await res.json();
    this.accessToken = accessToken;
    this.user = user;
    sessionStorage.setItem('accessToken', accessToken);
  }

  async register(email: string, username: string, password: string): Promise<void> {
    const res = await fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, username, password }),
    });
    if (!res.ok) {
      const { error } = await res.json();
      throw new Error(error ?? 'Đăng ký thất bại');
    }
    const { accessToken, user } = await res.json();
    this.accessToken = accessToken;
    this.user = user;
    sessionStorage.setItem('accessToken', accessToken);
  }

  async logout(): Promise<void> {
    await fetch(`${BASE}/api/auth/logout`, { method: 'POST', credentials: 'include' });
    this.accessToken = null;
    this.user = null;
    sessionStorage.removeItem('accessToken');
  }

  /** Authenticated fetch — auto-refreshes on 401 */
  async fetch(input: string, init: RequestInit = {}): Promise<Response> {
    const doFetch = () =>
      fetch(`${BASE}${input}`, {
        ...init,
        credentials: 'include',
        headers: { ...init.headers, Authorization: `Bearer ${this.accessToken}` },
      });

    let res = await doFetch();
    if (res.status === 401) {
      const refreshed = await this.silentRefresh();
      if (refreshed) res = await doFetch();
    }
    return res;
  }
}

export const auth = new AuthStore();
