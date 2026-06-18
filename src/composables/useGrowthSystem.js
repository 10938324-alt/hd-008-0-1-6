import { computed, reactive, watch } from 'vue';
import { achievements, dailyTasks } from '../data/catalog';
import { getDateKey, getWeekKey, getYesterdayKey } from '../domain/dateRules';
import { applyGrowth, getLevelProgress, getRankScore } from '../domain/growthRules';
import { createDailyTaskState, createInitialState, createProfile, loadState, saveState } from '../services/storageService';

const SIGN_IN_BASE_EXP = 25;
const SIGN_IN_STREAK_BONUS = 5;
const SIGN_IN_BONUS_CAP = 30;

const state = reactive(loadState());
if (refreshByDate()) {
  saveState(state);
}

watch(
  state,
  (value) => {
    saveState(value);
  },
  { deep: true },
);

export function useGrowthSystem() {
  const currentProfile = computed(() => state.profiles.find((profile) => profile.id === state.currentUserId));
  const activeProfile = computed(
    () => state.profiles.find((profile) => profile.id === state.activeProfileId) || currentProfile.value,
  );
  const taskCards = computed(() =>
    dailyTasks.map((task) => {
      const taskState = state.dailyTasks.find((entry) => entry.id === task.id);
      const progress = taskState?.progress || 0;
      return {
        ...task,
        progress,
        claimed: Boolean(taskState?.claimed),
        completed: progress >= task.goal,
      };
    }),
  );
  const unlockedAchievements = computed(() => achievementDetails(activeProfile.value?.achievementIds || []));
  const lockedAchievements = computed(() =>
    achievements.filter((achievement) => !(activeProfile.value?.achievementIds || []).includes(achievement.id)),
  );
  const weeklyLeaderboard = computed(() =>
    [...state.profiles].sort((a, b) => Number(b.weeklyExp || 0) - Number(a.weeklyExp || 0)),
  );
  const totalLeaderboard = computed(() =>
    [...state.profiles].sort((a, b) => getRankScore(b) - getRankScore(a)),
  );
  const currentProgress = computed(() => getLevelProgress(currentProfile.value?.exp || 0));
  const activeProgress = computed(() => getLevelProgress(activeProfile.value?.exp || 0));
  const todaySignedIn = computed(() => currentProfile.value?.lastSignInDate === state.dateKey);
  const totals = computed(() => ({
    members: state.profiles.length,
    tasks: dailyTasks.length,
    achievements: achievements.length,
    todayClaimed: state.dailyTasks.filter((task) => task.claimed).length,
  }));

  function updateProfile(payload) {
    if (!currentProfile.value) return;
    currentProfile.value.nickname = payload.nickname?.trim() || currentProfile.value.nickname;
    currentProfile.value.avatar = payload.avatar || '';
    currentProfile.value.lastActiveAt = new Date().toISOString();
  }

  function registerProfile(payload) {
    const profile = createProfile({
      nickname: payload.nickname?.trim() || '新成员',
      avatar: payload.avatar || '',
    });
    state.profiles.unshift(profile);
    state.currentUserId = profile.id;
    state.activeProfileId = profile.id;
    resetDailyTasks();
  }

  function selectProfile(profileId) {
    state.activeProfileId = profileId;
  }

  function addTaskProgress(taskId) {
    const catalogTask = dailyTasks.find((task) => task.id === taskId);
    const taskState = state.dailyTasks.find((task) => task.id === taskId);
    if (!catalogTask || !taskState || taskState.claimed) return;
    taskState.progress = Math.min(catalogTask.goal, taskState.progress + 1);
  }

  function claimTask(taskId) {
    const catalogTask = dailyTasks.find((task) => task.id === taskId);
    const taskState = state.dailyTasks.find((task) => task.id === taskId);
    if (!catalogTask || !taskState || !currentProfile.value) return;
    if (taskState.claimed || taskState.progress < catalogTask.goal) return;

    grantExp(catalogTask.exp);
    taskState.claimed = true;
    currentProfile.value.stats.completedTasks += 1;
  }

  function signIn() {
    if (!currentProfile.value || todaySignedIn.value) return;

    const yesterdayKey = getYesterdayKey();
    const continued = currentProfile.value.lastSignInDate === yesterdayKey;
    const streak = continued ? currentProfile.value.stats.signInStreak + 1 : 1;
    const bonus = Math.min(SIGN_IN_BONUS_CAP, Math.max(0, streak - 1) * SIGN_IN_STREAK_BONUS);

    currentProfile.value.lastSignInDate = state.dateKey;
    currentProfile.value.stats.signInStreak = streak;
    currentProfile.value.stats.bestSignInStreak = Math.max(currentProfile.value.stats.bestSignInStreak, streak);
    currentProfile.value.stats.totalSignIns += 1;
    grantExp(SIGN_IN_BASE_EXP + bonus);
  }

  function resetAll() {
    Object.assign(state, createInitialState());
  }

  function grantExp(amount) {
    const profile = currentProfile.value;
    if (!profile) return;
    const nextProfile = applyGrowth(profile, amount);
    Object.assign(profile, nextProfile, {
      weeklyExp: Number(profile.weeklyExp || 0) + Number(amount || 0),
      lastActiveAt: new Date().toISOString(),
    });
  }

  return {
    state,
    achievements,
    currentProfile,
    activeProfile,
    taskCards,
    unlockedAchievements,
    lockedAchievements,
    weeklyLeaderboard,
    totalLeaderboard,
    currentProgress,
    activeProgress,
    todaySignedIn,
    totals,
    signInReward: SIGN_IN_BASE_EXP,
    updateProfile,
    registerProfile,
    selectProfile,
    addTaskProgress,
    claimTask,
    signIn,
    resetAll,
  };
}

function refreshByDate() {
  const todayKey = getDateKey();
  const weekKey = getWeekKey();
  let changed = false;

  if (state.dateKey !== todayKey) {
    state.dateKey = todayKey;
    resetDailyTasks();
    changed = true;
  }

  if (state.weekKey !== weekKey) {
    state.weekKey = weekKey;
    state.profiles.forEach((profile) => {
      profile.weeklyExp = 0;
    });
    changed = true;
  }

  return changed;
}

function resetDailyTasks() {
  state.dailyTasks = createDailyTaskState();
}

function achievementDetails(ids) {
  return ids
    .map((id) => achievements.find((achievement) => achievement.id === id))
    .filter(Boolean)
    .sort((a, b) => a.level - b.level);
}
