<template>
  <section class="panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">每日任务</p>
        <h2>今日成长清单</h2>
      </div>
      <span class="count-badge">{{ claimedCount }} / {{ tasks.length }} 已领取</span>
    </div>

    <div class="task-list">
      <article v-for="task in tasks" :key="task.id" class="task-row">
        <div class="task-main">
          <div>
            <h3>{{ task.title }}</h3>
            <p>{{ task.description }}</p>
          </div>
          <span class="exp-chip">+{{ task.exp }} EXP</span>
        </div>
        <div class="task-progress">
          <div class="progress-track">
            <span :style="{ width: `${Math.min(100, Math.round((task.progress / task.goal) * 100))}%` }"></span>
          </div>
          <b>{{ task.progress }} / {{ task.goal }}</b>
        </div>
        <div class="task-actions">
          <button class="ghost-button" type="button" :disabled="task.completed || task.claimed" @click="$emit('progress', task.id)">
            {{ task.actionText }}
          </button>
          <button class="primary-button" type="button" :disabled="!task.completed || task.claimed" @click="$emit('claim', task.id)">
            {{ task.claimed ? '已领取' : '领取经验' }}
          </button>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  tasks: { type: Array, required: true },
});

defineEmits(['progress', 'claim']);

const claimedCount = computed(() => props.tasks.filter((task) => task.claimed).length);
</script>
