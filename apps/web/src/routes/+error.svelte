<script lang="ts">
  import { page } from '$app/stores';
</script>

<svelte:head><title>Lỗi — CalaTube</title></svelte:head>

<div class="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
  <div class="text-6xl font-bold text-[#7c3aed] mb-4">{$page.status}</div>
  <h1 class="text-2xl font-bold text-[#f8fafc] mb-2">{$page.error?.message ?? 'Đã xảy ra lỗi'}</h1>
  <p class="text-[#6b7280] mb-8">Xin lỗi, trang bạn tìm kiếm không tồn tại hoặc đã bị xóa.</p>
  <a href="/" class="px-6 py-3 rounded-xl bg-[#7c3aed] text-white font-semibold hover:bg-[#6d28d9] transition-colors">
    Về trang chủ
  </a>
</div>
