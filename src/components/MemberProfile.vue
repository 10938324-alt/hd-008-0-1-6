<template>
  <section class="panel member-profile">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">主页预览</p>
        <h2>{{ profile.nickname }}</h2>
      </div>
      <span class="count-badge">Lv.{{ profile.level }}</span>
    </div>

    <div class="profile-summary compact">
      <div class="avatar-preview" :class="{ empty: !profile.avatar }">
        <img v-if="profile.avatar" :src="profile.avatar" :alt="profile.nickname" />
        <span v-else>{{ profile.nickname.slice(0, 2).toUpperCase() }}</span>
      </div>
      <div class="level-block">
        <div class="level-line">
          <strong>{{ profile.exp }} EXP</strong>
          <span>本周 +{{ profile.weeklyExp }}</span>
        </div>
        <div class="progress-track">
          <span :style="{ width: `${progress.percent}%` }"></span>
        </div>
        <p>完成任务 {{ profile.stats.completedTasks }} · 连续签到 {{ profile.stats.signInStreak }} 天</p>
      </div>
    </div>

    <div class="profile-badges">
      <span v-for="achievement in achievements" :key="achievement.id" :title="achievement.description">
        {{ achievement.icon }} {{ achievement.name }}
      </span>
      <p v-if="!achievements.length">暂无成就，完成任务即可解锁。</p>
    </div>
  </section>
</template>

<script setup>
defineProps({
  profile: { type: Object, required: true },
  progress: { type: Object, required: true },
  achievements: { type: Array, required: true },
});
</script>
