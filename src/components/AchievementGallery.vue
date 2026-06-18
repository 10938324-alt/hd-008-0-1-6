<template>
  <section class="panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">成就徽章</p>
        <h2>已获得 {{ unlocked.length }} 枚</h2>
      </div>
      <span class="count-badge">共 {{ total }} 枚</span>
    </div>

    <div class="badge-grid">
      <article v-for="achievement in unlocked" :key="achievement.id" class="badge-card unlocked">
        <span>{{ achievement.icon }}</span>
        <h3>{{ achievement.name }}</h3>
        <p>{{ achievement.description }}</p>
      </article>
      <article v-for="achievement in locked" :key="achievement.id" class="badge-card locked">
        <span>{{ achievement.icon }}</span>
        <h3>{{ achievement.name }}</h3>
        <p>Lv.{{ achievement.level }} 解锁：{{ achievement.description }}</p>
      </article>
    </div>
  </section>
</template>

<script setup>
defineProps({
  unlocked: { type: Array, required: true },
  locked: { type: Array, required: true },
  total: { type: Number, required: true },
});
</script>
