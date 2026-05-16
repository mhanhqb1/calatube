<script lang="ts">
  import '../app.css';
  import Navbar from '$lib/components/Navbar.svelte';

  let { children } = $props();
</script>

<Navbar />
<main class="pt-16 min-h-screen bg-[#080810]">
  {@render children()}
</main>

<footer class="border-t border-white/[0.06] py-8 text-center text-sm text-gray-500 bg-[#080810]">
  © 2025 CalaTube — Xem truyện theo cách mới
</footer>
