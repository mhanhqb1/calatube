<script lang="ts">
  import { page } from '$app/state';
</script>

<svelte:head>
  <title>{page.status} — CalaTube</title>
</svelte:head>

<div class="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
  <p class="text-8xl font-black gradient-text mb-4">{page.status}</p>
  <h1 class="text-2xl font-bold text-white mb-2">
    {page.status === 404 ? 'Không tìm thấy trang' : 'Có lỗi xảy ra'}
  </h1>
  <p class="text-gray-400 mb-8">{page.error?.message ?? ''}</p>
  <a href="/" class="btn-primary">← Về trang chủ</a>
</div>
