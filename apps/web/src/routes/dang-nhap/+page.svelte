<script lang="ts">
  import { goto } from '$app/navigation';
  import { api } from '$lib/api.js';
  import { auth } from '$lib/auth.svelte.js';

  let email = $state('');
  let password = $state('');
  let error = $state('');
  let loading = $state(false);

  async function login(e: Event) {
    e.preventDefault();
    error = '';
    loading = true;
    try {
      const res = await api.auth.login({ email, password });
      auth.login(res.user, res.accessToken);
      goto('/');
    } catch (err: any) {
      error = err?.message?.includes('401')
        ? 'Email hoặc mật khẩu không đúng'
        : 'Đã có lỗi xảy ra, vui lòng thử lại';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head><title>Đăng nhập — CalaTube</title></svelte:head>

<div class="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
  <div class="w-full max-w-sm">
    <h1 class="text-2xl font-bold text-white mb-2 text-center">Đăng nhập</h1>
    <p class="text-sm text-gray-500 text-center mb-8">
      Chưa có tài khoản?
      <a href="/dang-ky" class="text-purple-400 hover:text-purple-300">Đăng ký ngay</a>
    </p>

    <form onsubmit={login} class="flex flex-col gap-4">
      {#if error}
        <p class="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-3">{error}</p>
      {/if}

      <div class="flex flex-col gap-1.5">
        <label class="text-sm text-gray-400" for="email">Email</label>
        <input id="email" type="email" bind:value={email} required autocomplete="email"
          class="bg-white/[0.06] border border-white/[0.08] rounded-xl px-4 py-3 text-white
                 placeholder-gray-600 focus:outline-none focus:border-purple-600 focus:ring-2
                 focus:ring-purple-600/30 transition-all" />
      </div>

      <div class="flex flex-col gap-1.5">
        <label class="text-sm text-gray-400" for="password">Mật khẩu</label>
        <input id="password" type="password" bind:value={password} required autocomplete="current-password"
          class="bg-white/[0.06] border border-white/[0.08] rounded-xl px-4 py-3 text-white
                 placeholder-gray-600 focus:outline-none focus:border-purple-600 focus:ring-2
                 focus:ring-purple-600/30 transition-all" />
      </div>

      <button type="submit" disabled={loading}
        class="mt-2 py-3 rounded-xl font-semibold text-white transition-all
               bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90
               disabled:opacity-50 disabled:cursor-not-allowed">
        {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
      </button>
    </form>
  </div>
</div>
