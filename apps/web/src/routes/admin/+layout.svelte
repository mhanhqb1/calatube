<script lang="ts">
  import { page } from '$app/stores';
  import { auth } from '$lib/auth.svelte.js';

  let { children } = $props();

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { href: '/admin/video', label: 'Video', icon: 'M15 10l4.553-2.069A1 1 0 0121 8.845v6.31a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z' },
    { href: '/admin/series', label: 'Series', icon: 'M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z' },
    { href: '/admin/the-loai', label: 'Thể loại', icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z' },
    { href: '/admin/kenh', label: 'Kênh', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { href: '/admin/tags', label: 'Tags', icon: 'M7 20l4-16m2 16l4-16M6 9h14M4 15h14' },
  ];
</script>

{#if auth.loading}
  <div class="flex items-center justify-center min-h-[calc(100vh-56px)]">
    <div class="w-6 h-6 border-2 border-[#7c3aed] border-t-transparent rounded-full animate-spin"></div>
  </div>
{:else if auth.isAdmin}
  <div class="flex min-h-[calc(100vh-56px)]">
    <!-- Sidebar -->
    <aside class="w-56 shrink-0 border-r border-[#1e1e2e] bg-[#0f0f1a] py-6 px-3 hidden md:block">
      <p class="text-xs font-semibold text-[#6b7280] uppercase tracking-wider px-3 mb-3">Quản trị</p>
      <nav class="space-y-0.5">
        {#each navItems as item}
          <a
            href={item.href}
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
              {$page.url.pathname === item.href
                ? 'bg-[#7c3aed]/10 text-[#a78bfa]'
                : 'text-[#9ca3af] hover:bg-[#1e1e2e] hover:text-[#e2e8f0]'}"
          >
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d={item.icon}/>
            </svg>
            {item.label}
          </a>
        {/each}
      </nav>
    </aside>

    <!-- Content -->
    <div class="flex-1 min-w-0 overflow-auto">
      {@render children()}
    </div>
  </div>
{/if}
