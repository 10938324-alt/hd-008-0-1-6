<template>
  <section class="panel profile-editor">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">个人档案</p>
        <h2>{{ profile.nickname }}</h2>
      </div>
      <button class="icon-button danger" type="button" title="重置演示数据" @click="$emit('reset')">↻</button>
    </div>

    <div class="profile-summary">
      <div class="avatar-preview" :class="{ empty: !profile.avatar }">
        <img v-if="profile.avatar" :src="profile.avatar" :alt="profile.nickname" />
        <span v-else>{{ initials }}</span>
      </div>
      <div class="level-block">
        <div class="level-line">
          <strong>Lv.{{ profile.level }}</strong>
          <span>{{ profile.exp }} EXP</span>
        </div>
        <div class="progress-track" aria-label="等级进度">
          <span :style="{ width: `${progress.percent}%` }"></span>
        </div>
        <p>{{ progress.current }} / {{ progress.required }} EXP 到下一级</p>
      </div>
    </div>

    <form class="profile-form" @submit.prevent="saveProfile">
      <label>
        昵称
        <input v-model.trim="form.nickname" maxlength="18" placeholder="输入昵称" />
      </label>
      <label>
        头像（可选）
        <input type="file" accept="image/*" @change="handleAvatarUpload" />
      </label>
      <div class="form-actions">
        <button class="primary-button" type="submit">保存档案</button>
        <button class="ghost-button" type="button" @click="createProfile">注册新用户</button>
      </div>
    </form>

    <div class="stats-grid">
      <div>
        <strong>{{ profile.stats.completedTasks }}</strong>
        <span>完成任务</span>
      </div>
      <div>
        <strong>{{ profile.stats.signInStreak }}</strong>
        <span>连续签到</span>
      </div>
      <div>
        <strong>{{ profile.stats.bestSignInStreak }}</strong>
        <span>最佳连续</span>
      </div>
      <div>
        <strong>{{ profile.stats.totalSignIns }}</strong>
        <span>签到总数</span>
      </div>
    </div>

    <button class="sign-button" type="button" :disabled="todaySignedIn" @click="$emit('sign-in')">
      <span>{{ todaySignedIn ? '今日已签到' : '签到领取经验' }}</span>
      <b>+{{ signInReward }} 起</b>
    </button>
  </section>
</template>

<script setup>
import { computed, reactive, watch } from 'vue';

const props = defineProps({
  profile: { type: Object, required: true },
  progress: { type: Object, required: true },
  todaySignedIn: { type: Boolean, required: true },
  signInReward: { type: Number, required: true },
});

const emit = defineEmits(['update', 'register', 'sign-in', 'reset']);

const form = reactive({
  nickname: props.profile.nickname,
  avatar: props.profile.avatar,
});

watch(
  () => props.profile,
  (profile) => {
    form.nickname = profile.nickname;
    form.avatar = profile.avatar;
  },
  { deep: true },
);

const initials = computed(() => props.profile.nickname.slice(0, 2).toUpperCase());

function saveProfile() {
  emit('update', { ...form });
}

function createProfile() {
  emit('register', { ...form, nickname: form.nickname || '新成员' });
}

function handleAvatarUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    form.avatar = String(reader.result || '');
  };
  reader.readAsDataURL(file);
}
</script>
