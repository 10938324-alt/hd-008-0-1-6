<template>
  <section class="panel leaderboard-panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">排行榜</p>
        <h2>{{ activeTab === 'week' ? '本周活跃榜' : '社区总榜' }}</h2>
      </div>
      <div class="segmented">
        <button type="button" :class="{ active: activeTab === 'week' }" @click="activeTab = 'week'">本周</button>
        <button type="button" :class="{ active: activeTab === 'total' }" @click="activeTab = 'total'">总榜</button>
      </div>
    </div>

    <div class="leaderboard-list">
      <button
        v-for="(profile, index) in activeList"
        :key="profile.id"
        class="rank-row"
        :class="{ selected: profile.id === activeProfileId }"
        type="button"
        @click="$emit('select', profile.id)"
      >
        <span class="rank-number">{{ index + 1 }}</span>
        <span class="mini-avatar">
          <img v-if="profile.avatar" :src="profile.avatar" :alt="profile.nickname" />
          <b v-else>{{ profile.nickname.slice(0, 1) }}</b>
        </span>
        <span class="rank-name">
          <strong>{{ profile.nickname }}</strong>
          <small>Lv.{{ profile.level }} · {{ profile.exp }} EXP</small>
        </span>
        <span class="rank-score">{{ activeTab === 'week' ? profile.weeklyExp : profile.level }}</span>
      </button>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
  weekly: { type: Array, required: true },
  total: { type: Array, required: true },
  activeProfileId: { type: String, required: true },
});

defineEmits(['select']);

const activeTab = ref('week');
const activeList = computed(() => (activeTab.value === 'week' ? props.weekly : props.total));
</script>
