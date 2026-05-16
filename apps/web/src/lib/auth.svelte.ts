import { browser } from '$app/environment';
import type { User } from './api.js';

const STORAGE_KEY = 'calatube_auth';

class AuthStore {
  user = $state<User | null>(null);
  accessToken = $state<string | null>(null);

  get isLoggedIn() { return this.user !== null; }
  get isAdmin() { return this.user?.role === 'admin'; }

  init() {
    if (!browser) return;
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const { user, accessToken } = JSON.parse(raw);
        this.user = user;
        this.accessToken = accessToken;
      }
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }

  login(user: User, accessToken: string) {
    this.user = user;
    this.accessToken = accessToken;
    if (browser) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ user, accessToken }));
    }
  }

  logout() {
    this.user = null;
    this.accessToken = null;
    if (browser) sessionStorage.removeItem(STORAGE_KEY);
  }

  updateToken(accessToken: string) {
    this.accessToken = accessToken;
    if (browser) {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, accessToken }));
      }
    }
  }
}

export const auth = new AuthStore();
