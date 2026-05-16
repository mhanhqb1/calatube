<script lang="ts">
  import { goto } from '$app/navigation';
  import { auth } from '$lib/auth.svelte.js';

  let email = $state('');
  let password = $state('');
  let error = $state('');
  let loading = $state(false);

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    error = '';
    loading = true;
    try {
      await auth.login(email, password);
      goto('/');
    } catch (err) {
      error = err instanceof Error ? err.message : 'Đăng nhập thất bại';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Đăng nhập — CalaTube</title>
</svelte:head>

<div class="min-h-[80vh] flex items-center justify-center px-4">
  <div class="w-full max-w-sm">
    <div class="text-center mb-8">
      <a href="/" class="text-2xl font-bold">
        <span class="text-[#a78bfa]">Cala</span><span class="text-[#ec4899]">Tube</span>
      </a>
      <p class="text-[#9ca3af] mt-2 text-sm">Chào mừng trở lại!</p>
    </div>

    <form onsubmit={handleSubmit} class="space-y-4">
      {#if error}
        <div class="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
      {/if}

      <div>
        <label class="block text-sm font-medium text-[#9ca3af] mb-1.5" for="email">Email</label>
        <input
          id="email"
          type="email"
          bind:value={email}
          required
          autocomplete="email"
          placeholder="you@example.com"
          class="w-full px-4 py-2.5 rounded-xl bg-[#13131f] border border-[#1e1e2e] text-[#f8fafc] placeholder-[#4b5563] focus:outline-none focus:border-[#7c3aed]/60 transition-colors"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-[#9ca3af] mb-1.5" for="password">Mật khẩu</label>
        <input
          id="password"
          type="password"
          bind:value={password}
          required
          autocomplete="current-password"
          placeholder="••••••••"
          class="w-full px-4 py-2.5 rounded-xl bg-[#13131f] border border-[#1e1e2e] text-[#f8fafc] placeholder-[#4b5563] focus:outline-none focus:border-[#7c3aed]/60 transition-colors"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        class="w-full py-3 rounded-xl bg-[#7c3aed] text-white font-semibold hover:bg-[#6d28d9] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
      </button>
    </form>

    <p class="text-center text-sm text-[#6b7280] mt-6">
      Chưa có tài khoản?
      <a href="/dang-ky" class="text-[#a78bfa] hover:text-[#c4b5fd] transition-colors">Đăng ký ngay</a>
    </p>
  </div>
</div>
