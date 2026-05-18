<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import Navbar from '$lib/components/Navbar.svelte';
  import PwaPrompt from '$lib/components/PwaPrompt.svelte';
  import { auth } from '$lib/auth.svelte.js';

  let { children } = $props();

  onMount(() => { auth.init(); });
</script>

<Navbar />
<main class="min-h-[calc(100vh-56px)]">
  {@render children()}
</main>
<footer class="border-t border-[#1e1e2e] py-8 mt-16">
  <div class="max-w-7xl mx-auto px-4 text-center text-sm text-[#6b7280]">
    <p><span class="text-[#a78bfa] font-semibold">Cala</span><span class="text-[#ec4899] font-semibold">Tube</span> — Xem truyện theo cách mới</p>
    <p class="mt-1 text-xs">Nội dung được nhúng từ YouTube. Mọi quyền thuộc về tác giả gốc.</p>
  </div>
</footer>
<PwaPrompt />
