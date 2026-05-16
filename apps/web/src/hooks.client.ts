import { auth } from '$lib/auth.svelte.js';

// Restore auth state from sessionStorage on app start
auth.init();
