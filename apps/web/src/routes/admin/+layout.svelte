<script lang="ts">
  import { page } from '$app/state';

  let { children } = $props();

  const navItems = [
    { href: '/admin',          label: 'Dashboard',   icon: '📊' },
    { href: '/admin/videos',   label: 'Videos',      icon: '🎬' },
    { href: '/admin/series',   label: 'Series',      icon: '📚' },
    { href: '/admin/the-loai', label: 'Thể loại',   icon: '🏷️' },
    { href: '/admin/kenh',     label: 'Kênh',        icon: '📺' },
    { href: '/admin/tags',     label: 'Tags',         icon: '🔖' },
  ];
</script>

<div class="flex min-h-[calc(100vh-64px)]">
  <!-- Sidebar -->
  <aside class="w-56 shrink-0 border-r border-white/[0.06] bg-[#0a0a16] py-6 px-3">
    <p class="text-xs font-bold uppercase tracking-widest text-gray-500 px-3 mb-4">Admin</p>
    <nav class="space-y-1">
      {#each navItems as item}
        <a href={item.href}
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
            {page.url.pathname === item.href
              ? 'bg-purple-600/20 text-purple-300'
              : 'text-gray-400 hover:bg-white/[0.05] hover:text-white'}">
          <span>{item.icon}</span>
          {item.label}
        </a>
      {/each}
    </nav>
  </aside>

  <!-- Content -->
  <div class="flex-1 p-8 overflow-auto">
    {@render children()}
  </div>
</div>
