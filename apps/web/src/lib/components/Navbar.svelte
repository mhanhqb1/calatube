<script lang="ts">
  import { page } from '$app/stores';

  const links = [
    { href: '/', label: 'Trang chủ' },
    { href: '/tim-kiem', label: 'Tìm kiếm' },
  ];
</script>

<header class="sticky top-0 z-50 border-b border-[#1e1e2e] bg-[#080810]/95 backdrop-blur-md">
  <div class="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
    <!-- Logo -->
    <a href="/" class="flex items-center gap-2 shrink-0">
      <div class="w-7 h-7 rounded-lg bg-[#7c3aed] flex items-center justify-center">
        <svg class="w-4 h-4 fill-white" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
      </div>
      <span class="text-lg font-bold tracking-tight">
        <span class="text-[#a78bfa]">Cala</span><span class="text-[#ec4899]">Tube</span>
      </span>
    </a>

    <!-- Nav links (desktop) -->
    <nav class="hidden sm:flex items-center gap-1">
      {#each links as link}
        <a
          href={link.href}
          class="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
            {$page.url.pathname === link.href
              ? 'text-[#a78bfa] bg-[#7c3aed]/10'
              : 'text-[#9ca3af] hover:text-[#e2e8f0] hover:bg-[#1e1e2e]'}"
        >
          {link.label}
        </a>
      {/each}
    </nav>

    <!-- Search + Admin -->
    <div class="flex items-center gap-2">
      <a href="/tim-kiem" class="sm:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[#9ca3af] hover:text-[#e2e8f0] hover:bg-[#1e1e2e] transition-colors" aria-label="Tìm kiếm">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
      </a>
      <a href="/admin" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#7c3aed]/10 text-[#a78bfa] border border-[#7c3aed]/20 hover:bg-[#7c3aed]/20 transition-colors">
        Admin
      </a>
    </div>
  </div>
</header>
