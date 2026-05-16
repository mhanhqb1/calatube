<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { auth } from '$lib/auth.svelte.js';
  import { api } from '$lib/api.js';

  let query = $state('');

  function search(e: Event) {
    e.preventDefault();
    if (query.trim().length >= 2) goto(`/tim-kiem?q=${encodeURIComponent(query.trim())}`);
  }

  async function logout() {
    await api.auth.logout().catch(() => {});
    auth.logout();
    goto('/');
  }

  const navLinks = [
    { href: '/',         label: 'Trang chủ' },
    { href: '/series',   label: 'Bộ truyện' },
    { href: '/tim-kiem', label: 'Khám phá' },
  ];
</script>

<nav class="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-[5%] h-16
            bg-black/70 backdrop-blur-xl border-b border-white/[0.06]">
  <a href="/" class="text-2xl font-extrabold tracking-tight gradient-text">CalaTube</a>

  <ul class="hidden md:flex gap-7 list-none">
    {#each navLinks as { href, label }}
      <li>
        <a {href} class="text-sm font-medium transition-colors
          {page.url.pathname === href ? 'text-purple-400' : 'text-gray-400 hover:text-white'}">
          {label}
        </a>
      </li>
    {/each}
    {#if auth.isAdmin}
      <li>
        <a href="/admin" class="text-sm font-medium transition-colors
          {page.url.pathname.startsWith('/admin') ? 'text-purple-400' : 'text-gray-400 hover:text-white'}">
          Admin
        </a>
      </li>
    {/if}
  </ul>

  <div class="flex items-center gap-3">
    <form onsubmit={search} class="flex items-center gap-2 bg-white/[0.06] border border-white/[0.06]
          rounded-3xl px-4 py-2 focus-within:border-purple-600 focus-within:bg-purple-600/10
          focus-within:ring-2 focus-within:ring-purple-600/30 transition-all">
      <svg class="w-4 h-4 text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"/>
      </svg>
      <input bind:value={query} placeholder="Tìm truyện..."
        class="bg-transparent border-none outline-none text-sm text-white placeholder-gray-500 w-40" />
    </form>

    {#if auth.isLoggedIn}
      <a href="/tai-khoan" class="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors">
        <div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-xs">
          {(auth.user?.displayName || auth.user?.username || '?')[0].toUpperCase()}
        </div>
      </a>
      <button onclick={logout} class="text-xs text-gray-500 hover:text-red-400 transition-colors">
        Đăng xuất
      </button>
    {:else}
      <a href="/dang-nhap" class="text-sm font-medium px-4 py-1.5 rounded-full border border-purple-600
          text-purple-400 hover:bg-purple-600 hover:text-white transition-all">
        Đăng nhập
      </a>
    {/if}
  </div>
</nav>
