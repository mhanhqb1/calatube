<script lang="ts">
  import { page } from '$app/stores';
  import { auth } from '$lib/auth.svelte.js';

  const links = [
    { href: '/', label: 'Trang chủ' },
    { href: '/tim-kiem', label: 'Tìm kiếm' },
  ];

  let menuOpen = $state(false);

  function closeMenu() { menuOpen = false; }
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

    <!-- Right side -->
    <div class="flex items-center gap-2">
      <!-- Mobile search -->
      <a href="/tim-kiem" class="sm:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[#9ca3af] hover:text-[#e2e8f0] hover:bg-[#1e1e2e] transition-colors" aria-label="Tìm kiếm">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
      </a>

      {#if !auth.loading}
        {#if auth.isLoggedIn}
          <!-- User menu -->
          <div class="relative">
            <button
              onclick={() => menuOpen = !menuOpen}
              class="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[#1e1e2e] transition-colors"
            >
              <div class="w-7 h-7 rounded-full bg-[#7c3aed]/20 flex items-center justify-center text-[#a78bfa] text-xs font-bold">
                {#if auth.user?.avatarUrl}
                  <img src={auth.user.avatarUrl} alt={auth.user?.username} class="w-full h-full rounded-full object-cover"/>
                {:else}
                  {auth.user?.username[0].toUpperCase()}
                {/if}
              </div>
              <span class="hidden sm:block text-sm text-[#e2e8f0] max-w-[100px] truncate">{auth.user?.username}</span>
              <svg class="w-3.5 h-3.5 text-[#6b7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </button>

            {#if menuOpen}
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <div class="fixed inset-0 z-40" onclick={closeMenu}></div>
              <div class="absolute right-0 top-full mt-1 w-48 rounded-xl bg-[#13131f] border border-[#1e1e2e] shadow-xl z-50 overflow-hidden">
                <a href="/tai-khoan" onclick={closeMenu} class="flex items-center gap-2.5 px-4 py-3 text-sm text-[#e2e8f0] hover:bg-[#1e1e2e] transition-colors">
                  <svg class="w-4 h-4 text-[#6b7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                    <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                  </svg>
                  Tài khoản
                </a>
                {#if auth.isAdmin}
                  <a href="/admin" onclick={closeMenu} class="flex items-center gap-2.5 px-4 py-3 text-sm text-[#a78bfa] hover:bg-[#7c3aed]/10 transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                      <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
                    </svg>
                    Admin
                  </a>
                {/if}
                <div class="border-t border-[#1e1e2e]"></div>
                <button onclick={async () => { closeMenu(); await auth.logout(); }} class="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  Đăng xuất
                </button>
              </div>
            {/if}
          </div>
        {:else}
          <a href="/dang-nhap" class="px-3 py-1.5 rounded-lg text-sm font-medium text-[#9ca3af] hover:text-[#e2e8f0] hover:bg-[#1e1e2e] transition-colors">
            Đăng nhập
          </a>
          <a href="/dang-ky" class="px-3 py-1.5 rounded-lg text-sm font-semibold bg-[#7c3aed] text-white hover:bg-[#6d28d9] transition-colors">
            Đăng ký
          </a>
        {/if}
      {/if}
    </div>
  </div>
</header>
